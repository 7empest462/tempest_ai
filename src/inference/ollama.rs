use futures::StreamExt;
use miette::{Result, miette};
use ollama_rs::Ollama;
use ollama_rs::generation::chat::{ChatMessage, ChatMessageResponse, request::ChatMessageRequest};
use ollama_rs::generation::tools::ToolCall;
use ollama_rs::models::ModelOptions;

use super::helpers::{
    EventTxLock, append_native_tool_call, check_content_repetition, check_thinking_repetition,
    emit_tps_pulse, is_reasoning_model_name, push_capped_reasoning, send_event, send_event_async,
};
use super::stream_text::{
    ThinkStreamState, find_thought_marker_pos, marker_slice_bounds, starts_with_implicit_thinking,
    step_explicit_thinking, step_in_thought_block,
};
use super::types::ChatRequest;
use crate::tui::AgentEvent;

fn process_ollama_content_chunk(
    content: &str,
    state: &mut ThinkStreamState,
    full_content: &mut String,
    reasoning_content: &mut String,
    event_tx: &EventTxLock,
) -> bool {
    let mut received_any_token = false;
    let mut text = std::mem::take(&mut state.tag_residue);
    text.push_str(content);

    let mut current_pos = 0;
    while current_pos < text.len() {
        let Some(slice) = text.get(current_pos..) else {
            break;
        };
        if !state.is_thinking && !state.in_thought_block {
            if state.first_token && !text.trim().is_empty() && starts_with_implicit_thinking(&text)
            {
                state.in_thought_block = true;
                send_event(event_tx, AgentEvent::ReasoningToken(String::new()));
            }
            if !state.in_thought_block {
                if let Some((before, _)) = slice.split_once("<think>") {
                    if !before.is_empty() {
                        full_content.push_str(before);
                        send_event(event_tx, AgentEvent::StreamToken(before.to_string()));
                    }
                    state.is_thinking = true;
                    current_pos += before.len() + 7;
                    continue;
                } else if let Some((found_idx, marker_len)) = find_thought_marker_pos(slice) {
                    let (before, end_idx) = marker_slice_bounds(slice, found_idx, marker_len);
                    if !before.trim().is_empty() {
                        send_event(event_tx, AgentEvent::StreamToken(before.to_string()));
                        full_content.push_str(before);
                    }
                    state.in_thought_block = true;
                    send_event(event_tx, AgentEvent::ReasoningToken(String::new()));
                    current_pos += end_idx;
                    continue;
                }
            }
        }

        if !state.is_thinking && !state.in_thought_block && !slice.is_empty() {
            full_content.push_str(slice);
            send_event(event_tx, AgentEvent::StreamToken(slice.to_string()));
            current_pos = text.len();
            received_any_token = true;
        }

        if state.is_thinking {
            if step_explicit_thinking(
                slice,
                &mut current_pos,
                state,
                reasoning_content,
                event_tx,
                false,
            ) {
                break;
            }
        } else if state.in_thought_block
            && step_in_thought_block(
                slice,
                &mut current_pos,
                state,
                reasoning_content,
                event_tx,
                true,
                false,
            )
        {
            break;
        }

        if current_pos < text.len() {
            received_any_token = true;
        }
    }

    received_any_token
}

async fn emit_ollama_kv_metrics(
    final_data: &ollama_rs::generation::chat::ChatMessageFinalResponseData,
    history: &[ChatMessage],
    context_size: u64,
    event_tx: &EventTxLock,
) -> Option<f32> {
    let total_prompt_tokens = crate::context_manager::estimate_tokens(history);
    let total_tokens = total_prompt_tokens.max(final_data.prompt_eval_count as usize);
    let cached_tokens = total_tokens.saturating_sub(final_data.prompt_eval_count as usize);
    let hit_pct = if total_tokens > 0 {
        (cached_tokens as f64 / total_tokens as f64) * 100.0
    } else {
        0.0
    };

    let p_duration = std::time::Duration::from_nanos(final_data.prompt_eval_duration);
    let g_duration = std::time::Duration::from_nanos(final_data.eval_duration);
    let prompt_tps = if p_duration.as_secs_f64() > 0.0 {
        final_data.prompt_eval_count as f64 / p_duration.as_secs_f64()
    } else {
        0.0
    };
    let gen_tps = if g_duration.as_secs_f64() > 0.0 {
        final_data.eval_count as f64 / g_duration.as_secs_f64()
    } else {
        0.0
    };

    let metric_msg = format!(
        "📊 [Ollama KV Cache]: {}/{} tokens cached ({:.1}% hit) | Prompt Eval: {} tok in {:.2}s ({:.1} t/s) | Gen: {} tok in {:.2}s ({:.1} t/s)",
        cached_tokens,
        total_tokens,
        hit_pct,
        final_data.prompt_eval_count,
        p_duration.as_secs_f64(),
        prompt_tps,
        final_data.eval_count,
        g_duration.as_secs_f64(),
        gen_tps
    );

    send_event_async(event_tx, AgentEvent::SystemUpdate(metric_msg)).await;
    send_event_async(
        event_tx,
        AgentEvent::ContextStatus {
            used: total_prompt_tokens,
            total: context_size,
            kv_cache_hit_pct: Some(hit_pct as f32),
        },
    )
    .await;

    Some(hit_pct as f32)
}

async fn open_ollama_stream(
    ollama: &Ollama,
    mut request_msg: ChatMessageRequest,
    event_tx: &EventTxLock,
) -> Result<
    std::pin::Pin<
        Box<dyn futures::Stream<Item = Result<ChatMessageResponse, miette::Report>> + Send>,
    >,
> {
    let mut s = None;
    for attempt in 1..=3 {
        match ollama.send_chat_messages_stream(request_msg.clone()).await {
            Ok(res) => {
                s = Some(res);
                break;
            }
            Err(e) => {
                let err_str = e.to_string();
                if err_str.to_lowercase().contains("does not support tools")
                    && !request_msg.tools.is_empty()
                {
                    send_event_async(
                        event_tx,
                        AgentEvent::SystemUpdate(
                            "ℹ️ Model does not support native Ollama tools; falling back to text mode."
                                .to_string(),
                        ),
                    )
                    .await;
                    request_msg.tools.clear();
                    continue;
                }
                send_event_async(
                    event_tx,
                    AgentEvent::SystemUpdate(format!(
                        "⚠️ Ollama Error: {}. Retrying (attempt {}/3)...",
                        err_str, attempt
                    )),
                )
                .await;
                tokio::time::sleep(tokio::time::Duration::from_secs(1)).await;
            }
        }
    }
    let s = s.ok_or_else(|| miette!("Ollama chat stream failed"))?;
    Ok(Box::pin(s.map(|res| {
        res.map_err(|_| miette!("Ollama Stream Disconnected"))
    })))
}

pub(super) async fn run_ollama_chat(
    ollama: &Ollama,
    history: &[ChatMessage],
    request: &ChatRequest,
    options: ModelOptions,
    full_content: &mut String,
    reasoning_content: &mut String,
    native_tool_calls: &mut Vec<ToolCall>,
) -> Result<Option<f32>> {
    let is_reasoning = is_reasoning_model_name(&request.model);
    send_event_async(
        &request.event_tx,
        AgentEvent::Thinking(Some("Thinking...".to_string())),
    )
    .await;

    let mut request_msg =
        ChatMessageRequest::new(request.model.clone(), history.to_vec()).options(options);
    if let Some(registry) = &request.tool_registry {
        request_msg = request_msg.tools(registry.clone());
    }

    let mut stream = open_ollama_stream(ollama, request_msg, &request.event_tx).await?;
    let mut state = ThinkStreamState::new(is_reasoning, false);
    let mut last_segments: Vec<String> = Vec::new();
    let mut last_thinking_segments: Vec<String> = Vec::new();
    let mut token_count = 0;
    let start_time = std::time::Instant::now();
    let mut final_metrics = None;

    while let Some(res) = stream.next().await {
        token_count += 1;
        emit_tps_pulse(token_count, start_time, &request.event_tx);
        if request.stop.load(std::sync::atomic::Ordering::Relaxed) {
            break;
        }
        let chunk = res?;
        if let Some(final_data) = &chunk.final_data {
            final_metrics = Some(final_data.clone());
        }

        state.got_native_thinking = false;
        let mut received_any_token = false;
        if let Some(thinking) = &chunk.message.thinking
            && !thinking.is_empty()
        {
            state.got_native_thinking = true;
            received_any_token = true;
            push_capped_reasoning(reasoning_content, thinking);
            send_event(
                &request.event_tx,
                AgentEvent::ReasoningToken(thinking.clone()),
            );
            if check_thinking_repetition(thinking, &mut last_thinking_segments) {
                *full_content = "⚠️ [SENTINEL - THINKING LOOP]: Repetition detected in reasoning block. \
                    The model's internal reasoning is stuck in a loop. Breaking stream to prevent runaway.".to_string();
                send_event(
                    &request.event_tx,
                    AgentEvent::SubagentStatus(Some(
                        "🛑 Thinking Repetition Sentinel triggered".to_string(),
                    )),
                );
                break;
            }
        }

        if process_ollama_content_chunk(
            &chunk.message.content,
            &mut state,
            full_content,
            reasoning_content,
            &request.event_tx,
        ) {
            received_any_token = true;
        }

        if state.first_token && received_any_token {
            state.first_token = false;
            send_event(&request.event_tx, AgentEvent::Thinking(None));
            send_event(&request.event_tx, AgentEvent::SubagentStatus(None));
        }

        for call in chunk.message.tool_calls {
            append_native_tool_call(
                call,
                full_content,
                &request.event_tx,
                &request.on_tool_call,
                native_tool_calls,
            );
        }

        if let Some(warning) = check_content_repetition(
            chunk.message.content.trim(),
            &mut last_segments,
            full_content,
        ) {
            full_content.push_str(warning);
            send_event_async(
                &request.event_tx,
                AgentEvent::StreamToken(warning.to_string()),
            )
            .await;
            break;
        }
    }

    if let Some(metrics) = final_metrics {
        return Ok(emit_ollama_kv_metrics(
            &metrics,
            history,
            request.sampling.context_size,
            &request.event_tx,
        )
        .await);
    }
    Ok(None)
}
