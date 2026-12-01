use std::collections::HashMap;
use std::sync::Arc;

#[cfg(target_os = "macos")]
use colored::Colorize;
use ollama_rs::generation::chat::{ChatMessage, MessageRole};
use ollama_rs::generation::tools::{ToolCall, ToolCallFunction};
#[cfg(target_os = "macos")]
use sysinfo::System;
use tool_parser::ToolParser;

use super::types::ToolCallPayload;
use crate::tui::AgentEvent;

pub(super) type EventTxLock =
    Arc<parking_lot::Mutex<Option<tokio::sync::mpsc::Sender<AgentEvent>>>>;

pub(super) const REASONING_CAP: usize = 20480;

static SPAWNED_PROCESSES: std::sync::OnceLock<std::sync::Mutex<Vec<tokio::process::Child>>> =
    std::sync::OnceLock::new();

pub(super) fn send_event(event_tx: &EventTxLock, event: AgentEvent) {
    if let Some(tx) = event_tx.lock().clone() {
        let _ = tx.try_send(event);
    }
}

pub(super) async fn send_event_async(event_tx: &EventTxLock, event: AgentEvent) {
    let tx_opt = event_tx.lock().clone();
    if let Some(tx) = tx_opt {
        let _ = tx.send(event).await;
    }
}

pub(super) fn emit_tps_pulse(
    token_count: usize,
    start_time: std::time::Instant,
    event_tx: &EventTxLock,
) {
    let elapsed = start_time.elapsed().as_secs_f64();
    if elapsed > 0.1 {
        let tps = (token_count as f64 / elapsed) as u64;
        send_event(
            event_tx,
            AgentEvent::TelemetryMetrics {
                cpu: None,
                gpu: None,
                ram: None,
                tps: Some(tps),
            },
        );
    }
}

pub(super) fn is_reasoning_model_name(model: &str) -> bool {
    let lower = model.to_lowercase();
    [
        "r1",
        "deepseek",
        "deep-seek",
        "qwq",
        "centurion",
        "battle",
        "reasoning",
    ]
    .iter()
    .any(|kw| lower.contains(kw))
}

pub(super) async fn emit_backend_status(
    tx_opt: &Option<tokio::sync::mpsc::Sender<AgentEvent>>,
    event_msg: String,
    cli_msg: Option<String>,
) {
    if let Some(tx) = tx_opt {
        let _ = tx.send(AgentEvent::SubagentStatus(Some(event_msg))).await;
    } else {
        use std::io::Write;
        let line = cli_msg.unwrap_or(event_msg);
        let _ = writeln!(std::io::stdout(), "{}", line);
    }
}

pub(super) async fn spawn_remote_ollama_tunnel(
    remote: &crate::OllamaRemoteConfig,
    prefix: &str,
    tx_opt: &Option<tokio::sync::mpsc::Sender<AgentEvent>>,
) {
    let status_msg = if prefix.is_empty() {
        format!("🔒 Establishing SSH Tunnel to {}...", remote.host)
    } else {
        format!(
            "🔒 {} Establishing SSH Tunnel to {}...",
            prefix, remote.host
        )
    };
    emit_backend_status(tx_opt, status_msg, None).await;

    let mut cmd = tokio::process::Command::new("ssh");
    cmd.stdin(std::process::Stdio::null())
        .stdout(std::process::Stdio::null())
        .stderr(std::process::Stdio::null())
        .args([
            "-o",
            "ExitOnForwardFailure=yes",
            "-o",
            "ConnectTimeout=5",
            "-p",
            &remote.port.to_string(),
            "-N",
            "-L",
            "11435:localhost:11434",
            &format!("{}@{}", remote.user, remote.host),
        ])
        .kill_on_drop(true);

    match cmd.spawn() {
        Ok(mut child) => {
            tokio::time::sleep(tokio::time::Duration::from_millis(1500)).await;
            if let Ok(Some(status)) = child.try_wait() {
                emit_backend_status(
                    tx_opt,
                    format!("⚠️ SSH Tunnel exited early with status: {}", status),
                    None,
                )
                .await;
            }
            register_spawned_process(child);
        }
        Err(e) => {
            emit_backend_status(
                tx_opt,
                format!("❌ Failed to spawn SSH tunnel: {}", e),
                None,
            )
            .await;
            tokio::time::sleep(tokio::time::Duration::from_millis(1500)).await;
        }
    }
}

#[cfg(target_os = "macos")]
pub(super) async fn resolve_pa_budget_mb(
    pa_memory_mb: Option<usize>,
    tx_opt: &Option<tokio::sync::mpsc::Sender<AgentEvent>>,
) -> usize {
    let limit_mb = if let Some(custom_limit) = pa_memory_mb {
        custom_limit
    } else {
        let mut sys = System::new_all();
        sys.refresh_memory();
        let total_mb = sys.total_memory() / 1024 / 1024;
        (total_mb as f32 * 0.90) as usize
    };

    emit_backend_status(
        tx_opt,
        format!(
            "⚡ PagedAttention Budget: {} MB (KV Cache Quantization: F8)",
            limit_mb
        ),
        Some(format!(
            "{} PagedAttention Budget: {} MB (KV Cache Quantization: F8)",
            "⚡".yellow(),
            limit_mb
        )),
    )
    .await;

    limit_mb
}

pub(super) fn push_capped_reasoning(reasoning_content: &mut String, chunk: &str) {
    if reasoning_content.len() < REASONING_CAP {
        let space_left = REASONING_CAP - reasoning_content.len();
        let cap = chunk.floor_char_boundary(space_left.min(chunk.len()));
        reasoning_content.push_str(chunk.get(..cap).unwrap_or(""));
    }
}

pub(super) fn append_native_tool_call(
    call: ToolCall,
    full_content: &mut String,
    event_tx: &EventTxLock,
    on_tool_call: &Option<tokio::sync::mpsc::UnboundedSender<ToolCall>>,
    native_tool_calls: &mut Vec<ToolCall>,
) {
    if let Some(tx) = on_tool_call {
        let _ = tx.send(call.clone());
    }

    let json_val = serde_json::json!({
        "tool": call.function.name,
        "arguments": call.function.arguments
    });
    if let Ok(json_str) = serde_json::to_string(&json_val) {
        if !full_content.ends_with('\n') && !full_content.is_empty() {
            full_content.push('\n');
        }
        full_content.push_str(&json_str);
        send_event(event_tx, AgentEvent::StreamToken(format!("\n{}", json_str)));
    }
    native_tool_calls.push(call);
}

pub(super) fn check_thinking_repetition(
    thinking: &str,
    last_thinking_segments: &mut Vec<String>,
) -> bool {
    let thinking_normalized = thinking.trim().to_lowercase();
    if thinking_normalized.len() < 50 {
        return false;
    }
    let segment: String = thinking_normalized.chars().take(50).collect();
    last_thinking_segments.push(segment.clone());
    if last_thinking_segments.len() > 12 {
        last_thinking_segments.remove(0);
    }
    last_thinking_segments
        .iter()
        .filter(|s| *s == &segment)
        .count()
        >= 6
}

pub(super) fn check_content_repetition(
    trimmed: &str,
    last_segments: &mut Vec<String>,
    full_content: &str,
) -> Option<&'static str> {
    if trimmed.len() > 3 {
        last_segments.push(trimmed.to_string());
        if last_segments.len() > 15 {
            last_segments.remove(0);
        }
        if last_segments.iter().filter(|&s| s == trimmed).count() >= 8 {
            return Some(
                "\n\n⚠️ [REPETITION SENTINEL]: Breaking loop to prevent hallucination plateau.",
            );
        }
    }

    let mut line_counts = HashMap::new();
    for line in full_content.lines() {
        let line_trimmed = line.trim();
        if line_trimmed.len() >= 15 {
            let count = line_counts.entry(line_trimmed).or_insert(0usize);
            *count += 1;
            if *count >= 6 {
                return Some(
                    "\n\n⚠️ [REPETITION SENTINEL - BLOCK LOOP]: Breaking loop. Destructive block repetition detected in stream.",
                );
            }
        }
    }
    None
}

fn format_normalized_message(idx: usize, msg: &ChatMessage, use_native_tools: bool) -> ChatMessage {
    let role = match &msg.role {
        MessageRole::System => {
            if idx == 0 {
                MessageRole::System
            } else if use_native_tools
                && (msg
                    .content
                    .starts_with("=== SYSTEM OBSERVATION ===\nTool: ")
                    || msg.content.starts_with("=== SYSTEM ERROR ===\nTool: "))
            {
                MessageRole::Tool
            } else {
                MessageRole::User
            }
        }
        MessageRole::Tool => {
            if use_native_tools {
                MessageRole::Tool
            } else {
                MessageRole::User
            }
        }
        other => other.clone(),
    };

    let mut content = msg.content.clone();
    if role == MessageRole::Assistant
        && let Some(thinking) = &msg.thinking
        && !thinking.is_empty()
        && !content.contains("<think>")
    {
        content = format!("<think>\n{}\n</think>\n{}", thinking, content);
    }

    if role == MessageRole::Assistant && !msg.tool_calls.is_empty() {
        for call in &msg.tool_calls {
            let json_val = serde_json::json!({
                "tool": call.function.name,
                "arguments": call.function.arguments
            });
            if let Ok(json_str) = serde_json::to_string(&json_val) {
                let name_present = content.contains(&call.function.name)
                    || msg
                        .thinking
                        .as_ref()
                        .is_some_and(|t| t.contains(&call.function.name));

                let already_formatted = content.contains(&json_str)
                    || msg.thinking.as_ref().is_some_and(|t| t.contains(&json_str))
                    || (name_present
                        && (content.contains("arguments")
                            || msg
                                .thinking
                                .as_ref()
                                .is_some_and(|t| t.contains("arguments"))));

                if !already_formatted {
                    if !content.ends_with('\n') && !content.is_empty() {
                        content.push('\n');
                    }
                    content.push_str(&json_str);
                }
            }
        }
    }

    ChatMessage {
        role,
        content,
        images: msg.images.clone(),
        tool_calls: msg.tool_calls.clone(),
        thinking: msg.thinking.clone(),
    }
}

pub(super) fn normalize_history(
    history: &[ChatMessage],
    use_native_tools: bool,
) -> Vec<ChatMessage> {
    if history.is_empty() {
        return Vec::new();
    }

    let normalized: Vec<ChatMessage> = history
        .iter()
        .enumerate()
        .map(|(idx, msg)| format_normalized_message(idx, msg, use_native_tools))
        .collect();

    let mut merged: Vec<ChatMessage> = Vec::with_capacity(normalized.len());
    for msg in normalized {
        if let Some(last) = merged.last_mut()
            && last.role == msg.role
        {
            if !last.content.is_empty() && !msg.content.is_empty() {
                last.content.push_str("\n\n");
            }
            last.content.push_str(&msg.content);

            for tc in msg.tool_calls {
                if !last.tool_calls.iter().any(|existing| {
                    existing.function.name == tc.function.name
                        && existing.function.arguments == tc.function.arguments
                }) {
                    last.tool_calls.push(tc);
                }
            }

            if let Some(think) = msg.thinking {
                if let Some(ref mut last_think) = last.thinking {
                    last_think.push('\n');
                    last_think.push_str(&think);
                } else {
                    last.thinking = Some(think);
                }
            }
            continue;
        }
        merged.push(msg);
    }

    merged
}

fn find_matching_brace(chars: &[char], start_idx: usize) -> Option<usize> {
    let mut brace_count = 0;
    let mut in_string = false;
    let mut escape = false;
    for (j, &c) in chars.iter().enumerate().skip(start_idx) {
        if escape {
            escape = false;
            continue;
        }
        match c {
            '\\' => escape = true,
            '"' => in_string = !in_string,
            '{' if !in_string => brace_count += 1,
            '}' if !in_string => {
                brace_count -= 1;
                if brace_count == 0 {
                    return Some(j);
                }
            }
            _ => {}
        }
    }
    None
}

fn extract_brace_json_calls(
    combined_content: &str,
    allow_comment_name: bool,
    out: &mut Vec<ToolCall>,
) {
    let chars: Vec<char> = combined_content.chars().collect();
    let mut i = 0;
    while i < chars.len() {
        if chars.get(i).copied() == Some('{')
            && let Some(end_idx) = find_matching_brace(&chars, i)
        {
            let json_str: String = chars.get(i..=end_idx).unwrap_or(&[]).iter().collect();
            let escaped = crate::overwatch::escape_json_control_chars(&json_str);
            let repaired = crate::overwatch::repair_json_str(&escaped);
            if let Ok(val) = serde_json::from_str::<serde_json::Value>(&repaired)
                && let Some(obj) = val.as_object()
            {
                let mut name_opt = obj
                    .get("tool")
                    .or_else(|| obj.get("name"))
                    .or_else(|| obj.get("function"))
                    .or_else(|| obj.get("function_name"))
                    .or_else(|| obj.get("action"))
                    .and_then(|v| v.as_str())
                    .map(|s| s.to_string());
                let mut args_opt = obj
                    .get("arguments")
                    .or_else(|| obj.get("params"))
                    .or_else(|| obj.get("args"))
                    .or_else(|| obj.get("parameters"))
                    .cloned();

                if name_opt.is_none() && allow_comment_name {
                    let prefix: String = chars.get(..i).unwrap_or(&[]).iter().collect();
                    if let Some((_, comment_line)) = prefix.rsplit_once("// Tool:") {
                        let candidate = comment_line
                            .split_once('\n')
                            .map_or(comment_line, |(line, _)| line)
                            .trim();
                        if !candidate.is_empty() {
                            name_opt = Some(candidate.to_string());
                            args_opt = Some(val.clone());
                        }
                    }
                }

                if let Some(name) = name_opt {
                    out.push(ToolCall {
                        function: ToolCallFunction {
                            name: demangle_tool_name(&name),
                            arguments: args_opt.unwrap_or(serde_json::json!({})),
                        },
                    });
                }
            }
            i = end_idx;
        }
        i += 1;
    }
}

pub(super) async fn extract_tool_calls_from_text(
    combined_content: &str,
    allow_comment_name: bool,
    out: &mut Vec<ToolCall>,
) {
    if let Ok(payloads) = llm_extract::extract_all::<ToolCallPayload>(combined_content)
        && !payloads.is_empty()
    {
        for payload in payloads {
            out.push(ToolCall {
                function: ToolCallFunction {
                    name: demangle_tool_name(&payload.name),
                    arguments: payload.arguments,
                },
            });
        }
        return;
    }

    let parser = tool_parser::DeepSeekParser::new();
    if let Ok((_text, calls)) = parser.parse_complete(combined_content).await
        && !calls.is_empty()
    {
        for call in calls {
            let escaped_args =
                crate::overwatch::escape_json_control_chars(&call.function.arguments);
            out.push(ToolCall {
                function: ToolCallFunction {
                    name: demangle_tool_name(&call.function.name),
                    arguments: serde_json::from_str(&escaped_args).unwrap_or(serde_json::json!({})),
                },
            });
        }
        return;
    }

    extract_brace_json_calls(combined_content, allow_comment_name, out);
}

/// Parses a potentially indexed tool name (`__idx_<N>__<real_name>`) into `(actual_name, override_idx)`.
pub fn parse_indexed_tool_name(name: &str) -> (String, Option<usize>) {
    if let Some(stripped) = name.strip_prefix("__idx_")
        && let Some((idx_part, real_name)) = stripped.split_once("__")
        && let Ok(num) = idx_part.parse::<usize>()
    {
        return (real_name.to_string(), Some(num));
    }
    (name.to_string(), None)
}

pub(super) fn demangle_tool_name(name: &str) -> String {
    if let Some(stripped) = name.strip_prefix("__idx_")
        && let Some((_, actual)) = stripped.split_once("__")
    {
        return actual.to_string();
    }
    name.to_string()
}

pub fn register_spawned_process(child: tokio::process::Child) {
    SPAWNED_PROCESSES
        .get_or_init(|| std::sync::Mutex::new(Vec::new()))
        .lock()
        .unwrap_or_else(|e| e.into_inner())
        .push(child);
}

pub fn kill_all_spawned_processes() {
    if let Some(mutex) = SPAWNED_PROCESSES.get() {
        let mut list = mutex.lock().unwrap_or_else(|e| e.into_inner());
        for mut child in list.drain(..) {
            let _ = child.start_kill();
        }
    }
}
