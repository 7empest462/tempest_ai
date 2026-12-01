use std::collections::{HashMap, HashSet};

use futures::StreamExt;
use miette::{Result, miette};
use ollama_rs::generation::chat::ChatMessage;
use ollama_rs::generation::tools::{ToolCall, ToolCallFunction};

use super::helpers::{
    EventTxLock, emit_tps_pulse, extract_tool_calls_from_text, is_reasoning_model_name,
    parse_indexed_tool_name, send_event, send_event_async,
};
use super::types::ChatRequest;
use crate::tui::AgentEvent;

fn handle_bridge_content_token(
    token: &str,
    tag_residue: &mut String,
    is_thinking: &mut bool,
    in_thought_block: bool,
    full_content: &mut String,
    reasoning_content: &mut String,
    event_tx: &EventTxLock,
) {
    let mut text = std::mem::take(tag_residue);
    text.push_str(token);

    let mut current_pos = 0;
    while current_pos < text.len() {
        let Some(slice) = text.get(current_pos..) else {
            break;
        };
        if !*is_thinking && !in_thought_block {
            if let Some((before, _)) = slice.split_once("<think>") {
                if !before.trim().is_empty() {
                    full_content.push_str(before);
                    send_event(event_tx, AgentEvent::StreamToken(before.to_string()));
                }
                *is_thinking = true;
                send_event(event_tx, AgentEvent::ReasoningToken(String::new()));
                current_pos += before.len() + 7;
                continue;
            } else if let Some(last_lt) = slice.rfind('<')
                && let Some((before, pot_tag)) = slice.get(..last_lt).zip(slice.get(last_lt..))
                && "<think>".starts_with(pot_tag)
            {
                *tag_residue = pot_tag.to_string();
                if !before.is_empty() {
                    full_content.push_str(before);
                    send_event(event_tx, AgentEvent::StreamToken(before.to_string()));
                }
                break;
            }
        }

        if *is_thinking {
            if let Some((reasoning, _)) = slice.split_once("</think>") {
                reasoning_content.push_str(reasoning);
                send_event(event_tx, AgentEvent::ReasoningToken(reasoning.to_string()));
                *is_thinking = false;
                current_pos += reasoning.len() + 8;
                continue;
            } else if let Some((reasoning, _)) = slice
                .split_once("```json")
                .or_else(|| slice.split_once("{\"tool\":"))
            {
                reasoning_content.push_str(reasoning);
                send_event(event_tx, AgentEvent::ReasoningToken(reasoning.to_string()));
                *is_thinking = false;
                send_event(event_tx, AgentEvent::Thinking(None));
                current_pos += reasoning.len();
                continue;
            } else if let Some(last_lt) = slice.rfind('<')
                && let Some((before, pot_tag)) = slice.get(..last_lt).zip(slice.get(last_lt..))
                && "</think>".starts_with(pot_tag)
            {
                *tag_residue = pot_tag.to_string();
                if !before.is_empty() {
                    reasoning_content.push_str(before);
                    send_event(event_tx, AgentEvent::ReasoningToken(before.to_string()));
                }
                break;
            }

            reasoning_content.push_str(slice);
            send_event(event_tx, AgentEvent::ReasoningToken(slice.to_string()));
            break;
        } else {
            full_content.push_str(slice);
            send_event(event_tx, AgentEvent::StreamToken(slice.to_string()));
            break;
        }
    }
}

fn process_bridge_tool_deltas(
    tool_calls: &[serde_json::Value],
    native_tool_calls: &mut Vec<ToolCall>,
    tool_arguments_deltas: &mut HashMap<usize, String>,
    max_tool_index: &mut usize,
    event_tx: &EventTxLock,
) {
    for tc in tool_calls {
        let index_from_provider = tc.get("index").and_then(|i| i.as_u64()).map(|i| i as usize);
        let Some(func) = tc.get("function") else {
            continue;
        };

        let (actual_name, override_idx) = func
            .get("name")
            .and_then(|n| n.as_str())
            .map(parse_indexed_tool_name)
            .unwrap_or_default();

        let resolved_idx = override_idx.or(index_from_provider);
        if actual_name.is_empty() && resolved_idx.is_none() {
            continue;
        }

        let extracted_idx = resolved_idx.unwrap_or_else(|| {
            let idx = *max_tool_index;
            *max_tool_index = max_tool_index.saturating_add(1);
            idx
        });
        if let Some(idx) = resolved_idx {
            *max_tool_index = (*max_tool_index).max(idx + 1);
        }

        while native_tool_calls.len() <= extracted_idx {
            native_tool_calls.push(ToolCall {
                function: ToolCallFunction {
                    name: String::new(),
                    arguments: serde_json::Value::Object(serde_json::Map::new()),
                },
            });
        }

        if !actual_name.is_empty()
            && let Some(call) = native_tool_calls.get_mut(extracted_idx)
            && call.function.name.is_empty()
        {
            call.function.name = actual_name.clone();
            send_event(
                event_tx,
                AgentEvent::StreamToken(format!("\n\n```json\n// Tool: {}\n", actual_name)),
            );
        }

        let args_delta_opt = func.get("arguments").and_then(|a| {
            if let Some(s) = a.as_str() {
                Some(s.to_string())
            } else if a.is_object() {
                Some(a.to_string())
            } else {
                None
            }
        });

        if let Some(args_delta) = args_delta_opt
            && !args_delta.is_empty()
        {
            tool_arguments_deltas
                .entry(extracted_idx)
                .or_default()
                .push_str(&args_delta);
            send_event(event_tx, AgentEvent::StreamToken(args_delta));
        }
    }
}

async fn finalize_bridge_tool_calls(
    tool_arguments_deltas: HashMap<usize, String>,
    native_tool_calls: &mut Vec<ToolCall>,
    full_content: &mut String,
    reasoning_content: &str,
    event_tx: &EventTxLock,
) {
    for (idx, args_str) in tool_arguments_deltas {
        if args_str.is_empty() {
            continue;
        }
        let escaped_args = crate::overwatch::escape_json_control_chars(&args_str);
        if let Ok(args_val) = serde_json::from_str::<serde_json::Value>(&escaped_args) {
            if let Some(call) = native_tool_calls.get_mut(idx) {
                call.function.arguments = args_val;
            }
            continue;
        }
        let repaired = crate::overwatch::repair_json_str(&escaped_args);
        match serde_json::from_str::<serde_json::Value>(&repaired) {
            Ok(args_val) => {
                if let Some(call) = native_tool_calls.get_mut(idx) {
                    call.function.arguments = args_val;
                }
            }
            Err(_) => {
                send_event(
                    event_tx,
                    AgentEvent::SystemUpdate(format!(
                        "⚠️ Could not parse tool arguments for index {}: {}",
                        idx,
                        args_str.chars().take(100).collect::<String>()
                    )),
                );
            }
        }
    }

    native_tool_calls.retain(|call| !call.function.name.is_empty());

    let content_for_extraction = format!("{}\n{}", reasoning_content, full_content);
    for call in &*native_tool_calls {
        let json_val = serde_json::json!({
            "tool": call.function.name,
            "arguments": call.function.arguments
        });
        if let Ok(json_str) = serde_json::to_string(&json_val) {
            if !full_content.ends_with('\n') && !full_content.is_empty() {
                full_content.push('\n');
            }
            full_content.push_str(&json_str);
        }
    }

    extract_tool_calls_from_text(&content_for_extraction, true, native_tool_calls).await;

    let mut seen = HashSet::new();
    native_tool_calls.retain(|call| {
        let key = format!("{}:{}", call.function.name, call.function.arguments);
        seen.insert(key)
    });

    if !native_tool_calls.is_empty()
        && let Some(pos) = full_content.find('{')
    {
        full_content.truncate(pos);
    }
}

pub(super) async fn run_bridge_chat(
    bridge: &crate::ai_bridge::TempestAiBridge,
    history: &[ChatMessage],
    request: &ChatRequest,
    full_content: &mut String,
    reasoning_content: &mut String,
    native_tool_calls: &mut Vec<ToolCall>,
) -> Result<()> {
    let is_reasoning = is_reasoning_model_name(&request.model);
    send_event_async(
        &request.event_tx,
        AgentEvent::Thinking(Some("Thinking...".to_string())),
    )
    .await;

    let mut stream = bridge
        .stream_chat(history.to_vec(), request.tool_registry.clone())
        .await?;

    send_event_async(
        &request.event_tx,
        AgentEvent::SubagentStatus(Some(
            "⚡ Bridge: Connection established, waiting for tokens...".to_string(),
        )),
    )
    .await;

    let mut is_thinking = is_reasoning;
    let in_thought_block = is_reasoning;
    let mut tag_residue = String::new();
    let mut first_token = true;
    let mut token_count = 0;
    let start_time = std::time::Instant::now();
    let mut tool_arguments_deltas: HashMap<usize, String> = HashMap::new();
    let mut max_tool_index = 0usize;

    while let Some(chunk_res) = stream.next().await {
        if request.stop.load(std::sync::atomic::Ordering::Relaxed) {
            break;
        }
        let chunk_val = chunk_res.map_err(|e| miette!("Bridge Stream Error: {}", e))?;

        let Some(choice) = chunk_val
            .get("choices")
            .and_then(|c| c.as_array())
            .and_then(|c| c.first())
        else {
            continue;
        };
        let delta = choice.get("delta").cloned().unwrap_or_default();

        if let Some(token) = delta.get("content").and_then(|c| c.as_str()) {
            token_count += 1;
            emit_tps_pulse(token_count, start_time, &request.event_tx);

            if first_token {
                first_token = false;
                send_event_async(&request.event_tx, AgentEvent::Thinking(None)).await;
                send_event_async(
                    &request.event_tx,
                    AgentEvent::SubagentStatus(Some(
                        "🌊 Stream Active: Receiving tokens...".to_string(),
                    )),
                )
                .await;
            }
            handle_bridge_content_token(
                token,
                &mut tag_residue,
                &mut is_thinking,
                in_thought_block,
                full_content,
                reasoning_content,
                &request.event_tx,
            );
        }

        if let Some(tool_calls) = delta.get("tool_calls").and_then(|t| t.as_array()) {
            process_bridge_tool_deltas(
                tool_calls,
                native_tool_calls,
                &mut tool_arguments_deltas,
                &mut max_tool_index,
                &request.event_tx,
            );
        }
    }

    finalize_bridge_tool_calls(
        tool_arguments_deltas,
        native_tool_calls,
        full_content,
        reasoning_content,
        &request.event_tx,
    )
    .await;

    Ok(())
}
