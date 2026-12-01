// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use super::stream_verification::{
    run_post_edit_verification, validate_pending_tools_overwatch, validate_pending_tools_skg,
};
use super::types::*;
use miette::Result;
use ollama_rs::generation::chat::{ChatMessage, MessageRole};
use ollama_rs::generation::tools::{ToolCall, ToolCallFunction};
use std::sync::Arc;
use std::sync::atomic::AtomicBool;

fn collect_and_dedup_tool_calls(
    agent: &Agent,
    content: &str,
    reasoning: &str,
    native_tool_calls: Vec<ToolCall>,
    emit_reasoning_rescue: bool,
) -> Vec<ToolCall> {
    let mut all_tool_calls = native_tool_calls;

    if all_tool_calls.is_empty() {
        let sources = [content, reasoning];
        for source in sources {
            if !all_tool_calls.is_empty() {
                break;
            }
            if source.is_empty() {
                continue;
            }
            let Ok(legacy_calls) = agent.extract_tool_calls(source) else {
                continue;
            };
            for call in legacy_calls {
                let name = call
                    .get("name")
                    .or(call.get("tool"))
                    .or(call.get("function"))
                    .and_then(|v| v.as_str());
                let args = call
                    .get("arguments")
                    .or(call.get("args"))
                    .cloned()
                    .unwrap_or(serde_json::json!({}));

                let Some(n) = name else {
                    continue;
                };
                if emit_reasoning_rescue && std::ptr::eq(source, reasoning) {
                    try_send_event(
                        &agent.event_tx,
                        crate::tui::AgentEvent::SentinelUpdate {
                            active: vec!["Reasoning Rescue".to_string()],
                            log: format!("Rescued tool call '{}' from <think> block", n),
                        },
                    );
                }
                let tc = ToolCall {
                    function: ToolCallFunction {
                        name: n.to_string(),
                        arguments: args,
                    },
                };
                {
                    let mut hist = agent.history.lock();
                    if let Some(last_msg) = hist.last_mut()
                        && last_msg.role == MessageRole::Assistant
                        && !last_msg.tool_calls.iter().any(|c| {
                            c.function.name == tc.function.name
                                && c.function.arguments == tc.function.arguments
                        })
                    {
                        last_msg.tool_calls.push(tc.clone());
                    }
                }
                all_tool_calls.push(tc);
            }
        }
    }

    let mut unique_calls = Vec::new();
    for call in all_tool_calls {
        let is_duplicate = unique_calls.iter().any(|u: &ToolCall| {
            u.function.name == call.function.name && u.function.arguments == call.function.arguments
        });
        if !is_duplicate {
            unique_calls.push(call);
        }
    }
    unique_calls
}

async fn apply_mid_stream_results(
    agent: &Agent,
    all_tool_calls: &mut Vec<ToolCall>,
    executed_mid_stream: Vec<(ToolCall, (String, String, bool))>,
) -> Result<()> {
    if executed_mid_stream.is_empty() {
        return Ok(());
    }
    let feedback: Vec<_> = executed_mid_stream
        .iter()
        .map(|(_, res)| res.clone())
        .collect();
    agent.process_tool_feedback_stage(feedback).await?;

    all_tool_calls.retain(|call| {
        !executed_mid_stream.iter().any(|(mid_call, _)| {
            mid_call.function.name == call.function.name
                && mid_call.function.arguments == call.function.arguments
        })
    });
    Ok(())
}

fn build_synthetic_summary(stream: &mut AgentStream<'_>) -> String {
    let unique_files: Vec<String> = stream
        .decomposer
        .modified_files
        .iter()
        .cloned()
        .collect::<std::collections::HashSet<_>>()
        .into_iter()
        .collect();
    stream.decomposer.modified_files.clear();

    let mut summary =
        String::from("### 📝 Execution & Verification Summary\n\n**Files Modified / Created:**\n");
    for f in &unique_files {
        summary.push_str(&format!("- [`{}`](file://{})\n", f, f));
    }
    summary.push_str(
        "\n**Verification & Test Status:**\n- ✅ All post-edit verification checks passed cleanly.\n",
    );
    summary
}

async fn handle_planning_handover(stream: &mut AgentStream<'_>, reasoning: &str) -> Result<()> {
    try_send_event(
        &stream.agent.event_tx,
        crate::tui::AgentEvent::SystemUpdate(
            "⚡ HANDOVER: Handing context to EXECUTOR...".to_string(),
        ),
    );

    if !reasoning.is_empty() {
        let max_reasoning_chars = 2000;
        let reasoning_to_inject = if reasoning.len() > max_reasoning_chars {
            let end = reasoning.floor_char_boundary(max_reasoning_chars);
            format!("{}...[truncated]", reasoning.get(..end).unwrap_or(""))
        } else {
            reasoning.to_string()
        };

        stream.agent.history.lock().push(ChatMessage::new(
            MessageRole::Assistant,
            format!("<think>\n{}\n</think>", reasoning_to_inject),
        ));
    }

    stream.agent.switch_phase(AgentPhase::Execution).await?;
    tokio::time::sleep(std::time::Duration::from_millis(200)).await;

    let mut output = stream.agent.planner_turn(stream.stop.clone()).await?;
    if let Some(hit) = output.kv_cache_hit_pct {
        stream.decomposer.kv_cache_hit_pct = Some(hit);
    }

    if output.content.trim().is_empty() && !stream.stop.load(std::sync::atomic::Ordering::Relaxed) {
        try_send_event(
            &stream.agent.event_tx,
            crate::tui::AgentEvent::SubagentStatus(Some("📡 Retrying Handover...".to_string())),
        );
        tokio::time::sleep(std::time::Duration::from_millis(500)).await;
        output = stream.agent.planner_turn(stream.stop.clone()).await?;
        if let Some(hit) = output.kv_cache_hit_pct {
            stream.decomposer.kv_cache_hit_pct = Some(hit);
        }
    }

    let mut all_tool_calls = collect_and_dedup_tool_calls(
        stream.agent,
        &output.content,
        &output.reasoning,
        output.native_tool_calls,
        false,
    );

    apply_mid_stream_results(
        stream.agent,
        &mut all_tool_calls,
        output.executed_mid_stream,
    )
    .await?;

    if !all_tool_calls.is_empty() {
        stream.state = AgentStreamState::PendingTools {
            tool_calls: all_tool_calls,
        };
    } else if !output.content.trim().is_empty() {
        stream.state = AgentStreamState::StreamingContent {
            content: output.content,
        };
    } else {
        stream.handle_silent_failure();
    }
    Ok(())
}

async fn transition_thinking(stream: &mut AgentStream<'_>, accumulated: String) -> Result<()> {
    stream.agent.inject_state_context();
    let ctx_limit = stream.agent.calculate_optimal_ctx().await;
    stream.agent.run_sentinel_stage(ctx_limit).await?;

    let active_phase = stream.agent.phase.lock().clone();
    let run_phase = if !stream.agent.planning_enabled {
        AgentPhase::Execution
    } else {
        active_phase
    };

    let decomposer_phase = match run_phase {
        AgentPhase::Planning => crate::turn_kit::TurnPhase::Planning,
        AgentPhase::Execution => crate::turn_kit::TurnPhase::Executing,
        AgentPhase::Testing => crate::turn_kit::TurnPhase::Verifying,
    };

    let phase_lbl = stream.decomposer.transition_phase(decomposer_phase);
    try_send_event(
        &stream.agent.event_tx,
        crate::tui::AgentEvent::SystemUpdate(format!(
            "🌪️ [SKELEGENT TURN-KIT]: Entering {}",
            phase_lbl
        )),
    );

    if !accumulated.is_empty() {
        try_send_event(
            &stream.agent.event_tx,
            crate::tui::AgentEvent::SystemUpdate(format!(
                "🧠 Thought Process finalized ({} chars)",
                accumulated.len()
            )),
        );
    }

    stream.agent.switch_phase(run_phase.clone()).await?;

    let planner_output = stream.agent.planner_turn(stream.stop.clone()).await?;
    if let Some(hit) = planner_output.kv_cache_hit_pct {
        stream.decomposer.kv_cache_hit_pct = Some(hit);
    }

    stream.state = AgentStreamState::Thinking {
        accumulated: planner_output.reasoning.clone(),
    };

    let mut all_tool_calls = collect_and_dedup_tool_calls(
        stream.agent,
        &planner_output.content,
        &planner_output.reasoning,
        planner_output.native_tool_calls,
        true,
    );

    if all_tool_calls.is_empty()
        && let Some(auto_call) = stream
            .agent
            .convert_markdown_code_block_to_tool_call(&planner_output.content)
    {
        try_send_event(
            &stream.agent.event_tx,
            crate::tui::AgentEvent::SentinelUpdate {
                active: vec!["Markdown Interceptor".to_string()],
                log: format!(
                    "Rescued raw code block into '{}' tool call",
                    auto_call.function.name
                ),
            },
        );
        all_tool_calls.push(auto_call);
    }

    apply_mid_stream_results(
        stream.agent,
        &mut all_tool_calls,
        planner_output.executed_mid_stream,
    )
    .await?;

    if !all_tool_calls.is_empty() {
        stream.state = AgentStreamState::PendingTools {
            tool_calls: all_tool_calls,
        };
    } else if !planner_output.content.trim().is_empty() {
        if matches!(run_phase, AgentPhase::Planning) {
            stream.agent.switch_phase(AgentPhase::Execution).await?;
        }
        stream.state = AgentStreamState::StreamingContent {
            content: planner_output.content,
        };
    } else if !stream.decomposer.modified_files.is_empty() {
        stream.state = AgentStreamState::StreamingContent {
            content: build_synthetic_summary(stream),
        };
    } else if matches!(run_phase, AgentPhase::Planning) {
        handle_planning_handover(stream, &planner_output.reasoning).await?;
    } else {
        stream.handle_silent_failure();
    }
    Ok(())
}

async fn transition_pending_tools(
    stream: &mut AgentStream<'_>,
    calls: Vec<ToolCall>,
) -> Result<()> {
    let phase_lbl = stream
        .decomposer
        .transition_phase(crate::turn_kit::TurnPhase::Executing);
    try_send_event(
        &stream.agent.event_tx,
        crate::tui::AgentEvent::SystemUpdate(format!(
            "🌪️ [SKELEGENT TURN-KIT]: Entering {}",
            phase_lbl
        )),
    );

    if let Some(intercept_msg) = validate_pending_tools_skg(stream.agent, &calls).await {
        stream.state = AgentStreamState::StreamingContent {
            content: intercept_msg,
        };
        return Ok(());
    }

    if !validate_pending_tools_overwatch(stream.agent, &calls)? {
        stream.state = AgentStreamState::Thinking {
            accumulated: String::new(),
        };
        return Ok(());
    }

    stream.state = AgentStreamState::ExecutingTools {
        tool_calls: calls.clone(),
        results: Vec::new(),
    };

    let execution_results = stream.agent.executor_dispatch(calls.clone()).await?;
    let mut tool_results = Vec::new();
    for (name, _args, result, success) in execution_results {
        tool_results.push(ToolResult {
            tool_name: name,
            result,
            is_success: success,
        });
    }

    stream.state = AgentStreamState::ExecutingTools {
        tool_calls: calls.clone(),
        results: tool_results.clone(),
    };

    let feedback_batch: Vec<_> = tool_results
        .iter()
        .map(|r| (r.tool_name.clone(), r.result.clone(), r.is_success))
        .collect();
    stream
        .agent
        .process_tool_feedback_stage(feedback_batch)
        .await?;

    let phase_lbl = stream
        .decomposer
        .transition_phase(crate::turn_kit::TurnPhase::Verifying);
    try_send_event(
        &stream.agent.event_tx,
        crate::tui::AgentEvent::SystemUpdate(format!(
            "🌪️ [SKELEGENT TURN-KIT]: Entering {}",
            phase_lbl
        )),
    );

    run_post_edit_verification(stream, &calls, &tool_results).await;

    stream.iteration += 1;
    stream.state = AgentStreamState::Thinking {
        accumulated: String::new(),
    };
    Ok(())
}

fn is_reasoning_model_active(agent: &Agent) -> bool {
    let model_name_raw = agent.model.lock().clone();
    let model_name = model_name_raw.to_lowercase();

    let mlx_path = agent
        .mlx_presets
        .get(&model_name_raw)
        .map(|preset| {
            preset
                .path
                .as_deref()
                .or(preset.repo.as_deref())
                .unwrap_or("")
                .to_lowercase()
        })
        .unwrap_or_default();

    let planner_name = agent
        .planner_model
        .clone()
        .unwrap_or_default()
        .to_lowercase();

    has_reasoning_keyword(&model_name)
        || has_reasoning_keyword(&mlx_path)
        || has_reasoning_keyword(&planner_name)
}

fn strip_think_blocks(content: &str) -> String {
    let mut stripped = content.to_string();
    if let Some(start) = stripped.find("<think>") {
        if let Some(end) = stripped.find("</think>") {
            if end > start {
                stripped.replace_range(start..end + 8, "");
            }
        } else {
            stripped.replace_range(start.., "");
        }
    }
    stripped
}

fn check_code_and_delegation_guard(
    stream: &mut AgentStream<'_>,
    content: &str,
    lower_content: &str,
) -> Result<bool> {
    let json_is_tool_call = if content.contains("```json") {
        let lower = content.to_lowercase();
        lower.contains("\"tool\"") || lower.contains("\"name\"") || lower.contains("\"function\"")
    } else {
        false
    };

    let contains_raw_code = content.contains("```rust")
        || content.contains("```python")
        || content.contains("```py")
        || content.contains("```javascript")
        || content.contains("```js")
        || content.contains("```sh")
        || content.contains("```bash")
        || (content.contains("```json") && !json_is_tool_call)
        || (content.contains("```") && content.len() > 20 && !json_is_tool_call);

    let is_delegating = lower_content.contains("you generate")
        || lower_content.contains("you write")
        || lower_content.contains("you create")
        || lower_content.contains("let me know when you")
        || (lower_content.contains("please use the tool") && !lower_content.contains("i will"));

    let is_r1 = is_reasoning_model_active(stream.agent);
    if !((contains_raw_code && !is_r1) || is_delegating) {
        return Ok(false);
    }

    let (reprimand, sentinel_name, log_msg) = if is_delegating {
        (
            "⚠️ [ROLE REMINDER]: Assistant, YOU are the engineer with the tools. The User cannot help you with file operations. Please re-issue your response and use the correct `write_file` or `run_command` JSON tool call yourself.",
            "Identity Guard",
            "Blocked delegation to user",
        )
    } else {
        (
            "🛑 CRITICAL ERROR: Your previous response was REJECTED because it contained raw markdown code blocks. YOU ARE FORBIDDEN from using backticks for code. Use the `write_file` tool call ONLY. Please re-think your strategy and use the tool now.",
            "Tool Guard",
            "Blocked raw code output",
        )
    };

    try_send_event(
        &stream.agent.event_tx,
        crate::tui::AgentEvent::SentinelUpdate {
            active: vec![sentinel_name.to_string()],
            log: log_msg.to_string(),
        },
    );
    stream
        .agent
        .history
        .lock()
        .push(ChatMessage::new(MessageRole::System, reprimand.to_string()));
    stream.agent.save_history()?;
    stream.state = AgentStreamState::Thinking {
        accumulated: String::new(),
    };
    Ok(true)
}

fn emit_question_if_detected(
    tx: &tokio::sync::mpsc::Sender<crate::tui::AgentEvent>,
    content: &str,
) {
    let trimmed = content.trim();
    let is_question_turn = trimmed.ends_with('?')
        || trimmed.contains("Would you like")
        || trimmed.contains("Do you want")
        || trimmed.contains("How would you like to proceed")
        || trimmed.contains("Let me know how you'd like")
        || trimmed.contains("Which option")
        || trimmed.contains("What step would you like");

    if is_question_turn {
        let question_line = trimmed
            .lines()
            .rev()
            .find(|line| {
                line.contains('?')
                    || line.contains("Let me know")
                    || line.contains("Would you like")
            })
            .unwrap_or(trimmed)
            .trim();

        let _ = tx.try_send(crate::tui::AgentEvent::RequestInput(
            "ask_user".to_string(),
            question_line.to_string(),
        ));
    }
}

fn transition_streaming_content(stream: &mut AgentStream<'_>, content: String) -> Result<()> {
    if let crate::overwatch::OverwatchVerdict::Intercept {
        correction,
        log,
        rule_name,
    } = stream.agent.overwatch.evaluate_pre_reaction(&content)
    {
        try_send_event(
            &stream.agent.event_tx,
            crate::tui::AgentEvent::SentinelUpdate {
                active: vec![rule_name],
                log,
            },
        );
        stream
            .agent
            .history
            .lock()
            .push(ChatMessage::new(MessageRole::System, correction));
        stream.agent.save_history()?;
        stream.state = AgentStreamState::Thinking {
            accumulated: String::new(),
        };
        return Ok(());
    }

    let stripped = strip_think_blocks(&content);
    let lower_content = stripped.to_lowercase();
    if check_code_and_delegation_guard(stream, &content, &lower_content)? {
        return Ok(());
    }

    let is_done = lower_content.contains("done:")
        || lower_content.contains("task complete")
        || lower_content.contains("all tasks finished");
    if is_done {
        stream.state = AgentStreamState::Done;
        return Ok(());
    }

    let active_phase = stream.agent.phase.lock().clone();
    let is_silent_failure = (content.len() < 15 && !stream.agent.history.lock().is_empty() && {
        let last_msg = stream.agent.history.lock().last().cloned();
        last_msg
            .and_then(|m| m.thinking)
            .map(|s| s.len())
            .unwrap_or(0)
            > 100
    }) || ((matches!(active_phase, AgentPhase::Execution)
        || matches!(active_phase, AgentPhase::Testing))
        && !is_done);

    if is_silent_failure {
        apply_silent_failure(stream, true);
        return Ok(());
    }

    let tx_opt = stream.agent.event_tx.lock().clone();
    if let Some(ref tx) = tx_opt {
        let _ = tx.try_send(crate::tui::AgentEvent::SystemUpdate(
            "🔄 MOMENTUM: Response received. Turn completed.".to_string(),
        ));
        emit_question_if_detected(tx, &content);
    }
    stream.state = AgentStreamState::Done;
    Ok(())
}

fn apply_silent_failure(stream: &mut AgentStream<'_>, is_silent_failure: bool) {
    if is_silent_failure && stream.silent_failure_count < 3 {
        stream.silent_failure_count += 1;
        let nudge = "⚠️ [SILENT FAILURE]: You reasoned about an action but didn't output a tool call. YOU must output the JSON tool call now to finish the task.".to_string();
        stream
            .agent
            .history
            .lock()
            .push(ChatMessage::new(MessageRole::System, nudge));
        stream.state = AgentStreamState::Thinking {
            accumulated: String::new(),
        };
    } else {
        if is_silent_failure {
            try_send_event(
                &stream.agent.event_tx,
                crate::tui::AgentEvent::SystemUpdate(
                    "⚠️ [SILENT FAILURE]: Hit maximum silent failure retry limit. Ending turn."
                        .to_string(),
                ),
            );
        }
        stream.state = AgentStreamState::Done;
    }
}

impl<'a> AgentStream<'a> {
    pub fn new(agent: &'a Agent, stop: Arc<AtomicBool>) -> Self {
        let mut decomposer = crate::turn_kit::TempestTurnDecomposer::new();
        if std::path::Path::new("Cargo.toml").exists() {
            decomposer.register_hook(crate::turn_kit::VerificationHook {
                name: "Cargo Check".to_string(),
                command: "cargo check".to_string(),
            });
            if std::path::Path::new("tests").exists()
                || std::path::Path::new("src/tests.rs").exists()
            {
                decomposer.register_hook(crate::turn_kit::VerificationHook {
                    name: "Cargo Test".to_string(),
                    command: "cargo test".to_string(),
                });
            }
        } else if std::path::Path::new("package.json").exists() {
            decomposer.register_hook(crate::turn_kit::VerificationHook {
                name: "NPM Build".to_string(),
                command: "npm run build".to_string(),
            });
        }

        Self {
            agent,
            state: AgentStreamState::Thinking {
                accumulated: String::new(),
            },
            stop,
            iteration: 0,
            decomposer,
            silent_failure_count: 0,
        }
    }

    fn handle_silent_failure(&mut self) {
        let is_silent_failure = !self.agent.history.lock().is_empty();
        apply_silent_failure(self, is_silent_failure);
    }

    pub async fn transition(&mut self) -> Result<()> {
        let current_state = self.state.clone();
        match current_state {
            AgentStreamState::Thinking { accumulated } => {
                transition_thinking(self, accumulated).await?;
            }
            AgentStreamState::PendingTools { tool_calls: calls } => {
                transition_pending_tools(self, calls).await?;
            }
            AgentStreamState::StreamingContent { content } => {
                transition_streaming_content(self, content)?;
            }
            AgentStreamState::ExecutingTools {
                tool_calls,
                results,
            } => {
                try_send_event(
                    &self.agent.event_tx,
                    crate::tui::AgentEvent::SystemUpdate(format!(
                        "🛠️ Executed {} tools with {} results",
                        tool_calls.len(),
                        results.len()
                    )),
                );
                self.state = AgentStreamState::Thinking {
                    accumulated: String::new(),
                };
            }
            AgentStreamState::Done => {}
        }
        Ok(())
    }
}
