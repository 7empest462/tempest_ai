use miette::{IntoDiagnostic, Result, miette};
use mistralrs::{
    CalledFunction, Function, Model, RequestBuilder, Response as MistralResponse, SamplingParams,
    TextMessageRole, Tool, ToolCallResponse, ToolCallType, ToolChoice, ToolType,
};
use ollama_rs::generation::chat::{ChatMessage, MessageRole};
use ollama_rs::generation::tools::{ToolCall, ToolCallFunction};

use super::helpers::{
    EventTxLock, append_native_tool_call, check_content_repetition, check_thinking_repetition,
    emit_tps_pulse, is_reasoning_model_name, push_capped_reasoning, send_event,
};
use super::stream_text::{
    ThinkStreamState, find_thought_marker_pos, marker_slice_bounds, starts_with_implicit_thinking,
    step_explicit_thinking, step_in_thought_block,
};
use super::types::ChatRequest;
use crate::tui::AgentEvent;

fn append_history_messages_to_mlx(
    mut request_builder: RequestBuilder,
    history: &[ChatMessage],
) -> RequestBuilder {
    let mut system_content = Vec::new();
    let mut other_messages: Vec<ChatMessage> = Vec::new();

    for msg in history {
        if msg.role == MessageRole::System {
            system_content.push(msg.content.clone());
        } else {
            if let Some(last) = other_messages.last_mut()
                && last.role == msg.role
            {
                last.content.push_str("\n\n");
                last.content.push_str(&msg.content);
                continue;
            }
            other_messages.push(msg.clone());
        }
    }

    let merged_system = system_content.join("\n\n");
    if !merged_system.is_empty() {
        request_builder = request_builder.add_message(TextMessageRole::System, merged_system);
    }

    if other_messages.is_empty() || other_messages.iter().all(|m| m.role != MessageRole::User) {
        let user_content = history
            .last()
            .filter(|m| m.role == MessageRole::User)
            .map(|m| m.content.clone())
            .unwrap_or_else(|| "Hello, please begin.".to_string());
        return request_builder.add_message(TextMessageRole::User, user_content);
    }

    let mut total_tool_calls = 0;
    let mut total_tool_results = 0;
    for msg in other_messages {
        match msg.role {
            MessageRole::User => {
                request_builder = request_builder.add_message(TextMessageRole::User, msg.content);
            }
            MessageRole::Assistant => {
                if !msg.tool_calls.is_empty() {
                    let mut mistral_calls = Vec::new();
                    for (i, c) in msg.tool_calls.iter().enumerate() {
                        mistral_calls.push(ToolCallResponse {
                            index: i,
                            id: format!("call_{}", total_tool_calls + i),
                            tp: ToolCallType::Function,
                            function: CalledFunction {
                                name: c.function.name.clone(),
                                arguments: c.function.arguments.to_string(),
                            },
                        });
                    }
                    total_tool_calls += msg.tool_calls.len();
                    request_builder = request_builder.add_message_with_tool_call(
                        TextMessageRole::Assistant,
                        msg.content,
                        mistral_calls,
                    );
                } else {
                    request_builder =
                        request_builder.add_message(TextMessageRole::Assistant, msg.content);
                }
            }
            MessageRole::Tool => {
                let call_id = format!("call_{}", total_tool_results);
                request_builder = request_builder.add_tool_message(msg.content, call_id);
                total_tool_results += 1;
            }
            _ => {
                request_builder = request_builder.add_message(TextMessageRole::User, msg.content);
            }
        }
    }
    request_builder
}

fn build_mlx_request_builder(
    history: &[ChatMessage],
    request: &ChatRequest,
    is_reasoning_model: bool,
) -> RequestBuilder {
    let mut request_builder = append_history_messages_to_mlx(RequestBuilder::new(), history);
    if is_reasoning_model {
        request_builder = request_builder.enable_thinking(true);
    }

    if let Some(registry) = &request.tool_registry {
        let mut mistral_tools = Vec::new();
        for tool in registry {
            let schema_val =
                serde_json::to_value(&tool.function.parameters).unwrap_or(serde_json::json!({}));
            // Preserve the full JSON Schema (required, enum, $defs, types) instead of only `properties`.
            let parameters = schema_val.as_object().map(|obj| {
                let mut full: std::collections::HashMap<String, serde_json::Value> =
                    obj.iter().map(|(k, v)| (k.clone(), v.clone())).collect();
                full.entry("type".to_string())
                    .or_insert_with(|| serde_json::json!("object"));
                full.entry("properties".to_string())
                    .or_insert_with(|| serde_json::json!({}));
                full
            });
            mistral_tools.push(Tool {
                tp: ToolType::Function,
                function: Function {
                    name: tool.function.name.clone(),
                    description: Some(tool.function.description.clone()),
                    parameters,
                },
            });
        }
        if !mistral_tools.is_empty() {
            request_builder = request_builder
                .set_tools(mistral_tools)
                .set_tool_choice(ToolChoice::Auto);
        }
    }

    let mut sampling_params = SamplingParams::deterministic();
    sampling_params.temperature = Some(request.sampling.temperature.into());
    sampling_params.top_p = Some(request.sampling.top_p.into());
    sampling_params.top_k = Some(40);
    sampling_params.repetition_penalty = Some(request.sampling.repeat_penalty);
    sampling_params.max_len = Some(8192);
    request_builder.set_sampling(sampling_params)
}

fn find_partial_start_tag_or_marker(slice: &str) -> Option<(usize, usize)> {
    let upper = slice.to_ascii_uppercase();
    let markers = ["THOUGHT:", "PLAN:", "REASONING:", "ANALYSIS:"];
    let mut best_partial = None;

    if let Some(last_lt) = slice.rfind('<')
        && let Some(pot_tag) = slice.get(last_lt..)
        && "<think>".starts_with(pot_tag)
    {
        best_partial = Some((last_lt, pot_tag.len()));
    }
    for marker in markers {
        for i in 1..marker.len() {
            if let Some(partial) = marker.get(..i)
                && upper.ends_with(partial)
            {
                let pos = upper.len() - i;
                if best_partial.is_none_or(|(p, _)| pos < p) {
                    best_partial = Some((pos, i));
                }
            }
        }
    }
    best_partial
}

fn handle_mlx_preamble_before_marker(
    before: &str,
    state: &mut ThinkStreamState,
    full_content: &mut String,
    event_tx: &EventTxLock,
) {
    if before.is_empty() {
        state.in_thought_block = true;
        send_event(event_tx, AgentEvent::ReasoningToken(String::new()));
        return;
    }

    let trimmed = before.trim();
    let lower = trimmed.to_lowercase();
    let is_filler = [
        "sure",
        "okay",
        "i can",
        "here is",
        "i will",
        "certainly",
        "alright",
    ]
    .iter()
    .any(|&filler| lower.starts_with(filler) || lower == filler);

    let is_implicit = state.first_token
        && (lower.starts_with("alright, so")
            || lower.starts_with("okay, so")
            || lower.starts_with("so, the user")
            || lower.starts_with("hmm"));

    if is_implicit {
        state.in_thought_block = true;
        send_event(event_tx, AgentEvent::ReasoningToken(String::new()));
        return;
    }

    if !is_filler || trimmed.len() > 40 {
        send_event(event_tx, AgentEvent::StreamToken(before.to_string()));
        full_content.push_str(before);
    }
    state.in_thought_block = true;
    send_event(event_tx, AgentEvent::ReasoningToken(String::new()));
}

fn process_mlx_content(
    content: &str,
    state: &mut ThinkStreamState,
    full_content: &mut String,
    reasoning_content: &mut String,
    event_tx: &EventTxLock,
) {
    let mut text = std::mem::take(&mut state.tag_residue);
    text.push_str(content);

    if state.first_token && !text.trim().is_empty() {
        if starts_with_implicit_thinking(&text) {
            state.in_thought_block = true;
            send_event(event_tx, AgentEvent::ReasoningToken(String::new()));
            send_event(
                event_tx,
                AgentEvent::SubagentStatus(Some("⚡ MLX Engine: Thinking...".to_string())),
            );
        }
        if text.len() >= 10 || !text.starts_with('<') {
            state.first_token = false;
            if !text.contains("<think>") {
                send_event(event_tx, AgentEvent::Thinking(None));
                send_event(event_tx, AgentEvent::SubagentStatus(None));
            }
        }
    }

    let mut current_pos = 0;
    while current_pos < text.len() {
        let Some(slice) = text.get(current_pos..) else {
            break;
        };
        if !state.is_thinking && !state.in_thought_block {
            if let Some((before, _)) = slice.split_once("<think>") {
                if !before.is_empty() {
                    full_content.push_str(before);
                    send_event(event_tx, AgentEvent::StreamToken(before.to_string()));
                }
                state.is_thinking = true;
                current_pos += before.len() + 7;
            } else if let Some((found_idx, marker_len)) = find_thought_marker_pos(slice) {
                let (before, end_idx) = marker_slice_bounds(slice, found_idx, marker_len);
                handle_mlx_preamble_before_marker(before, state, full_content, event_tx);
                current_pos += end_idx;
            } else if let Some((found_idx_rel, _)) = find_partial_start_tag_or_marker(slice) {
                let before = slice.get(..found_idx_rel).unwrap_or("");
                if !before.is_empty() {
                    full_content.push_str(before);
                    send_event(event_tx, AgentEvent::StreamToken(before.to_string()));
                }
                state.tag_residue = slice.get(found_idx_rel..).unwrap_or("").to_string();
                break;
            } else {
                full_content.push_str(slice);
                send_event(event_tx, AgentEvent::StreamToken(slice.to_string()));
                break;
            }
        } else if state.is_thinking {
            if step_explicit_thinking(
                slice,
                &mut current_pos,
                state,
                reasoning_content,
                event_tx,
                true,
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
                false,
                true,
            )
        {
            break;
        }
    }
}

fn check_mlx_dynamic_sentinels(
    trimmed: &str,
    last_segments: &mut Vec<String>,
    full_content: &mut String,
    event_tx: &EventTxLock,
) -> bool {
    if let Some(warning) = check_content_repetition(trimmed, last_segments, full_content) {
        full_content.push_str(warning);
        send_event(event_tx, AgentEvent::StreamToken(warning.to_string()));
        return true;
    }

    let lower_trimmed = trimmed.to_lowercase();
    if lower_trimmed.contains("would you like me to")
        || lower_trimmed.contains("shall i")
        || lower_trimmed.contains("do you want me to")
    {
        let warning = "\n\n⚠️ [PASSIVITY SENTINEL]: Take action. Do not ask permission for the next logical step.";
        full_content.push_str(warning);
        send_event(event_tx, AgentEvent::StreamToken(warning.to_string()));
    }

    if trimmed
        .chars()
        .any(|c| ('\u{4e00}'..='\u{9fff}').contains(&c) || ('\u{3400}'..='\u{4dbf}').contains(&c))
    {
        let warning = "\n\n⚠️ [LANGUAGE SENTINEL]: Respond in English only.";
        full_content.push_str(warning);
        send_event(event_tx, AgentEvent::StreamToken(warning.to_string()));
    }
    false
}

struct MlxLoopState<'a> {
    state: &'a mut ThinkStreamState,
    full_content: &'a mut String,
    reasoning_content: &'a mut String,
    native_tool_calls: &'a mut Vec<ToolCall>,
    pending_tool_deltas: &'a mut std::collections::BTreeMap<usize, (String, String)>,
    last_segments: &'a mut Vec<String>,
    last_thinking_segments: &'a mut Vec<String>,
}

fn finalize_mlx_tool_deltas(
    pending_tool_deltas: std::collections::BTreeMap<usize, (String, String)>,
    full_content: &mut String,
    request: &ChatRequest,
    native_tool_calls: &mut Vec<ToolCall>,
) {
    for (_, (name, raw_args)) in pending_tool_deltas {
        if name.is_empty() {
            continue;
        }
        let escaped_args = crate::overwatch::escape_json_control_chars(&raw_args);
        let arguments = serde_json::from_str::<serde_json::Value>(&escaped_args)
            .or_else(|_| {
                let repaired = crate::overwatch::repair_json_str(&escaped_args);
                serde_json::from_str::<serde_json::Value>(&repaired)
            })
            .unwrap_or_else(|_| serde_json::json!({}));
        let mapped_call = ToolCall {
            function: ToolCallFunction { name, arguments },
        };
        append_native_tool_call(
            mapped_call,
            full_content,
            &request.event_tx,
            &request.on_tool_call,
            native_tool_calls,
        );
    }
}

fn handle_mlx_stream_chunk(
    chunk: mistralrs::ChatCompletionChunkResponse,
    request: &ChatRequest,
    loop_state: &mut MlxLoopState<'_>,
) -> bool {
    let Some(choice) = chunk.choices.first() else {
        return false;
    };
    if let Some(tool_calls) = &choice.delta.tool_calls {
        loop_state.state.in_thought_block = false;
        loop_state.state.is_thinking = false;
        send_event(&request.event_tx, AgentEvent::Thinking(None));
        for call in tool_calls {
            let entry = loop_state
                .pending_tool_deltas
                .entry(call.index)
                .or_default();
            if !call.function.name.is_empty() {
                entry.0 = call.function.name.clone();
            }
            if !call.function.arguments.is_empty() {
                entry.1.push_str(&call.function.arguments);
            }
        }
    }

    if let Some(reasoning) = &choice.delta.reasoning_content
        && !reasoning.is_empty()
    {
        if check_thinking_repetition(reasoning, loop_state.last_thinking_segments) {
            *loop_state.full_content =
                "⚠️ [SENTINEL - THINKING LOOP]: Repetition detected in reasoning block. \
                    Breaking stream to prevent runaway."
                    .to_string();
            send_event(
                &request.event_tx,
                AgentEvent::SubagentStatus(Some(
                    "🛑 Thinking Repetition Sentinel triggered".to_string(),
                )),
            );
            return true;
        }
        push_capped_reasoning(loop_state.reasoning_content, reasoning);
        send_event(
            &request.event_tx,
            AgentEvent::ReasoningToken(reasoning.clone()),
        );
        if loop_state.state.first_token {
            loop_state.state.first_token = false;
            send_event(&request.event_tx, AgentEvent::Thinking(None));
            send_event(&request.event_tx, AgentEvent::SubagentStatus(None));
        }
    }

    if let Some(content) = &choice.delta.content {
        process_mlx_content(
            content,
            loop_state.state,
            loop_state.full_content,
            loop_state.reasoning_content,
            &request.event_tx,
        );
        let trimmed = content.trim();
        if !trimmed.is_empty()
            && check_mlx_dynamic_sentinels(
                trimmed,
                loop_state.last_segments,
                loop_state.full_content,
                &request.event_tx,
            )
        {
            return true;
        }
        // Only hard-stop on text-embedded tool JSON when the engine has not produced native
        // tool calls; otherwise parallel native calls would be truncated mid-stream.
        if loop_state.native_tool_calls.is_empty()
            && loop_state.pending_tool_deltas.is_empty()
            && crate::overwatch::is_complete_tool_json(loop_state.full_content)
        {
            send_event(
                &request.event_tx,
                AgentEvent::SystemUpdate(
                    "🛑 Hard Stop: Tool call detected, yielding execution.".to_string(),
                ),
            );
            return true;
        }
    }
    false
}

pub(super) async fn run_mlx_chat(
    mistral_model: &std::sync::Arc<Model>,
    history: &[ChatMessage],
    request: &ChatRequest,
    full_content: &mut String,
    reasoning_content: &mut String,
    native_tool_calls: &mut Vec<ToolCall>,
) -> Result<()> {
    let est_tokens = crate::context_manager::estimate_tokens(history);
    send_event(
        &request.event_tx,
        AgentEvent::Thinking(Some("Thinking...".to_string())),
    );
    send_event(
        &request.event_tx,
        AgentEvent::ContextStatus {
            used: est_tokens,
            total: request.sampling.context_size,
            kv_cache_hit_pct: None,
        },
    );
    send_event(
        &request.event_tx,
        AgentEvent::SubagentStatus(Some(format!(
            "⚡ MLX Engine: Dispatching request ({} history tokens)...",
            est_tokens
        ))),
    );

    let is_reasoning_model = is_reasoning_model_name(&request.model);
    let request_builder = build_mlx_request_builder(history, request, is_reasoning_model);
    send_event(
        &request.event_tx,
        AgentEvent::SubagentStatus(Some(
            "⚡ MLX Engine: Dispatching Request to Metal...".to_string(),
        )),
    );

    let mut stream = mistral_model
        .stream_chat_request(request_builder)
        .await
        .into_diagnostic()?;

    send_event(
        &request.event_tx,
        AgentEvent::SubagentStatus(Some(
            "⚡ MLX Engine: Stream established, waiting for first token...".to_string(),
        )),
    );

    let mut state = ThinkStreamState::new(is_reasoning_model, is_reasoning_model);
    if state.is_thinking {
        send_event(&request.event_tx, AgentEvent::ReasoningToken(String::new()));
        send_event(&request.event_tx, AgentEvent::Thinking(None));
    }

    let mut last_segments: Vec<String> = Vec::new();
    let mut last_thinking_segments: Vec<String> = Vec::new();
    let mut pending_tool_deltas: std::collections::BTreeMap<usize, (String, String)> =
        std::collections::BTreeMap::new();
    let mut loop_state = MlxLoopState {
        state: &mut state,
        full_content,
        reasoning_content,
        native_tool_calls,
        pending_tool_deltas: &mut pending_tool_deltas,
        last_segments: &mut last_segments,
        last_thinking_segments: &mut last_thinking_segments,
    };
    let mut token_count = 0;
    let start_time = std::time::Instant::now();

    while let Some(response) = stream.next().await {
        token_count += 1;
        emit_tps_pulse(token_count, start_time, &request.event_tx);
        if request.stop.load(std::sync::atomic::Ordering::Relaxed) {
            break;
        }

        match response {
            MistralResponse::Chunk(chunk) => {
                if handle_mlx_stream_chunk(chunk, request, &mut loop_state) {
                    break;
                }
            }
            MistralResponse::ModelError(e, _) => {
                return Err(miette!("MLX Model Error: {}", e));
            }
            _ => {}
        }
    }

    finalize_mlx_tool_deltas(
        pending_tool_deltas,
        full_content,
        request,
        native_tool_calls,
    );

    Ok(())
}
