use super::FALLBACK_THOUGHT_SIGNATURE;
use parking_lot::Mutex;
use std::sync::Arc;

fn target_role(msg: &ollama_rs::generation::chat::ChatMessage) -> &'static str {
    match msg.role {
        ollama_rs::generation::chat::MessageRole::System => {
            if parse_tool_name_from_system_msg(&msg.content).is_some() {
                "tool"
            } else {
                "system"
            }
        }
        ollama_rs::generation::chat::MessageRole::User => "user",
        ollama_rs::generation::chat::MessageRole::Assistant => "assistant",
        ollama_rs::generation::chat::MessageRole::Tool => "tool",
    }
}

fn is_retrieved_context_system_msg(val: &serde_json::Value) -> bool {
    val.get("role").and_then(|r| r.as_str()) == Some("system")
        && val
            .get("content")
            .and_then(|c| c.as_str())
            .is_some_and(|c| c.starts_with("### [RETRIEVED HISTORICAL CONTEXT]"))
}

fn is_retrieved_context_chat_msg(msg: &ollama_rs::generation::chat::ChatMessage) -> bool {
    msg.role == ollama_rs::generation::chat::MessageRole::System
        && msg
            .content
            .starts_with("### [RETRIEVED HISTORICAL CONTEXT]")
}

fn messages_match(
    raw_msg: &serde_json::Value,
    chat_msg: &ollama_rs::generation::chat::ChatMessage,
) -> bool {
    let Some(raw_role) = raw_msg.get("role").and_then(|r| r.as_str()) else {
        return false;
    };
    let target = target_role(chat_msg);
    if raw_role != target {
        return false;
    }
    if target == "user" {
        let raw_content = raw_msg
            .get("content")
            .and_then(|c| c.as_str())
            .unwrap_or("");
        if raw_content != chat_msg.content
            && !raw_content.ends_with(&chat_msg.content)
            && !chat_msg.content.ends_with(raw_content)
        {
            return false;
        }
    } else if target == "tool" {
        let raw_content = raw_msg
            .get("content")
            .and_then(|c| c.as_str())
            .unwrap_or("");
        if raw_content != chat_msg.content {
            return false;
        }
    }
    true
}

fn align_raw_history(
    raw_hist: &mut Vec<serde_json::Value>,
    messages: &[ollama_rs::generation::chat::ChatMessage],
) -> usize {
    let mut best_offset = raw_hist.len();
    let mut best_msg_idx = 0;

    for offset in 0..=raw_hist.len() {
        let mut p_raw = offset;
        let mut p_msg = 0;
        let mut all_match = true;

        while let (Some(raw_item), Some(msg_item)) = (raw_hist.get(p_raw), messages.get(p_msg)) {
            if is_retrieved_context_system_msg(raw_item) {
                p_raw += 1;
                continue;
            }
            if is_retrieved_context_chat_msg(msg_item) {
                p_msg += 1;
                continue;
            }
            if messages_match(raw_item, msg_item) {
                p_raw += 1;
                p_msg += 1;
            } else {
                all_match = false;
                break;
            }
        }

        while raw_hist
            .get(p_raw)
            .is_some_and(is_retrieved_context_system_msg)
        {
            p_raw += 1;
        }

        if all_match && p_raw == raw_hist.len() {
            best_offset = offset;
            best_msg_idx = p_msg;
            break;
        }
    }

    if best_offset > 0 {
        if let Some(suffix) = raw_hist.get(best_offset..) {
            *raw_hist = suffix.to_vec();
        } else {
            raw_hist.clear();
        }
    }

    best_msg_idx
}

fn has_valid_thought_signature(tc: &serde_json::Value) -> bool {
    tc.get("extra_content")
        .and_then(|ec| ec.get("google"))
        .and_then(|g| g.get("thought_signature"))
        .and_then(|ts| ts.as_str())
        .is_some_and(|s| !s.is_empty())
}

fn sync_matched_history(
    raw_hist: &mut [serde_json::Value],
    messages: &[ollama_rs::generation::chat::ChatMessage],
    best_msg_idx: usize,
    is_gemini: bool,
) {
    let mut p_raw = 0;
    let mut p_msg = 0;
    while p_raw < raw_hist.len() && p_msg < best_msg_idx {
        let Some(raw_item) = raw_hist.get_mut(p_raw) else {
            break;
        };
        let Some(msg_item) = messages.get(p_msg) else {
            break;
        };
        if is_retrieved_context_system_msg(raw_item) {
            p_raw += 1;
            continue;
        }
        if is_retrieved_context_chat_msg(msg_item) {
            p_msg += 1;
            continue;
        }

        let role = raw_item.get("role").and_then(|r| r.as_str());
        if role == Some("system") {
            if let Some(obj) = raw_item.as_object_mut() {
                obj.insert("content".to_string(), serde_json::json!(msg_item.content));
            }
        } else if is_gemini
            && role == Some("assistant")
            && let Some(tool_calls) = raw_item
                .get_mut("tool_calls")
                .and_then(|tc| tc.as_array_mut())
        {
            for tc in tool_calls {
                if !has_valid_thought_signature(tc) {
                    tc["extra_content"] = serde_json::json!({
                        "google": { "thought_signature": FALLBACK_THOUGHT_SIGNATURE }
                    });
                }
            }
        }

        p_raw += 1;
        p_msg += 1;
    }
}

fn collect_unmatched_calls(raw_hist: &[serde_json::Value]) -> (usize, Vec<serde_json::Value>) {
    let mut call_counter = 0;
    let mut unmatched_calls: Vec<serde_json::Value> = Vec::new();
    for val in raw_hist {
        if let Some(tool_calls) = val.get("tool_calls").and_then(|t| t.as_array()) {
            call_counter += tool_calls.len();
        }
        let role = val.get("role").and_then(|r| r.as_str()).unwrap_or("");
        if role == "assistant" {
            if let Some(tool_calls) = val.get("tool_calls").and_then(|t| t.as_array()) {
                for tc in tool_calls {
                    unmatched_calls.push(tc.clone());
                }
            }
        } else if role == "tool"
            && let Some(tool_call_id) = val.get("tool_call_id").and_then(|id| id.as_str())
            && let Some(pos) = unmatched_calls
                .iter()
                .position(|tc| tc.get("id").and_then(|id| id.as_str()) == Some(tool_call_id))
        {
            unmatched_calls.remove(pos);
        }
    }
    (call_counter, unmatched_calls)
}

fn append_serialized_message(
    raw_hist: &mut Vec<serde_json::Value>,
    msg: &ollama_rs::generation::chat::ChatMessage,
    call_counter: &mut usize,
    unmatched_calls: &mut Vec<serde_json::Value>,
    is_gemini: bool,
) {
    match msg.role {
        ollama_rs::generation::chat::MessageRole::System => {
            if let Some(tool_name) = parse_tool_name_from_system_msg(&msg.content)
                && let Some(pos) = unmatched_calls.iter().rposition(|tc| {
                    tc.get("function")
                        .and_then(|f| f.get("name"))
                        .and_then(|n| n.as_str())
                        == Some(&tool_name)
                })
            {
                let tc = unmatched_calls.remove(pos);
                let call_id = tc.get("id").and_then(|id| id.as_str()).unwrap_or("");
                raw_hist.push(serde_json::json!({
                    "role": "tool",
                    "tool_call_id": call_id,
                    "name": tool_name,
                    "content": msg.content
                }));
            } else {
                raw_hist.push(serde_json::json!({ "role": "system", "content": msg.content }));
            }
        }
        ollama_rs::generation::chat::MessageRole::User => {
            raw_hist.push(serde_json::json!({ "role": "user", "content": msg.content }));
        }
        ollama_rs::generation::chat::MessageRole::Assistant => {
            let mut msg_json = serde_json::json!({ "role": "assistant" });
            if let Some(obj) = msg_json.as_object_mut() {
                if !msg.content.is_empty() {
                    obj.insert("content".to_string(), serde_json::json!(msg.content));
                } else {
                    obj.insert("content".to_string(), serde_json::Value::Null);
                }
            }

            if !msg.tool_calls.is_empty() {
                let mut tool_calls_json = Vec::new();
                for call in &msg.tool_calls {
                    *call_counter += 1;
                    let call_id = format!("call_{}", call_counter);
                    let mut name = call.function.name.clone();
                    if let Some(stripped) = name.strip_prefix("__idx_")
                        && let Some((_, real_name)) = stripped.split_once("__")
                    {
                        name = real_name.to_string();
                    }

                    let mut tc_json = serde_json::json!({
                        "id": call_id,
                        "type": "function",
                        "function": {
                            "name": name,
                            "arguments": call.function.arguments.to_string()
                        }
                    });
                    if is_gemini && let Some(obj) = tc_json.as_object_mut() {
                        obj.insert(
                            "extra_content".to_string(),
                            serde_json::json!({
                                "google": { "thought_signature": FALLBACK_THOUGHT_SIGNATURE }
                            }),
                        );
                    }
                    unmatched_calls.push(tc_json.clone());
                    tool_calls_json.push(tc_json);
                }
                if let Some(obj) = msg_json.as_object_mut() {
                    obj.insert("tool_calls".to_string(), serde_json::json!(tool_calls_json));
                }
            }

            raw_hist.push(msg_json);
        }
        ollama_rs::generation::chat::MessageRole::Tool => {
            let matched_call_id = (!unmatched_calls.is_empty())
                .then(|| {
                    let tc = unmatched_calls.remove(0);
                    tc.get("id")
                        .and_then(|id| id.as_str())
                        .map(|s| s.to_string())
                })
                .flatten();

            let call_id = matched_call_id.unwrap_or_else(|| {
                *call_counter += 1;
                format!("call_{}", call_counter)
            });

            raw_hist.push(serde_json::json!({
                "role": "tool",
                "tool_call_id": call_id,
                "content": msg.content
            }));
        }
    }
}

fn normalize_outbound_messages(raw_hist: &[serde_json::Value]) -> Vec<serde_json::Value> {
    let mut outbound = Vec::with_capacity(raw_hist.len() + 1);
    let mut seen_non_system = false;

    for msg in raw_hist {
        let role = msg.get("role").and_then(|r| r.as_str()).unwrap_or("");
        if role == "system" && seen_non_system {
            let mut promoted = msg.clone();
            if let Some(obj) = promoted.as_object_mut() {
                obj.insert("role".to_string(), serde_json::json!("user"));
            }
            outbound.push(promoted);
        } else {
            if role != "system" {
                seen_non_system = true;
            }
            outbound.push(msg.clone());
        }
    }

    if let Some(last) = outbound.last()
        && last.get("role").and_then(|r| r.as_str()) == Some("assistant")
        && last.get("tool_calls").is_none()
    {
        outbound.push(serde_json::json!({
            "role": "user",
            "content": "Continue."
        }));
    }

    outbound
}

pub(super) fn serialize_chat_messages(
    messages: &[ollama_rs::generation::chat::ChatMessage],
    raw_history: &Arc<Mutex<Vec<serde_json::Value>>>,
    is_gemini: bool,
) -> Vec<serde_json::Value> {
    let mut raw_hist = raw_history.lock();
    let best_msg_idx = align_raw_history(&mut raw_hist, messages);
    sync_matched_history(&mut raw_hist, messages, best_msg_idx, is_gemini);
    let (mut call_counter, mut unmatched_calls) = collect_unmatched_calls(&raw_hist);

    for msg in messages.iter().skip(best_msg_idx) {
        append_serialized_message(
            &mut raw_hist,
            msg,
            &mut call_counter,
            &mut unmatched_calls,
            is_gemini,
        );
    }

    normalize_outbound_messages(&raw_hist)
}

pub(super) fn parse_tool_name_from_system_msg(content: &str) -> Option<String> {
    if content.starts_with("=== SYSTEM OBSERVATION ===\nTool: ")
        || content.starts_with("=== SYSTEM ERROR ===\nTool: ")
    {
        let lines: Vec<&str> = content.lines().collect();
        if let Some(tool_line) = lines.get(1)
            && let Some(stripped) = tool_line.strip_prefix("Tool: ")
        {
            return Some(stripped.trim().to_string());
        }
    }
    None
}
