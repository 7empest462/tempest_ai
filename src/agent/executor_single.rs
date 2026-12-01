// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use super::types::*;
use ollama_rs::generation::chat::MessageRole;
use ollama_rs::generation::tools::ToolCall;
use serde_json::Value;
use std::sync::Arc;

fn record_tool_outcome(agent: &Agent, tool_name: &str, success: bool) {
    if success {
        metrics::counter!("tool.success", "tool" => tool_name.to_string()).increment(1);
        agent
            .tool_stats
            .entry(tool_name.to_string())
            .and_modify(|(s, _)| *s += 1)
            .or_insert((1, 0));
    } else {
        metrics::counter!("tool.failure", "tool" => tool_name.to_string()).increment(1);
        agent
            .tool_stats
            .entry(tool_name.to_string())
            .and_modify(|(_, f)| *f += 1)
            .or_insert((0, 1));
    }
}

fn map_tool_to_effect(name: &str, args: &Value) -> Option<crate::effects::TempestEffect> {
    match name {
        "skg_read_file" | "read_file" => {
            let path = args.get("path").and_then(|v| v.as_str()).unwrap_or("");
            (!path.is_empty()).then(|| crate::effects::TempestEffect::ReadFile {
                path: path.to_string(),
            })
        }
        "skg_write_file" | "write_file" => {
            let path = args.get("path").and_then(|v| v.as_str()).unwrap_or("");
            let content = args
                .get("content")
                .and_then(|v| v.as_str())
                .unwrap_or("")
                .to_string();
            let force = args
                .get("force_overwrite")
                .and_then(|v| v.as_bool())
                .unwrap_or(false);
            (!path.is_empty()).then(|| crate::effects::TempestEffect::WriteFile {
                path: path.to_string(),
                content,
                force_overwrite: force,
            })
        }
        "run_command" => {
            let command = args.get("command").and_then(|v| v.as_str()).unwrap_or("");
            let cwd = args
                .get("cwd")
                .and_then(|v| v.as_str())
                .unwrap_or(".")
                .to_string();
            (!command.is_empty()).then(|| crate::effects::TempestEffect::RunCommand {
                command: command.to_string(),
                cwd,
            })
        }
        _ => None,
    }
}

async fn try_execute_algebraic_effect(
    agent: &Agent,
    tool_name: &str,
    args: &Value,
) -> Option<(String, String, bool)> {
    let effect = map_tool_to_effect(tool_name, args)?;

    let last_user_msg = {
        let history = agent.history.lock();
        let user_msgs: Vec<String> = history
            .iter()
            .filter(|m| m.role == MessageRole::User)
            .map(|m| m.content.clone())
            .collect();
        if user_msgs.is_empty() {
            None
        } else {
            let start = user_msgs.len().saturating_sub(5);
            Some(user_msgs.get(start..).unwrap_or(&[]).join("\n"))
        }
    };

    if let crate::overwatch::OverwatchVerdict::Intercept { correction, .. } = agent
        .overwatch
        .validate_effects(std::slice::from_ref(&effect), last_user_msg.as_deref())
    {
        try_send_event(
            &agent.event_tx,
            crate::tui::AgentEvent::SystemUpdate(format!(
                "🛑 [OVERWATCH EFFECT INTERCEPT]: Blocked execution of {}",
                tool_name
            )),
        );
        return Some((tool_name.to_string(), correction, false));
    }

    try_send_event(
        &agent.event_tx,
        crate::tui::AgentEvent::SystemUpdate(format!(
            "🌪️ [ALGEBRAIC EFFECT RUNNER]: Executing {}",
            tool_name
        )),
    );

    let executor = crate::effects::TempestEffectExecutor::new();
    match executor.execute_effect(effect).await {
        Ok(res) => {
            record_tool_outcome(agent, tool_name, true);
            Some((tool_name.to_string(), res, true))
        }
        Err(e) => {
            record_tool_outcome(agent, tool_name, false);
            Some((
                tool_name.to_string(),
                format!("Algebraic Effect Error: {}", e),
                false,
            ))
        }
    }
}

fn repair_fuzzy_tool_args(tool_name: &str, args: &mut Value) {
    if (tool_name == "recall_memory" || tool_name == "memory_search")
        && let Some(obj) = args.as_object_mut()
        && !obj.contains_key("query")
    {
        if let Some(keyword) = obj.remove("keyword") {
            obj.insert("query".to_string(), keyword);
        } else if let Some(keywords) = obj.remove("keywords") {
            obj.insert("query".to_string(), keywords);
        }
    }

    if tool_name == "recall_brain"
        && let Some(obj) = args.as_object_mut()
        && !obj.contains_key("keyword")
    {
        if let Some(query) = obj.remove("query") {
            obj.insert("keyword".to_string(), query);
        } else if let Some(keywords) = obj.remove("keywords") {
            obj.insert("keyword".to_string(), keywords);
        }
    }

    if tool_name == "get_stock_price"
        && let Some(obj) = args.as_object_mut()
        && obj.contains_key("symbol")
        && !obj.contains_key("ticker")
        && let Some(sym) = obj.remove("symbol")
    {
        obj.insert("ticker".to_string(), sym);
    }

    if tool_name == "run_command"
        && let Some(obj) = args.as_object_mut()
        && obj.contains_key("command")
        && obj.contains_key("options")
    {
        let cmd = obj.get("command").and_then(|v| v.as_str()).unwrap_or("");
        let opts = obj.get("options").and_then(|v| v.as_str()).unwrap_or("");
        if !opts.is_empty() {
            obj.insert(
                "command".to_string(),
                serde_json::json!(format!("{} {}", cmd, opts)),
            );
            obj.remove("options");
        }
    }
}

async fn try_execute_skg_tool(
    agent: &Agent,
    tool_call: &ToolCall,
    tool_name: &str,
    args: &Value,
    skip_approval: bool,
) -> Option<(String, String, bool)> {
    let use_skg_registry = agent.tool_engine == "skg" || !agent.tools.contains_key(tool_name);
    if !use_skg_registry {
        return None;
    }
    let skg_tool = agent.tool_registry_skg.get(tool_name)?;

    if skg_tool.requires_approval()
        && !skip_approval
        && !agent
            .handle_batch_approval(std::slice::from_ref(tool_call))
            .await
    {
        return Some((
            tool_name.to_string(),
            format!("Error: Tool '{}' was rejected by the user.", tool_name),
            false,
        ));
    }

    try_send_event(
        &agent.event_tx,
        crate::tui::AgentEvent::SystemUpdate(format!(
            "🌪️ [SKELEGENT]: Executing native tool: {}",
            tool_name
        )),
    );

    let start = std::time::Instant::now();
    metrics::gauge!("tool.semaphore_available_permits")
        .set(agent.concurrency_semaphore.available_permits() as f64);

    let _permit = agent.concurrency_semaphore.acquire().await.ok();
    let context = agent.get_tool_context().await;
    let skg_ctx = skg_tool::ToolCallContext::with_deps(
        layer0::id::OperatorId::new("tempest-agent"),
        Arc::new(Arc::new(context)),
    );

    let call_res = skg_tool.call(args.clone(), &skg_ctx).await;
    let duration = start.elapsed();
    metrics::histogram!("tool.execution_ms", "tool" => tool_name.to_string())
        .record(duration.as_millis() as f64);

    match call_res {
        Ok(res) => {
            let res_str = match res {
                Value::String(s) => s,
                _ => res.to_string(),
            };
            record_tool_outcome(agent, tool_name, true);
            Some((tool_name.to_string(), res_str, true))
        }
        Err(e) => {
            record_tool_outcome(agent, tool_name, false);
            Some((
                tool_name.to_string(),
                format!("Skelegent Error: {}", e),
                false,
            ))
        }
    }
}

async fn handle_legacy_tool_error(
    agent: &Agent,
    tool_name: &str,
    attempt: usize,
    max_attempts: usize,
    err_msg: &str,
) -> (Option<(String, String, bool)>, bool) {
    let classification = crate::error_classifier::classify_error(tool_name, err_msg);
    if classification.class != crate::error_classifier::ErrorClass::Retryable
        || attempt == max_attempts
    {
        record_tool_outcome(agent, tool_name, false);
    }

    if classification.class == crate::error_classifier::ErrorClass::Retryable
        && attempt < max_attempts
    {
        let wait_duration = {
            use rand::RngExt;
            let base_wait = 2u64.pow(attempt as u32 - 1);
            let jitter_ms = rand::rng().random_range(0..1000);
            tokio::time::Duration::from_millis(base_wait * 1000 + jitter_ms)
        };

        send_event_async(
            &agent.event_tx,
            crate::tui::AgentEvent::SystemUpdate(format!(
                "🔄 [{}/{}] Retrying {} in {:.1}s: {}",
                attempt,
                max_attempts,
                tool_name,
                wait_duration.as_secs_f32(),
                err_msg
            )),
        )
        .await;
        tokio::time::sleep(wait_duration).await;
        return (
            Some((
                tool_name.to_string(),
                format!("Error (Failed after {} attempts): {}", attempt, err_msg),
                false,
            )),
            true,
        );
    }

    let tip = if let Some(t) = &classification.tip {
        format!("\n\nSYSTEM TIP: {}", t)
    } else if classification.class == crate::error_classifier::ErrorClass::Recoverable {
        "\n\nSYSTEM TIP: This failure might be recoverable by changing your strategy or asking the user for clarification.".to_string()
    } else {
        String::new()
    };
    (
        Some((
            tool_name.to_string(),
            format!("Error: {}{}", err_msg, tip),
            false,
        )),
        false,
    )
}

async fn execute_legacy_tool_with_retry(
    agent: &Agent,
    tool: Arc<dyn crate::tools::AgentTool>,
    tool_call: &ToolCall,
    tool_name: &str,
    args: &Value,
    skip_approval: bool,
) -> (String, String, bool) {
    if tool.is_modifying()
        && !skip_approval
        && !agent
            .handle_batch_approval(std::slice::from_ref(tool_call))
            .await
    {
        return (
            tool_name.to_string(),
            format!("Error: Tool '{}' was rejected by the user.", tool_name),
            false,
        );
    }

    if tool.is_modifying() && !agent.safe_mode.load(std::sync::atomic::Ordering::SeqCst) {
        let preview = tool.get_approval_preview(args).await;
        let ev = match preview {
            Some(p) => crate::tui::AgentEvent::CommandOutput(format!(
                "🚀 [AUTO-MODIFY]: {}\n{}",
                tool_name, p
            )),
            None => crate::tui::AgentEvent::SystemUpdate(format!(
                "🚀 [AUTO-MODIFY]: Executing {}",
                tool_name
            )),
        };
        send_event_async(&agent.event_tx, ev).await;
    }

    let mut last_result = (
        tool_name.to_string(),
        "Error: Tool execution failed and could not be retried.".to_string(),
        false,
    );
    let max_attempts = 5;

    for attempt in 1..=max_attempts {
        let start = std::time::Instant::now();
        metrics::gauge!("tool.semaphore_available_permits")
            .set(agent.concurrency_semaphore.available_permits() as f64);

        let _permit = agent.concurrency_semaphore.acquire().await.ok();
        let context = agent.get_tool_context().await;

        match tool.execute(args, context).await {
            Ok(res) => {
                let duration = start.elapsed();
                metrics::histogram!("tool.execution_ms", "tool" => tool_name.to_string())
                    .record(duration.as_millis() as f64);

                let result = (tool_name.to_string(), res, true);
                agent
                    .recent_tool_calls
                    .insert(tool_name.to_string(), result.1.chars().take(100).collect());
                record_tool_outcome(agent, tool_name, true);
                if (agent.recent_tool_calls.len() + agent.tool_stats.len()).is_multiple_of(20) {
                    agent.prune_tracking_maps();
                }
                return result;
            }
            Err(e) => {
                let err_msg = format!("{}", e);
                let (updated, should_retry) =
                    handle_legacy_tool_error(agent, tool_name, attempt, max_attempts, &err_msg)
                        .await;
                if let Some(res) = updated {
                    last_result = res;
                }
                if !should_retry {
                    break;
                }
            }
        }
    }

    let call_key = format!("{}:{}", tool_name, args);
    {
        let mut stack = agent.tool_repetition_stack.lock();
        if let Some(entry) = stack.iter_mut().find(|(k, _, _)| k == &call_key) {
            entry.2 = Some(last_result.1.clone());
        }
    }
    last_result
}

impl Agent {
    pub(super) async fn process_single_tool_call(
        &self,
        tool_call: ToolCall,
        skip_approval: bool,
    ) -> (String, String, bool) {
        try_send_event(
            &self.event_tx,
            crate::tui::AgentEvent::ToolStart {
                name: tool_call.function.name.clone(),
                args: Some(tool_call.function.arguments.to_string()),
            },
        );

        let result = self
            .process_single_tool_call_internal(tool_call.clone(), skip_approval)
            .await;

        let completion_ev = if result.2 {
            crate::tui::AgentEvent::ToolSuccess {
                name: result.0.clone(),
                args: Some(tool_call.function.arguments.to_string()),
                output: Some(result.1.clone()),
            }
        } else {
            crate::tui::AgentEvent::ToolError {
                name: result.0.clone(),
                error: if result.1.is_empty() {
                    "Execution failed".to_string()
                } else {
                    result.1.clone()
                },
                args: Some(tool_call.function.arguments.to_string()),
            }
        };
        try_send_event(&self.event_tx, completion_ev);
        result
    }

    async fn process_single_tool_call_internal(
        &self,
        tool_call: ToolCall,
        skip_approval: bool,
    ) -> (String, String, bool) {
        let tool_name = self.repair_tool_name(&tool_call.function.name);
        let mut args = tool_call.function.arguments.clone();

        if let Some(res) = try_execute_algebraic_effect(self, &tool_name, &args).await {
            return res;
        }

        repair_fuzzy_tool_args(&tool_name, &mut args);

        if let Some(res) =
            try_execute_skg_tool(self, &tool_call, &tool_name, &args, skip_approval).await
        {
            return res;
        }

        if let Some(tool) = self.tools.get(&tool_name).map(|r| r.value().clone()) {
            execute_legacy_tool_with_retry(self, tool, &tool_call, &tool_name, &args, skip_approval)
                .await
        } else {
            (
                tool_name.clone(),
                format!(
                    "SYSTEM ADVISORY: Tool '{}' not found in registry. You likely hallucinated a capability. VALID ALTERNATIVES: 'read_file', 'grep_search', 'run_command', 'ask_user'. Verify the [TOOL SCHEMA] and try again.",
                    tool_name
                ),
                false,
            )
        }
    }
}
