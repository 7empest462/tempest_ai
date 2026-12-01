// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use super::commands::{SlashCommandOutcome, compact_agent_history, handle_run_slash_command};
use super::types::*;
use colored::*;
use miette::IntoDiagnostic;
use miette::{Result, miette};
use ollama_rs::generation::chat::{ChatMessage, MessageRole};
use std::io::Write;
use std::sync::Arc;
use std::sync::atomic::AtomicBool;

fn append_rules_and_role_prompt(agent: &Agent, full_system_prompt: &mut String) {
    let mut active_files = std::collections::HashSet::new();
    {
        let history = agent.history.lock();
        let re_file = regex::Regex::new(r"(?i)[a-zA-Z0-9_\-\./]+\.[a-zA-Z]{2,6}").ok();
        for msg in history.iter() {
            for call in &msg.tool_calls {
                for key in ["path", "file_path", "TargetFile", "TargetDirectory"] {
                    if let Some(path_str) =
                        call.function.arguments.get(key).and_then(|v| v.as_str())
                    {
                        active_files.insert(path_str.to_string());
                    }
                }
            }
            if let Some(ref re) = re_file {
                for mat in re.find_iter(&msg.content) {
                    active_files.insert(mat.as_str().to_string());
                }
            }
        }
    }
    let files_list: Vec<String> = active_files.into_iter().collect();
    let active_rules = agent.rules.get_active_rules(&files_list);

    if !active_rules.is_empty() {
        full_system_prompt.push_str("\n\n[ACTIVE PROJECT RULES]\n");
        for rule in active_rules {
            full_system_prompt.push_str(&format!("### Rule: {}\n{}\n\n", rule.name, rule.content));
        }
    }

    if let Some(ref role) = *agent.role_override.lock() {
        let role_instruction = match role.as_str() {
            "senior-editor" => {
                "\n\n🎓 ROLE: Senior Editor\n\
                 Your core objective is code quality, clear structure, clean architecture, and strict professional design guidelines. \
                 Focus heavily on readability, modularity, comments, and eliminating code duplication."
            }
            "security-auditor" => {
                "\n\n🛡️ ROLE: Security Auditor\n\
                 Your core objective is finding and fixing vulnerabilities. Perform rigorous input validation, check buffer boundaries, \
                 hunt for race conditions, verify permissions, and eliminate security flaws."
            }
            "code-poet" => {
                "\n\n✍️ ROLE: Code Poet\n\
                 Your core objective is writing beautifully structured, highly expressive, and artistic code. Use elegant comments, clear naming conventions, \
                 and make the code feel crafted like poetry."
            }
            "refactor-ninja" => {
                "\n\n🥷 ROLE: Refactor Ninja\n\
                 Your core objective is refactoring and optimization. Eliminate duplication, decrease cognitive load, simplify logic, \
                 and improve performance while making minimal, surgical changes."
            }
            _ => "",
        };
        if !role_instruction.is_empty() {
            full_system_prompt.push_str(role_instruction);
        }
    }
}

fn is_reasoning_model_prompt(agent: &Agent, model_name: &str) -> bool {
    let model_lower = model_name.to_lowercase();
    if has_reasoning_keyword(&model_lower) {
        return true;
    }
    if let Some(preset) = agent.mlx_presets.get(&model_lower) {
        let path_lower = preset.path.clone().unwrap_or_default().to_lowercase();
        let repo_lower = preset.repo.clone().unwrap_or_default().to_lowercase();
        return has_reasoning_keyword(&path_lower) || has_reasoning_keyword(&repo_lower);
    }
    false
}

async fn execute_agent_stream_loop(agent: &Agent, stop: Arc<AtomicBool>) -> Result<()> {
    let mut stream = AgentStream::new(agent, stop.clone());
    let max_iterations = 30;

    while stream.iteration < max_iterations {
        if stop.load(std::sync::atomic::Ordering::Relaxed) {
            send_event_async(
                &agent.event_tx,
                crate::tui::AgentEvent::SystemUpdate(
                    "🛑 INTERRUPTED: Turn cancelled by user.".to_string(),
                ),
            )
            .await;
            send_event_async(&agent.event_tx, crate::tui::AgentEvent::Thinking(None)).await;
            break;
        }

        if matches!(stream.state, AgentStreamState::Done) {
            break;
        }

        if let AgentStreamState::ExecutingTools { tool_calls, .. } = &stream.state {
            let tool_names: Vec<String> =
                tool_calls.iter().map(|t| t.function.name.clone()).collect();
            send_event_async(
                &agent.event_tx,
                crate::tui::AgentEvent::ActiveTools(tool_names),
            )
            .await;
        }

        send_event_async(
            &agent.event_tx,
            crate::tui::AgentEvent::AgentStateChange(stream.state.name().to_string()),
        )
        .await;

        stream.transition().await?;
    }

    stream.decomposer.finalize();
    let telemetry_str = stream.decomposer.format_telemetry();

    try_send_event(
        &agent.event_tx,
        crate::tui::AgentEvent::SystemUpdate(format!("📊 [SKELEGENT TURN-KIT] {}", telemetry_str)),
    );
    try_send_event(
        &agent.event_tx,
        crate::tui::AgentEvent::PhaseDurations {
            planning_ms: stream.decomposer.planning_duration_ms,
            executing_ms: stream.decomposer.executing_duration_ms,
            verifying_ms: stream.decomposer.verifying_duration_ms,
        },
    );
    tracing::info!("📊 [SKELEGENT TURN-KIT] {}", telemetry_str);

    let _ = agent.save_history();
    agent.overwatch.mark_success();
    try_send_event(
        &agent.event_tx,
        crate::tui::AgentEvent::AgentStateChange("Done".to_string()),
    );
    Ok(())
}

impl Agent {
    pub async fn run(&self, mut initial_user_prompt: String, stop: Arc<AtomicBool>) -> Result<()> {
        match handle_run_slash_command(self, &initial_user_prompt).await {
            SlashCommandOutcome::EarlyExit(res) => return res,
            SlashCommandOutcome::OverridePrompt(new_prompt) => initial_user_prompt = new_prompt,
            SlashCommandOutcome::NotHandled => {}
        }

        if self.planning_enabled {
            let mut p_lock = self.phase.lock();
            if *p_lock == AgentPhase::Testing {
                *p_lock = AgentPhase::Planning;
            }
        }

        self.initialize_session(&initial_user_prompt)?;

        let task_preview = initial_user_prompt.chars().take(200).collect::<String>();
        *self.task_context.lock() = task_preview.clone();
        send_event_async(
            &self.event_tx,
            crate::tui::AgentEvent::TaskUpdate(task_preview),
        )
        .await;

        if let Ok(ollama) = self.get_ollama().await {
            let ping = tokio::time::timeout(
                std::time::Duration::from_secs(2),
                ollama.list_local_models(),
            )
            .await;

            if !matches!(ping, Ok(Ok(_))) {
                send_event_async(
                    &self.event_tx,
                    crate::tui::AgentEvent::SystemUpdate(
                        "⚠️ CRITICAL: Cannot reach Ollama API. Handshake failed.".to_string(),
                    ),
                )
                .await;
                return Err(miette!(
                    "Ollama is not responding. Please ensure the Ollama service is running."
                ));
            }
        }

        try_send_event(
            &self.event_tx,
            crate::tui::AgentEvent::Thinking(Some("Analyzing request...".to_string())),
        );
        try_send_event(
            &self.event_tx,
            crate::tui::AgentEvent::SubagentStatus(Some(
                "⚡ Tempest Engine: Grounding environment and history...".to_string(),
            )),
        );

        execute_agent_stream_loop(self, stop).await
    }

    pub fn build_system_prompt(&self, phase: AgentPhase, model_name: &str) -> String {
        let os_name = match std::env::consts::OS {
            "macos" => "macOS",
            "linux" => "Linux",
            "windows" => "Windows",
            _ => std::env::consts::OS,
        };

        let mut full_system_prompt = crate::prompts::SYSTEM_PROMPT_BASE.replace("{OS}", os_name);
        let phase_instruction = match phase {
            AgentPhase::Planning => crate::prompts::SYSTEM_PROMPT_PLANNING,
            AgentPhase::Execution => crate::prompts::SYSTEM_PROMPT_EXECUTION,
            AgentPhase::Testing => crate::prompts::SYSTEM_PROMPT_TESTING,
        };
        full_system_prompt.push_str("\n\n");
        full_system_prompt.push_str(phase_instruction);

        let cwd_path = std::env::current_dir()
            .map(|p| p.display().to_string())
            .unwrap_or_else(|_| ".".to_string());

        full_system_prompt.push_str(&format!(
            "\n\n### ACTIVE WORKSPACE CONTEXT:\n\
             - **Current Working Directory (CWD)**: `{}`\n\
             - **Execution Scope**: All relative file paths (`.`, `src/`, `Cargo.toml`) resolve directly relative to this workspace.\n\
             - **DO NOT ASK FOR DIRECTORY**: You are ALREADY inside the active project directory (`{}`). Use `run_command` with `\"cwd\": \".\"` or `read_file` with relative paths to inspect immediately.\n",
            cwd_path, cwd_path
        ));
        full_system_prompt.push_str("\n\n[TOOL_SCHEMA_PLACEHOLDER]");

        append_rules_and_role_prompt(self, &mut full_system_prompt);

        if is_reasoning_model_prompt(self, model_name) {
            full_system_prompt.push_str("\n\n[ACTOR PROTOCOL]:\n- You are the ACTOR. Your response MUST start with a `<think>` block.\n- [THOUGHT BOUNDARY]: Your `<think>` block is for internal logic ONLY. Do NOT place tool calls inside thoughts.\n- [TOOL CALL FORMAT]: After `</think>`, explain your action briefly, then output the JSON tool call directly. NEVER use markdown code blocks (```json) for tool calls.\n- [FORMAT]:\n<think>\n[Reasoning]\n</think>\nExplanation text...\n{\"tool\": \"name\", \"arguments\": {}}\n\n- [COLLABORATION]: After performing actions and verifying results, provide a concise summary to the user and ask for the next step in the roadmap.");
            full_system_prompt
                .push_str(&crate::prompts::SYSTEM_PROMPT_TAIL.replace("{OS}", os_name));
        } else {
            full_system_prompt.push_str(
                &crate::prompts::SYSTEM_PROMPT_NON_REASONING_TAIL.replace("{OS}", os_name),
            );
        }

        full_system_prompt
    }

    pub(super) fn initialize_session(&self, initial_user_prompt: &str) -> Result<()> {
        if self.event_tx.lock().is_none() {
            let mut out = std::io::stdout();
            let _ = writeln!(out, "{}", "=".repeat(60).blue());
            let _ = writeln!(
                out,
                "{} {}",
                "🚀".green(),
                "Tempest AI Agent Initialized".bold()
            );
            let _ = writeln!(out, "{} {}", "Model:".blue(), *self.model.lock());
            let _ = writeln!(out, "{}", "=".repeat(60).blue());
        }

        let current_phase = self.phase.lock().clone();
        let current_model = self.model.lock().clone();

        let status = if let Some(planner) = &self.planner_model {
            format!("🤖 Engine: {} | Planner: {}", current_model, planner)
        } else {
            format!("🤖 Engine: {}", current_model)
        };
        try_send_event(
            &self.event_tx,
            crate::tui::AgentEvent::SubagentStatus(Some(status)),
        );

        let full_system_prompt = self.build_system_prompt(current_phase, &current_model);

        {
            let mut h_lock = self.history.lock();
            if let Some(sys_msg) = h_lock.iter_mut().find(|m| m.role == MessageRole::System) {
                *sys_msg = ChatMessage::new(MessageRole::System, full_system_prompt);
            } else {
                h_lock.insert(0, ChatMessage::new(MessageRole::System, full_system_prompt));
            }

            while let Some(last) = h_lock.last() {
                if last.role == MessageRole::User
                    && (last.content.starts_with("ERROR: Tool")
                        || last.content.starts_with("SYSTEM NOTIFICATION:")
                        || last.content.starts_with("BLOCKED:")
                        || last.content.contains("ACTION REQUIRED"))
                {
                    h_lock.pop();
                } else {
                    break;
                }
            }

            h_lock.push(ChatMessage::new(
                MessageRole::User,
                initial_user_prompt.to_string(),
            ));
            self.recent_failures.clear();
        }

        let _ = self.save_history();
        Ok(())
    }

    pub(super) async fn run_sentinel_stage(&self, ctx_limit: u64) -> Result<()> {
        let rep_stack = self.tool_repetition_stack.lock().clone();
        let history = self.history.lock().clone();
        let sentinel = self.sentinel.clone();
        let is_hardcore = self.hardcore_mode.load(std::sync::atomic::Ordering::SeqCst);
        let action_opt = tokio::task::spawn_blocking(move || {
            sentinel.analyze_state(&history, ctx_limit, &rep_stack, is_hardcore)
        })
        .await
        .into_diagnostic()?;

        if let Some(action) = action_opt {
            try_send_event(
                &self.event_tx,
                crate::tui::AgentEvent::SentinelUpdate {
                    active: action.active_sentinels.clone(),
                    log: action.message.clone(),
                },
            );
            if !action.message.is_empty() && self.event_tx.lock().is_some() {
                try_send_event(
                    &self.event_tx,
                    crate::tui::AgentEvent::SystemUpdate(action.message.clone()),
                );
                self.history.lock().push(ChatMessage::new(
                    MessageRole::System,
                    format!("SENTINEL INTERVENTION: {}", action.message),
                ));
            }

            if action.hardcore_kill {
                return Err(miette!("HARDCORE KILL TRIGGERED: {}", action.message));
            }

            if action.needs_compaction {
                compact_agent_history(self, ctx_limit, "Thinking", true).await?;
            }

            if action.needs_privilege {
                self.history.lock().push(ChatMessage::new(
                    MessageRole::System,
                    "⚠️ [SENTINEL]: You are attempting to access a protected area. If this is required, you MUST use 'request_privileges' or prefix the command with sudo.".to_string(),
                ));
            }
        }
        Ok(())
    }

    pub(super) async fn process_tool_feedback_stage(
        &self,
        results: Vec<(String, String, bool)>,
    ) -> Result<()> {
        let mut was_modifying = false;
        for (tool_name, _, is_success) in &results {
            if *is_success
                && let Some(tool) = self.tools.get(tool_name).map(|r| r.value().clone())
                && tool.is_modifying()
            {
                was_modifying = true;
                break;
            }
        }

        if was_modifying {
            self.switch_phase(AgentPhase::Testing).await?;
        }
        let mut detected_loop_key = None;
        let mut feedback_to_apply = Vec::new();

        for (tool_name, result, is_success) in results {
            let (formatted_res, _hud_msg, is_success) = if is_success {
                self.recent_failures.remove(&tool_name);
                self.recent_failures.remove("GENERIC_FILE_NOT_FOUND");

                if result.starts_with("BLOCKED:") {
                    (
                        format!(
                            "SYSTEM NOTIFICATION: TOOL BLOCKED for {}:\n{}\n\nACTION REQUIRED: You MUST propose a plan and ask for approval via 'ask_user' before this tool can be used.",
                            tool_name, result
                        ),
                        format!("🚫 BLOCKED: '{}'", tool_name),
                        true,
                    )
                } else {
                    (result, format!("✅ SUCCESS: '{}'", tool_name), true)
                }
            } else {
                let fail_key = if result.contains("os error 2") || result.contains("No such file") {
                    "GENERIC_FILE_NOT_FOUND".to_string()
                } else {
                    format!(
                        "{}:{}",
                        tool_name,
                        result.chars().take(50).collect::<String>()
                    )
                };

                let count = *self
                    .recent_failures
                    .entry(fail_key.clone())
                    .and_modify(|c| *c += 1)
                    .or_insert(1);
                if count >= 3 {
                    detected_loop_key = Some(fail_key);
                }

                (
                    format!("ERROR: Tool '{}' failed.\nREASON:\n{}", tool_name, result),
                    format!("❌ ERROR: '{}'", tool_name),
                    false,
                )
            };

            feedback_to_apply.push((tool_name, formatted_res, is_success));
        }

        for (tool_name, formatted_res, is_success) in feedback_to_apply {
            let _ = self.send_tool_feedback(&tool_name, &formatted_res, is_success);
        }

        if let Some(key) = detected_loop_key {
            let mut h_lock = self.history.lock();
            h_lock.push(ChatMessage::new(
                MessageRole::System,
                format!(
                    "\n\n⚠️ [SENTINEL REORIENTATION DIRECTIVE]: You are looping on '{}'. I am forcing a state-synchronization check of the CURRENT WORKING DIRECTORY.",
                    key
                ),
            ));

            if let Ok(entries) = std::fs::read_dir(".") {
                let files: Vec<_> = entries
                    .flatten()
                    .map(|e| e.file_name().to_string_lossy().to_string())
                    .collect();
                h_lock.push(ChatMessage::new(
                    MessageRole::System,
                    format!(
                        "SYSTEM NOTIFICATION: This is an automated forced-sync of your CURRENT WORKING DIRECTORY (it is not a message from the user).\n\nCONTENTS:\n- {}",
                        files.join("\n- ")
                    ),
                ));
            }
            self.recent_failures.clear();
        }

        let _ = self.save_history();
        Ok(())
    }
}
