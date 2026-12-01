// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use super::types::*;
use miette::Result;
use ollama_rs::generation::tools::ToolCall;
use serde_json::Value;
use tokio::task::JoinHandle;

fn filter_repetitive_calls(
    agent: &Agent,
    tool_calls: Vec<ToolCall>,
    results: &mut Vec<(String, String, String, bool)>,
) -> Vec<ToolCall> {
    let mut filtered_calls = Vec::new();
    let mut stack = agent.tool_repetition_stack.lock();

    for call in tool_calls {
        let repaired_name = agent.repair_tool_name(&call.function.name);
        let call_key = format!("{}:{}", repaired_name, call.function.arguments);

        if let Some((_, _, last_res)) = stack.first().filter(|(k, _, _)| k == &call_key) {
            let informative_error = if let Some(res) = last_res {
                format!(
                    "⚠️ [REPETITION ALERT]: You have already performed this exact action with these arguments. DO NOT REPEAT.\n\nSYSTEM RECALL: Here is the result of your PREVIOUS execution (provided so you don't have to call it again):\n---\n{}\n---",
                    res
                )
            } else {
                "⚠️ [REPETITION ALERT]: You have already performed this exact action with these arguments. DO NOT REPEAT. If you are finished, acknowledge and stop.".to_string()
            };

            try_send_event(
                &agent.event_tx,
                crate::tui::AgentEvent::SentinelUpdate {
                    active: vec!["Loop Breaker".to_string()],
                    log: format!("Blocked duplicate {}", call.function.name),
                },
            );
            try_send_event(
                &agent.event_tx,
                crate::tui::AgentEvent::ToolStart {
                    name: call.function.name.clone(),
                    args: Some(call.function.arguments.to_string()),
                },
            );
            try_send_event(
                &agent.event_tx,
                crate::tui::AgentEvent::ToolError {
                    name: repaired_name,
                    error: informative_error.clone(),
                    args: Some(call.function.arguments.to_string()),
                },
            );

            results.push((
                call.function.name.clone(),
                call.function.arguments.to_string(),
                informative_error,
                false,
            ));
            continue;
        }

        stack.insert(0, (call_key, repaired_name, None));
        if stack.len() > 10 {
            stack.pop();
        }
        filtered_calls.push(call);
    }

    filtered_calls
}

async fn flush_tool_batch(
    agent: &Agent,
    current_batch: Vec<JoinHandle<(String, String, String, bool)>>,
    current_batch_calls: &[ToolCall],
    results: &mut Vec<(String, String, String, bool)>,
) {
    if current_batch_calls.is_empty() {
        return;
    }

    let approved = agent.handle_batch_approval(current_batch_calls).await;
    if approved {
        let batch_results = futures::future::join_all(current_batch).await;
        for (i, res) in batch_results.into_iter().enumerate() {
            match res {
                Ok(tool_res) => results.push(tool_res),
                Err(e) => {
                    let Some(call) = current_batch_calls.get(i) else {
                        continue;
                    };
                    let err_msg = if e.is_panic() {
                        format!(
                            "Skelegent Error: Tool '{}' panicked during execution (likely missing or invalid required arguments). Please check the tool schema.",
                            call.function.name
                        )
                    } else {
                        format!("Skelegent Error: Tool execution failed: {}", e)
                    };
                    results.push((
                        call.function.name.clone(),
                        call.function.arguments.to_string(),
                        err_msg,
                        false,
                    ));
                }
            }
        }
    } else {
        for call in current_batch_calls {
            results.push((
                call.function.name.clone(),
                call.function.arguments.to_string(),
                "Error: Batch execution was rejected by the user.".to_string(),
                false,
            ));
        }
    }
}

fn spawn_checkpointed_tool_task(
    agent: &Agent,
    tool_call: ToolCall,
) -> JoinHandle<(String, String, String, bool)> {
    let self_clone = agent.clone();
    tokio::spawn(async move {
        let is_mod = self_clone
            .tools
            .get(&tool_call.function.name)
            .map(|t| t.is_modifying())
            .unwrap_or(false);
        if is_mod {
            let mut cp = self_clone.checkpoint_mgr.lock();
            cp.begin_checkpoint(&format!("Tool: {}", tool_call.function.name));

            for param in &["path", "file_path", "old_path", "new_path"] {
                if let Some(path_str) = tool_call
                    .function
                    .arguments
                    .get(*param)
                    .and_then(|v| v.as_str())
                {
                    let expanded = shellexpand::tilde(path_str).to_string();
                    cp.snapshot_file(std::path::Path::new(&expanded));
                }
            }
        }

        let start_tool = std::time::Instant::now();
        let (res_name, res_out, res_succ) = self_clone
            .process_single_tool_call(tool_call.clone(), true)
            .await;
        self_clone.tool_time_ms.fetch_add(
            start_tool.elapsed().as_millis() as u64,
            std::sync::atomic::Ordering::Relaxed,
        );

        if is_mod {
            if res_succ {
                let _ = self_clone.checkpoint_mgr.lock().commit_checkpoint();
            } else {
                let rollback_res = self_clone.checkpoint_mgr.lock().rollback_pending();
                match rollback_res {
                    Ok(summary) => {
                        send_event_async(
                            &self_clone.event_tx,
                            crate::tui::AgentEvent::SystemUpdate(format!(
                                "⚠️ Tool failed. Rolled back modifications:\n{}",
                                summary
                            )),
                        )
                        .await;
                    }
                    Err(_) => {
                        self_clone.checkpoint_mgr.lock().discard_pending();
                    }
                }
            }
        }
        (
            res_name,
            tool_call.function.arguments.to_string(),
            res_out,
            res_succ,
        )
    })
}

async fn format_batch_approval_prompt(agent: &Agent, calls: &[ToolCall]) -> Option<String> {
    let mut modifying_previews = Vec::new();
    let mut tool_names = Vec::new();

    for call in calls {
        let tool_name = agent.repair_tool_name(&call.function.name);
        if let Some(tool) = agent.tools.get(&tool_name).map(|r| r.value().clone())
            && tool.is_modifying()
        {
            let args = &call.function.arguments;
            let preview = tool.get_approval_preview(args).await;

            let mut prompt_chunk = String::new();
            if let Some(p) = preview {
                prompt_chunk.push_str(&p);
            } else {
                let target_path = args
                    .get("path")
                    .or(args.get("file_path"))
                    .and_then(|v| v.as_str())
                    .map(|s| shellexpand::tilde(s).to_string());

                let new_content = args
                    .get("content")
                    .or(args.get("new_content"))
                    .and_then(|v| v.as_str());

                if let (Some(path), Some(content)) = (&target_path, new_content) {
                    let path_buf = std::path::PathBuf::from(path);
                    let diff_preview =
                        crate::checkpoint::generate_batch_diff(&[(path_buf, content.to_string())]);
                    prompt_chunk.push_str(&diff_preview);
                } else {
                    let args_preview: String = serde_json::to_string(args)
                        .unwrap_or_default()
                        .chars()
                        .take(200)
                        .collect();
                    prompt_chunk.push_str(&format!("Arguments: {}\n", args_preview));
                }
            }
            modifying_previews.push(prompt_chunk);
            tool_names.push(tool_name.to_uppercase());
        }
    }

    if modifying_previews.is_empty() {
        return None;
    }

    let mut final_prompt = String::new();
    for chunk in modifying_previews {
        final_prompt.push_str(&chunk);
        final_prompt.push_str("\n---\n");
    }

    let cp_count = agent.checkpoint_mgr.lock().checkpoint_count();
    let batch_label = if tool_names.len() > 1 {
        format!(
            "BATCH ({} actions: {})",
            tool_names.len(),
            tool_names.join(", ")
        )
    } else {
        tool_names.first().cloned().unwrap_or_default()
    };

    final_prompt.push_str(&format!(
        "APPROVE {}? [ENTER/ESC]  (⏪ {} checkpoints available)",
        batch_label, cp_count
    ));
    Some(final_prompt)
}

impl Agent {
    pub async fn execute_tool_by_name(&self, name: &str, arguments: &Value) -> Result<String> {
        let tool_call = ToolCall {
            function: ollama_rs::generation::tools::ToolCallFunction {
                name: name.to_string(),
                arguments: arguments.clone(),
            },
        };

        let (_, res, success) = self.process_single_tool_call(tool_call, true).await;
        if success {
            Ok(res)
        } else {
            Err(miette::miette!(res))
        }
    }

    pub async fn executor_dispatch(
        &self,
        tool_calls: Vec<ToolCall>,
    ) -> Result<Vec<(String, String, String, bool)>> {
        let mut results = Vec::new();
        let filtered_calls = filter_repetitive_calls(self, tool_calls, &mut results);

        let mut current_batch: Vec<JoinHandle<(String, String, String, bool)>> = Vec::new();
        let mut current_batch_calls = Vec::new();
        let mut resource_locks = std::collections::HashSet::new();

        for tool_call in filtered_calls {
            let is_modifying = self
                .tools
                .get(&tool_call.function.name)
                .map(|t| t.is_modifying())
                .unwrap_or(false);

            let resource = tool_call
                .function
                .arguments
                .get("path")
                .or(tool_call.function.arguments.get("file_path"))
                .and_then(|v| v.as_str())
                .map(|s| shellexpand::tilde(s).to_string());

            let should_flush = match &resource {
                Some(res) => !resource_locks.insert(res.clone()),
                None => is_modifying,
            };

            if should_flush && !current_batch_calls.is_empty() {
                flush_tool_batch(self, current_batch, &current_batch_calls, &mut results).await;
                current_batch = Vec::new();
                current_batch_calls = Vec::new();
                resource_locks.clear();
                if let Some(res) = resource {
                    resource_locks.insert(res);
                }
            }

            current_batch_calls.push(tool_call.clone());
            current_batch.push(spawn_checkpointed_tool_task(self, tool_call));
        }

        flush_tool_batch(self, current_batch, &current_batch_calls, &mut results).await;
        Ok(results)
    }

    pub(super) async fn handle_batch_approval(&self, calls: &[ToolCall]) -> bool {
        if !self.safe_mode.load(std::sync::atomic::Ordering::SeqCst) {
            return true;
        }
        let Some(final_prompt) = format_batch_approval_prompt(self, calls).await else {
            return true;
        };

        send_event_async(
            &self.event_tx,
            crate::tui::AgentEvent::RequestInput("BATCH_APPROVAL".to_string(), final_prompt),
        )
        .await;

        let mut rx_lock = self.tool_rx.lock().await;
        if let Some(rx) = rx_lock.as_mut() {
            match tokio::time::timeout(tokio::time::Duration::from_secs(300), rx.recv()).await {
                Ok(Some(crate::tui::ToolResponse::Text(ans))) => {
                    let lower = ans.trim().to_lowercase();
                    lower == "y" || lower == "yes" || lower.is_empty()
                }
                _ => false,
            }
        } else {
            false
        }
    }
}
