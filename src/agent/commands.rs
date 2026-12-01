// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use super::types::*;
use miette::Result;
use ollama_rs::generation::chat::ChatMessage;

pub(super) enum SlashCommandOutcome {
    NotHandled,
    EarlyExit(Result<()>),
    OverridePrompt(String),
}

pub(super) async fn compact_agent_history(
    agent: &Agent,
    ctx_limit: u64,
    resume_state: &str,
    propagate_err: bool,
) -> Result<()> {
    let tx_opt = agent.event_tx.lock().clone();
    if let Some(ref tx) = tx_opt {
        let _ = tx.try_send(crate::tui::AgentEvent::AgentStateChange(
            "Compacting".to_string(),
        ));
        let _ = tx.try_send(crate::tui::AgentEvent::Thinking(Some(
            "agent is compacting history. Please wait one moment.".to_string(),
        )));
    }

    let history_to_compact = agent.history.lock().clone();
    let before_count = crate::context_manager::estimate_tokens(&history_to_compact);

    let result = {
        let backend_guard = agent.backend.read().await;
        crate::context_manager::compact_history(
            &backend_guard,
            &agent.sub_agent_model,
            history_to_compact,
            ctx_limit,
            &agent.vector_brain,
            &agent.brain_path,
        )
        .await
    };

    if let Some(ref tx) = tx_opt {
        let _ = tx.try_send(crate::tui::AgentEvent::Thinking(None));
        let _ = tx.try_send(crate::tui::AgentEvent::AgentStateChange(
            resume_state.to_string(),
        ));
    }

    match result {
        Ok(new_history) => {
            let after_count = crate::context_manager::estimate_tokens(&new_history);
            *agent.history.lock() = new_history;
            let _ = agent.save_history();
            if let Some(ref tx) = tx_opt {
                let _ = tx.try_send(crate::tui::AgentEvent::SystemUpdate(format!(
                    "🌪️ [CONTEXT COMPACTION]: Successfully condensed history ({} -> {} tokens)",
                    before_count, after_count
                )));
            }
            Ok(())
        }
        Err(e) => {
            if let Some(ref tx) = tx_opt {
                let _ = tx.try_send(crate::tui::AgentEvent::SystemUpdate(format!(
                    "⚠️ Context compaction failed: {}",
                    e
                )));
            }
            if propagate_err { Err(e) } else { Ok(()) }
        }
    }
}

fn handle_recall_command(agent: &Agent) {
    let tx_opt = agent.event_tx.lock().clone();
    if let Some(tx) = tx_opt {
        match agent.memory_store.lock().recall_latest() {
            Ok(Some((topic, content))) => {
                let _ = tx.try_send(crate::tui::AgentEvent::SystemUpdate(format!(
                    "🧠 [RECALL MEMORY] Topic: {}\n\n{}",
                    topic, content
                )));
            }
            Ok(None) => {
                let _ = tx.try_send(crate::tui::AgentEvent::SystemUpdate(
                    "🧠 [RECALL MEMORY]: No memories found in database.".to_string(),
                ));
            }
            Err(e) => {
                let _ = tx.try_send(crate::tui::AgentEvent::SystemUpdate(format!(
                    "⚠️ Memory recall failed: {}",
                    e
                )));
            }
        }
    }
}

async fn handle_create_model_command(
    agent: &Agent,
    prompt_trimmed: &str,
    raw_rest: &str,
) -> SlashCommandOutcome {
    let rest = raw_rest.trim();
    let parts: Vec<&str> = rest.splitn(3, ' ').collect();
    if parts.len() < 3 {
        try_send_event(
            &agent.event_tx,
            crate::tui::AgentEvent::SystemUpdate(
                "⚠️ Usage: /create-model <name> <base_model> <system_prompt>\nExample: /create-model tempest-rust llama3.2:1b You are a specialized Rust engineer.".to_string(),
            ),
        );
        return SlashCommandOutcome::EarlyExit(Ok(()));
    }

    let [name, base_model, system_prompt, ..] = parts.as_slice() else {
        return SlashCommandOutcome::EarlyExit(Ok(()));
    };
    let name = name.trim();
    let base_model = base_model.trim();
    let system_prompt = system_prompt.trim();

    try_send_event(
        &agent.event_tx,
        crate::tui::AgentEvent::SystemUpdate(format!(
            "🛠️ Creating custom Ollama model '{}' from base '{}'...",
            name, base_model
        )),
    );

    let client = ollama_rs::Ollama::default();
    let mut req = ollama_rs::models::create::CreateModelRequest::new(name.to_string());
    req.from_model = Some(base_model.to_string());
    req.system = Some(system_prompt.to_string());

    let model_res = match client.create_model(req).await {
        Ok(res) => format!(
            "✅ Custom model '{}' successfully created! Response: {:?}",
            name, res
        ),
        Err(e) => format!("❌ Failed to create custom model '{}': {}", name, e),
    };

    {
        let mut h_lock = agent.history.lock();
        h_lock.push(ChatMessage::user(prompt_trimmed.to_string()));
        h_lock.push(ChatMessage::assistant(model_res.clone()));
    }

    try_send_event(
        &agent.event_tx,
        crate::tui::AgentEvent::StreamToken(model_res.clone()),
    );
    try_send_event(
        &agent.event_tx,
        crate::tui::AgentEvent::SystemUpdate(model_res.clone()),
    );

    SlashCommandOutcome::OverridePrompt(format!(
        "The user created a custom Ollama model '{}' inheriting from base '{}'. Creation status: {}\n\nPlease confirm to the user and suggest how they can use or test their new model.",
        name, base_model, model_res
    ))
}

async fn handle_blast_radius_command(
    agent: &Agent,
    prompt_trimmed: &str,
    raw_symbol: &str,
) -> SlashCommandOutcome {
    let symbol = raw_symbol.trim();
    if symbol.is_empty() {
        try_send_event(
            &agent.event_tx,
            crate::tui::AgentEvent::SystemUpdate(
                "⚠️ Usage: /blast-radius <symbol_name>\nExample: /blast-radius CreateModelTool"
                    .to_string(),
            ),
        );
        return SlashCommandOutcome::EarlyExit(Ok(()));
    }

    try_send_event(
        &agent.event_tx,
        crate::tui::AgentEvent::SystemUpdate(format!(
            "💥 Analyzing AST blast radius impact for symbol '{}'...",
            symbol
        )),
    );

    let tool = crate::tools::blast_radius::BlastRadiusTool;
    let dummy_ctx = agent.get_tool_context().await;
    let args = serde_json::json!({ "symbol": symbol });
    let output_report = match crate::tools::AgentTool::execute(&tool, &args, dummy_ctx).await {
        Ok(report) => report,
        Err(e) => format!("❌ Blast radius analysis failed: {}", e),
    };

    {
        let mut h_lock = agent.history.lock();
        h_lock.push(ChatMessage::user(prompt_trimmed.to_string()));
        h_lock.push(ChatMessage::assistant(output_report.clone()));
    }

    try_send_event(
        &agent.event_tx,
        crate::tui::AgentEvent::StreamToken(output_report.clone()),
    );
    try_send_event(
        &agent.event_tx,
        crate::tui::AgentEvent::SystemUpdate(output_report.clone()),
    );

    SlashCommandOutcome::OverridePrompt(format!(
        "The user initiated an AST Blast Radius Impact Analysis for symbol '{}'. Here is the pre-computed AST impact report:\n\n{}\n\nPlease review this blast radius report, summarize the risk level and critical caller dependencies for the user, and ask how they would like to proceed with refactoring or verification.",
        symbol, output_report
    ))
}

pub(super) async fn handle_run_slash_command(
    agent: &Agent,
    initial_prompt: &str,
) -> SlashCommandOutcome {
    let prompt_trimmed = initial_prompt.trim();
    if !prompt_trimmed.starts_with('/') {
        return SlashCommandOutcome::NotHandled;
    }

    match prompt_trimmed {
        "/clear" => {
            agent.clear_history();
            return SlashCommandOutcome::EarlyExit(Ok(()));
        }
        "/help" => {
            let manual = include_str!("../../MANUAL.md");
            try_send_event(
                &agent.event_tx,
                crate::tui::AgentEvent::ShowManual(manual.to_string()),
            );
            return SlashCommandOutcome::EarlyExit(Ok(()));
        }
        "/safemode" => {
            let current = agent.safe_mode.load(std::sync::atomic::Ordering::SeqCst);
            agent
                .safe_mode
                .store(!current, std::sync::atomic::Ordering::SeqCst);
            try_send_event(
                &agent.event_tx,
                crate::tui::AgentEvent::SystemUpdate(format!(
                    "🛡️ Safe Mode: {}",
                    if !current { "ON" } else { "OFF" }
                )),
            );
            return SlashCommandOutcome::EarlyExit(Ok(()));
        }
        "/compact" => {
            let res = compact_agent_history(agent, agent.ctx_execution, "Done", false).await;
            return SlashCommandOutcome::EarlyExit(res);
        }
        "/recall" => {
            handle_recall_command(agent);
            return SlashCommandOutcome::EarlyExit(Ok(()));
        }
        "/toggle_hardcore" => {
            let current = agent
                .hardcore_mode
                .load(std::sync::atomic::Ordering::SeqCst);
            agent
                .hardcore_mode
                .store(!current, std::sync::atomic::Ordering::SeqCst);
            try_send_event(
                &agent.event_tx,
                crate::tui::AgentEvent::SystemUpdate(format!(
                    "⚠️ [SENTINEL]: Hardcore Mode is now {}",
                    if !current {
                        "ON (Fast-blocking warnings active)"
                    } else {
                        "OFF"
                    }
                )),
            );
            return SlashCommandOutcome::EarlyExit(Ok(()));
        }
        _ => {}
    }

    if let Some(raw_rest) = prompt_trimmed.strip_prefix("/create-model") {
        return handle_create_model_command(agent, prompt_trimmed, raw_rest).await;
    }

    if let Some(raw_symbol) = prompt_trimmed.strip_prefix("/blast-radius") {
        return handle_blast_radius_command(agent, prompt_trimmed, raw_symbol).await;
    }

    if let Some(after_slash) = prompt_trimmed.strip_prefix('/') {
        let cmd = prompt_trimmed
            .strip_prefix("/switch ")
            .unwrap_or(after_slash)
            .trim()
            .to_string();
        if agent.mlx_presets.get(&cmd).is_some() {
            return SlashCommandOutcome::EarlyExit(agent.switch_mlx_model(cmd).await);
        } else if prompt_trimmed.starts_with("/switch ") {
            return SlashCommandOutcome::EarlyExit(agent.switch_model(cmd));
        }
    }

    SlashCommandOutcome::NotHandled
}
