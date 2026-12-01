// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use super::types::*;
use crate::inference::{AgentMode, BackendConfig, SamplingConfig};
use colored::*;
use miette::{Result, miette};
use ollama_rs::generation::chat::{ChatMessage, MessageRole};
use std::io::Write;
use std::sync::Arc;
use std::sync::atomic::AtomicBool;

async fn send_stream_message(agent: &Agent, text: String) {
    send_event_async(&agent.event_tx, crate::tui::AgentEvent::StreamToken(text)).await;
    send_event_async(
        &agent.event_tx,
        crate::tui::AgentEvent::StreamToken(String::new()),
    )
    .await;
}

async fn handle_tui_tool_command(agent: &Agent, user_msg: &str) {
    let parts: Vec<&str> = user_msg.splitn(3, ' ').collect();
    let [_, tool_name, rest @ ..] = parts.as_slice() else {
        send_stream_message(agent, "⚠️ Usage: /tool <tool_name> <json_args>".to_string()).await;
        return;
    };

    let args_str = rest.first().copied().unwrap_or("{}");
    let json_args = match serde_json::from_str::<serde_json::Value>(args_str) {
        Ok(val) => val,
        Err(e) => {
            send_stream_message(agent, format!("⚠️ Invalid JSON arguments: {}", e)).await;
            return;
        }
    };

    let Some(tool) = agent.get_tool_by_name(tool_name) else {
        send_stream_message(
            agent,
            format!("⚠️ Tool '{}' not found in registry.", tool_name),
        )
        .await;
        return;
    };

    let ctx = agent.get_tool_context().await;
    let output = match tool.execute(&json_args, ctx).await {
        Ok(msg) => format!("🛠️ Tool '{}' Success:\n{}", tool_name, msg),
        Err(e) => format!("⚠️ Tool '{}' Error:\n{}", tool_name, e),
    };
    send_stream_message(agent, output).await;
}

async fn handle_tui_command(agent: &Agent, user_msg: &str) -> bool {
    match user_msg {
        "/clear" => {
            agent.clear_history();
            send_event_async(
                &agent.event_tx,
                crate::tui::AgentEvent::SystemUpdate(
                    "🧹 Session Hard Reset: History and Task cleared.".to_string(),
                ),
            )
            .await;
            true
        }
        "/undo" => {
            let result = agent.checkpoint_mgr.lock().undo();
            match result {
                Ok(summary) => send_stream_message(agent, summary).await,
                Err(msg) => {
                    send_event_async(
                        &agent.event_tx,
                        crate::tui::AgentEvent::SystemUpdate(format!("⚠️ {}", msg)),
                    )
                    .await;
                }
            }
            true
        }
        "/checkpoints" => {
            let summary = agent.checkpoint_mgr.lock().list_checkpoints();
            send_stream_message(agent, summary).await;
            true
        }
        "/dream" => {
            send_event_async(
                &agent.event_tx,
                crate::tui::AgentEvent::SystemUpdate(
                    "💤 Entering memory consolidation phase (dreaming)...".to_string(),
                ),
            )
            .await;
            match agent.consolidate_memories().await {
                Ok(summary) => send_stream_message(agent, format!("✨ {}\n", summary)).await,
                Err(e) => {
                    send_event_async(
                        &agent.event_tx,
                        crate::tui::AgentEvent::SystemUpdate(format!(
                            "⚠️ Memory consolidation failed: {}",
                            e
                        )),
                    )
                    .await;
                }
            }
            true
        }
        _ if user_msg.starts_with("/tool ") => {
            handle_tui_tool_command(agent, user_msg).await;
            true
        }
        _ => false,
    }
}

impl Agent {
    pub fn send_tool_feedback(
        &self,
        tool_name: &str,
        result: &str,
        is_success: bool,
    ) -> Result<()> {
        try_send_event(
            &self.event_tx,
            crate::tui::AgentEvent::SystemUpdate(format!("⚡ [System]: {} completed.", tool_name)),
        );

        let feedback = if is_success {
            format!(
                "=== SYSTEM OBSERVATION ===\nTool: {}\nResult: {}\n\n(Verify this data against your plan and proceed to the next step.)",
                tool_name, result
            )
        } else {
            format!(
                "=== SYSTEM ERROR ===\nTool: {}\nError: {}\n\nPlease analyze this error carefully and adjust your strategy. Do NOT repeat the same mistake.",
                tool_name, result
            )
        };

        self.history
            .lock()
            .push(ChatMessage::new(MessageRole::Tool, feedback));
        self.save_history()?;
        self.report_tool_stats();
        Ok(())
    }

    /// Reports current tool performance metrics to the TUI.
    pub fn report_tool_stats(&self) {
        if self.tool_stats.is_empty() {
            return;
        }

        let mut stats_lines = vec!["📊 [TOOL PERFORMANCE]:".to_string()];
        for item in self.tool_stats.iter() {
            let (name, (s, f)) = (item.key(), item.value());
            let total = s + f;
            if total == 0 {
                continue;
            }
            let rate = (*s as f64 / total as f64) * 100.0;
            let emoji = if rate >= 90.0 {
                "🟢"
            } else if rate >= 50.0 {
                "🟡"
            } else {
                "🔴"
            };
            stats_lines.push(format!(
                "  {} {}: {:.1}% ({}s / {}f)",
                emoji, name, rate, s, f
            ));
        }

        try_send_event(
            &self.event_tx,
            crate::tui::AgentEvent::SystemUpdate(stats_lines.join("\n")),
        );
    }

    pub async fn switch_mlx_model(&self, preset_name: String) -> Result<()> {
        let preset = self
            .mlx_presets
            .get(&preset_name)
            .ok_or_else(|| miette!("Preset {} not found", preset_name))?
            .clone();

        let (model_val, quant_val) = if let Some(path) = preset.path {
            (path, "None".to_string())
        } else if let Some(repo) = preset.repo {
            (repo, preset.quant.unwrap_or_else(|| "Q4_K_M".to_string()))
        } else {
            return Err(miette!(
                "Preset {} is malformed: missing path or repo",
                preset_name
            ));
        };

        if self.event_tx.lock().is_some() {
            send_event_async(
                &self.event_tx,
                crate::tui::AgentEvent::SystemUpdate(format!(
                    "🔄 Hot-swapping MLX to: {} ({})",
                    preset_name, quant_val
                )),
            )
            .await;
        } else {
            let _ = writeln!(
                std::io::stdout(),
                "{} Hot-swapping MLX to: {} ({})",
                "🔄".yellow(),
                preset_name,
                quant_val
            );
        }

        let config = BackendConfig {
            mode: AgentMode::MLX,
            model: model_val,
            quant: quant_val,
            event_tx: self.event_tx.clone(),
            paged_attn: self.paged_attn,
            ctx_limit: self.ctx_execution as usize,
            base_url: None,
            pa_memory_mb: self.pa_memory_mb,
            ollama_remote: self.ollama_remote.clone(),
            embedding_model: Some(self.embedding_model.clone()),
        };

        let (new_backend, new_model_name) = crate::inference::Backend::new(config).await?;
        *self.backend.write().await = new_backend;
        *self.model.lock() = new_model_name;

        if self.event_tx.lock().is_some() {
            send_event_async(
                &self.event_tx,
                crate::tui::AgentEvent::SystemUpdate(format!("✅ MLX Switched to {}", preset_name)),
            )
            .await;
        } else {
            let _ = writeln!(
                std::io::stdout(),
                "{} MLX Switched to {}",
                "✅".green(),
                preset_name
            );
        }

        Ok(())
    }

    pub fn switch_model(&self, model_name: String) -> Result<()> {
        *self.model.lock() = model_name.clone();

        if self.event_tx.lock().is_some() {
            try_send_event(
                &self.event_tx,
                crate::tui::AgentEvent::SystemUpdate(format!(
                    "✅ Active model switched to: {}",
                    model_name
                )),
            );
        } else {
            let _ = writeln!(
                std::io::stdout(),
                "{} Switched model to: {}",
                "✅".green(),
                model_name
            );
        }

        Ok(())
    }

    pub async fn run_tui_mode(
        &self,
        mut user_rx: tokio::sync::mpsc::Receiver<String>,
        stop: Arc<AtomicBool>,
    ) -> Result<()> {
        let mut current_task: Option<tokio::task::JoinHandle<()>> = None;

        while let Some(user_msg) = user_rx.recv().await {
            if let Some(task) = current_task.take() {
                task.abort();
            }
            stop.store(false, std::sync::atomic::Ordering::Relaxed);

            if handle_tui_command(self, &user_msg).await {
                continue;
            }

            let agent_clone = self.clone();
            let stop_clone = stop.clone();
            let msg_clone = user_msg.clone();

            current_task = Some(tokio::spawn(async move {
                if let Err(e) = agent_clone.run(msg_clone, stop_clone).await {
                    send_event_async(
                        &agent_clone.event_tx,
                        crate::tui::AgentEvent::AgentError(e.to_string()),
                    )
                    .await;
                }
            }));
        }
        if let Some(task) = current_task.take() {
            task.abort();
        }
        Ok(())
    }

    /// Warm up the engine by sending a single dummy token request.
    /// This ensures the model is loaded into VRAM and the GPU is initialized before the user speaks.
    pub async fn warmup(&self) -> Result<()> {
        let dummy_history = vec![ChatMessage::new(MessageRole::User, "warmup".to_string())];
        let model_name = self.model.lock().clone();

        let _ = self
            .backend
            .read()
            .await
            .clone()
            .stream_chat(crate::inference::ChatRequest {
                model: model_name,
                history: dummy_history,
                sampling: SamplingConfig {
                    temperature: 0.1,
                    top_p: 0.9,
                    repeat_penalty: 1.1,
                    context_size: 1024,
                },
                event_tx: Arc::new(parking_lot::Mutex::new(None)),
                stop: Arc::new(AtomicBool::new(false)),
                system_prompt: "warmup".to_string(),
                on_tool_call: None,
                tool_registry: None,
            })
            .await;

        send_event_async(
            &self.event_tx,
            crate::tui::AgentEvent::SystemUpdate("✅ Engine ready.".to_string()),
        )
        .await;
        Ok(())
    }

    pub fn print_interaction_summary(&self) {
        let mut out = std::io::stdout();
        let _ = self.print_interaction_summary_to(&mut out);
    }

    pub fn print_interaction_summary_to(&self, out: &mut impl Write) -> std::io::Result<()> {
        let uptime = self.start_time.elapsed();
        let hours = uptime.as_secs() / 3600;
        let minutes = (uptime.as_secs() % 3600) / 60;
        let secs = uptime.as_secs() % 60;

        let api_time = std::time::Duration::from_millis(
            self.api_time_ms.load(std::sync::atomic::Ordering::Relaxed),
        );
        let tool_time = std::time::Duration::from_millis(
            self.tool_time_ms.load(std::sync::atomic::Ordering::Relaxed),
        );

        let api_secs = api_time.as_secs();
        let tool_secs = tool_time.as_secs();
        let uptime_secs = uptime.as_secs().max(1);

        let mut total_success = 0;
        let mut total_fail = 0;
        for entry in self.tool_stats.iter() {
            let (s, f) = *entry.value();
            total_success += s;
            total_fail += f;
        }
        let total_tools = total_success + total_fail;
        let success_rate = if total_tools > 0 {
            (total_success as f64 / total_tools as f64) * 100.0
        } else {
            0.0
        };

        let w: usize = 130;
        writeln!(out, "\x1b[0m")?;
        writeln!(out, " ╭{}╮", "─".repeat(w))?;
        let mut line = |s: &str| -> std::io::Result<()> {
            let len = s.chars().count();
            let pad = w.saturating_sub(len);
            writeln!(out, " │{}{}│", s, " ".repeat(pad))
        };
        line("  Agent powering down. Goodbye!")?;
        line("")?;
        line("  Interaction Summary")?;
        line(&format!(
            "  Session ID:                 {}",
            self.session_id
        ))?;
        line(&format!(
            "  Tool Calls:                 {} ( ✓ {} x {} )",
            total_tools, total_success, total_fail
        ))?;
        line(&format!(
            "  Success Rate:               {:.1}%",
            success_rate
        ))?;
        line("")?;
        line("  Performance")?;
        line(&format!(
            "  Wall Time:                  {}h {}m {}s",
            hours, minutes, secs
        ))?;
        let total_tokens = self.total_tokens.load(std::sync::atomic::Ordering::Relaxed);
        let api_secs_f64 = api_time.as_secs_f64();
        let tps = if api_secs_f64 > 0.0 {
            total_tokens as f64 / api_secs_f64
        } else {
            0.0
        };
        line(&format!(
            "  Total Tokens:               {} ( {:.1} tok/s )",
            total_tokens, tps
        ))?;
        line(&format!(
            "  Agent Active:               {}s",
            api_secs + tool_secs
        ))?;
        line(&format!(
            "    » API Time:               {}s ({:.1}%)",
            api_secs,
            (api_secs as f64 / uptime_secs as f64) * 100.0
        ))?;
        line(&format!(
            "    » Tool Time:              {}s ({:.1}%)",
            tool_secs,
            (tool_secs as f64 / uptime_secs as f64) * 100.0
        ))?;
        line("")?;
        line(&format!(
            "  To resume this session: tempest_ai --resume {}",
            self.session_id
        ))?;
        writeln!(out, " ╰{}╯", "─".repeat(w))
    }
}
