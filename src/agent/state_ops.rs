// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use super::types::*;
use crate::inference::{AgentMode, Backend, SamplingConfig};
use dashmap::DashMap;
use miette::IntoDiagnostic;
use miette::Result;
use ollama_rs::generation::chat::{ChatMessage, MessageRole};
use ollama_rs::models::ModelOptions;
use std::sync::Arc;

async fn invoke_consolidation_model(agent: &Agent, prompt: String) -> Option<String> {
    match &*agent.backend.read().await {
        Backend::Ollama(ollama, _) => {
            let options = ModelOptions::default()
                .temperature(0.1)
                .top_p(0.9)
                .repeat_penalty(1.1)
                .num_ctx(4096);
            let mut coordinator =
                ollama_rs::coordinator::Coordinator::new(ollama.clone(), agent.get_model(), vec![])
                    .options(options);

            let chat_fut = coordinator.chat(vec![ChatMessage::new(MessageRole::User, prompt)]);
            match tokio::time::timeout(tokio::time::Duration::from_secs(45), chat_fut).await {
                Ok(Ok(response)) => Some(response.message.content),
                _ => None,
            }
        }
        backend => {
            let sampling = SamplingConfig {
                temperature: 0.1,
                top_p: 0.9,
                repeat_penalty: 1.1,
                context_size: 4096,
            };
            let stop = Arc::new(std::sync::atomic::AtomicBool::new(false));
            let event_tx = Arc::new(parking_lot::Mutex::new(None));
            let chat_fut = backend.stream_chat(crate::inference::ChatRequest {
                model: agent.get_model(),
                history: vec![ChatMessage::new(MessageRole::User, prompt)],
                sampling,
                event_tx,
                stop,
                system_prompt: String::new(),
                on_tool_call: None,
                tool_registry: None,
            });
            match tokio::time::timeout(tokio::time::Duration::from_secs(45), chat_fut).await {
                Ok(Ok(response)) => Some(response.content),
                _ => None,
            }
        }
    }
}

fn demangle_tool_name(name: &str) -> Option<String> {
    name.strip_prefix("__idx_")
        .and_then(|stripped| stripped.split_once("__"))
        .map(|(_, actual)| actual.to_string())
}

fn demangle_raw_history_vec(raw_history_vec: &mut [serde_json::Value]) {
    for msg_val in raw_history_vec {
        let role = msg_val.get("role").and_then(|r| r.as_str());
        if role == Some("assistant") {
            if let Some(tool_calls) = msg_val
                .get_mut("tool_calls")
                .and_then(|tc| tc.as_array_mut())
            {
                for tc in tool_calls {
                    if let Some(func) = tc.get_mut("function").and_then(|f| f.as_object_mut())
                        && let Some(name_val) = func.get_mut("name")
                        && let Some(actual) = name_val.as_str().and_then(demangle_tool_name)
                    {
                        *name_val = serde_json::Value::String(actual);
                    }
                }
            }
        } else if role == Some("tool")
            && let Some(name_val) = msg_val.get_mut("name")
            && let Some(actual) = name_val.as_str().and_then(demangle_tool_name)
        {
            *name_val = serde_json::Value::String(actual);
        }
    }
}

fn build_state_banner(agent: &Agent) -> String {
    let is_planning = *agent.planning_mode.lock();
    let mode_str = if is_planning {
        "PLANNING PHASE (Architectural research & strategy)"
    } else {
        "EXECUTION PHASE (Implementation & active engineering)"
    };

    let mut competency_warnings = Vec::new();
    for item in agent.tool_stats.iter() {
        let (name, (s, f)) = (item.key(), item.value());
        let total = s + f;
        if total >= 3 && *f > *s {
            competency_warnings.push(format!(
                "- {}: High failure rate ({}/{} failed). REASON: Likely incorrect arguments or path assumptions. BE MORE PRECISE.",
                name, f, total
            ));
        }
    }

    let competency_str = if competency_warnings.is_empty() {
        String::new()
    } else {
        format!(
            "\n### COMPETENCY WARNINGS ###\n{}\n",
            competency_warnings.join("\n")
        )
    };

    let whisperer_str = if agent.mode == AgentMode::MLX {
        "\n\n⚠️ MISSION ARCHITECTURE: You are the ACTOR. The User is your COLLABORATOR.
DELIVERY PROTOCOL: All project code and technical changes must be delivered via tools (`write_file`, `patch_file`). Raw markdown code blocks are for demonstration only.
STATUS REPORTING: You are expected to provide concise, technical updates on your progress in the chat. Explain what you've done and what you intend to verify next.
VERIFICATION CYCLE: No task is complete until verified. Use `read_file` or `run_command` to confirm your modifications before reporting success."
    } else {
        ""
    };

    let hardcore_str = if agent
        .hardcore_mode
        .load(std::sync::atomic::Ordering::SeqCst)
    {
        "\n\n[HARDCORE MODE ACTIVE]: STRICT EXECUTION ONLY. DO NOT use conversational filler, apologies, or pleasantries. Output ONLY raw technical data, code diffs, and tool calls. Any conversational deviation will result in immediate termination."
    } else {
        ""
    };

    format!(
        "[STATE] {} | DIRECTIVE: AUTONOMY ENGAGED. Focus on tool-driven execution and technical reporting.{} | ADVISORY: Verify all path assumptions and results before proceeding.{}{}",
        mode_str.to_uppercase(),
        competency_str,
        whisperer_str,
        hardcore_str
    )
}

fn prune_dashmap_excess<V>(map: &DashMap<String, V>, max_entries: usize) {
    if map.len() > max_entries {
        let to_remove: Vec<String> = map
            .iter()
            .take(map.len() - max_entries + 10)
            .map(|entry| entry.key().clone())
            .collect();
        for key in to_remove {
            map.remove(&key);
        }
    }
}

impl Agent {
    pub fn get_tools(&self) -> &DashMap<String, Arc<dyn crate::tools::AgentTool>> {
        &self.tools
    }

    pub async fn consolidate_memories(&self) -> Result<String> {
        let records = {
            let store = self.memory_store.lock();
            store.list_all()?
        };

        if records.len() < 5 {
            return Ok("No need to dream yet. Long-term memory is clean and compact.".to_string());
        }

        let mut text_list = String::new();
        for (i, r) in records.iter().enumerate() {
            text_list.push_str(&format!(
                "{}. Topic: \"{}\" | Tags: \"{}\" | Fact: \"{}\"\n",
                i + 1,
                r.topic,
                r.tags.as_deref().unwrap_or("none"),
                r.content
            ));
        }

        let prompt = format!(
            "### TASK: LONG-TERM MEMORY CONSOLIDATION\n\
             You are the agent's subconscious mind, running during sleep/dreaming phase.\n\
             Consolidate the following facts. Merge overlapping facts, remove obsolete/redundant information, and compile a clean, unified list.\n\n\
             ### RULES:\n\
             1. Output MUST be a valid JSON array of objects, with NO surrounding text, markdown blocks, or preamble.\n\
             2. Output format:\n\
                [\n\
                  {{\n\
                    \"topic\": \"concise category or topic name\",\n\
                    \"tags\": [\"tag1\", \"tag2\"],\n\
                    \"fact\": \"synthesized fact statement\"\n\
                  }}\n\
                ]\n\n\
             ### CURRENT FACTS:\n{}",
            text_list
        );

        let response_text = invoke_consolidation_model(self, prompt)
            .await
            .ok_or_else(|| {
                miette::miette!("Memory consolidation model invocation timed out or failed")
            })?;

        let clean_json = response_text
            .trim()
            .strip_prefix("```json")
            .unwrap_or(&response_text)
            .strip_suffix("```")
            .unwrap_or(&response_text)
            .trim();

        #[derive(serde::Deserialize)]
        struct ConsFact {
            topic: String,
            tags: Vec<String>,
            fact: String,
        }

        let consolidated: Vec<ConsFact> = serde_json::from_str(clean_json).map_err(|e| {
            miette::miette!(
                "Failed to parse consolidated memory JSON: {}. Raw response: {}",
                e,
                response_text
            )
        })?;

        let repopulate_records: Vec<_> = consolidated
            .into_iter()
            .map(|item| (item.topic, item.fact, Some(item.tags)))
            .collect();

        let original_count = records.len();
        let new_count = repopulate_records.len();

        self.memory_store
            .lock()
            .clear_and_repopulate(repopulate_records)?;

        Ok(format!(
            "Memory consolidation complete (dreamed {} facts down to {} facts).",
            original_count, new_count
        ))
    }

    pub(super) fn inject_state_context(&self) {
        let state_msg = build_state_banner(self);
        let mut h_lock = self.history.lock();

        if let Some(sys_msg) = h_lock.iter_mut().find(|m| m.role == MessageRole::System) {
            let mut content = sys_msg.content.clone();
            if let Some(state_start) = content.find("[STATE]") {
                if let Some(state_end) = content.get(state_start..).and_then(|s| s.find('\n')) {
                    content.replace_range(state_start..state_start + state_end + 1, "");
                } else {
                    content.replace_range(state_start.., "");
                }
            }
            sys_msg.content = format!("{}\n\n{}", state_msg, content.trim());
        } else {
            h_lock.insert(0, ChatMessage::new(MessageRole::System, state_msg));
        }
    }

    pub async fn switch_phase(&self, new_phase: AgentPhase) -> Result<()> {
        let old_desc = {
            let mut p_lock = self.phase.lock();
            if *p_lock == new_phase {
                return Ok(());
            }
            let old = p_lock.description();
            *p_lock = new_phase.clone();
            old
        };

        #[cfg(target_os = "macos")]
        let is_not_mlx = !matches!(&*self.backend.read().await, Backend::MLX { .. });
        #[cfg(not(target_os = "macos"))]
        let is_not_mlx = true;

        if is_not_mlx {
            let is_ollama = matches!(self.backend.read().await.mode(), AgentMode::Ollama);
            if is_ollama && !self.vram_time_sharing {
                *self.model.lock() = new_phase.default_model();
            }
        }

        try_send_event(
            &self.event_tx,
            crate::tui::AgentEvent::SystemUpdate(format!(
                "🔄 Switched from {} -> {}",
                old_desc,
                new_phase.description()
            )),
        );
        let _ = self.save_history();
        Ok(())
    }

    pub fn load_history(&self) -> Result<()> {
        let scope = layer0::effect::Scope::Session(layer0::id::SessionId::new(&self.session_id));

        let history_value = tokio::task::block_in_place(|| {
            tokio::runtime::Handle::current()
                .block_on(async { self.state_store.read(&scope, "history").await })
        })
        .map_err(|e| miette::miette!("Failed to read state: {:?}", e))?;

        if let Some(val) = history_value
            && let Ok(mut history) = serde_json::from_value::<Vec<ChatMessage>>(val)
        {
            while let Some(last) = history.last() {
                if last.role == MessageRole::Assistant && !last.tool_calls.is_empty() {
                    history.pop();
                } else {
                    break;
                }
            }

            for msg in &mut history {
                for call in &mut msg.tool_calls {
                    if let Some(actual) = demangle_tool_name(&call.function.name) {
                        call.function.name = actual;
                    }
                }
            }

            let mut h_lock = self.history.lock();
            for msg in history {
                if msg.role != MessageRole::System {
                    h_lock.push(msg);
                }
            }
        }

        let raw_value = tokio::task::block_in_place(|| {
            tokio::runtime::Handle::current()
                .block_on(async { self.state_store.read(&scope, "raw_history").await })
        })
        .map_err(|e| miette::miette!("Failed to read raw state: {:?}", e))?;

        if let Some(val) = raw_value
            && let Ok(mut raw_history_vec) = serde_json::from_value::<Vec<serde_json::Value>>(val)
        {
            demangle_raw_history_vec(&mut raw_history_vec);
            if let Some(raw_hist_arc) = self.backend.try_read().ok().and_then(|b| b.raw_history()) {
                *raw_hist_arc.lock() = raw_history_vec;
            }
        }

        Ok(())
    }

    pub fn set_safe_mode(&self, enabled: bool) {
        self.safe_mode
            .store(enabled, std::sync::atomic::Ordering::SeqCst);
    }

    pub fn resume_session(&self) -> Result<()> {
        let history_len = self.history.lock().len();
        if history_len > 0 {
            let cwd = std::env::current_dir().unwrap_or_default();
            let mut recent_files = Vec::new();

            if let Ok(entries) = std::fs::read_dir(&cwd) {
                let mut files: Vec<_> = entries
                    .filter_map(|e| e.ok())
                    .filter(|e| e.file_type().map(|ft| ft.is_file()).unwrap_or(false))
                    .filter(|e| {
                        let name = e.file_name().to_string_lossy().to_string();
                        !name.starts_with('.') && name != "Cargo.lock" && name != "history.json"
                    })
                    .collect();

                files.sort_by_key(|e| e.metadata().and_then(|m| m.modified()).ok());
                files.reverse();

                for entry in files.iter().take(5) {
                    recent_files.push(entry.file_name().to_string_lossy().into_owned());
                }
            }

            let recent_str = if recent_files.is_empty() {
                "No recent files detected.".to_string()
            } else {
                recent_files.join(", ")
            };

            let pulse = format!(
                "🔄 [SESSION RESUME]: You are continuing a previous session.\n\
                 - Current Working Directory: {}\n\
                 - Recent Files in Workspace: {}\n\n\
                 Please briefly acknowledge that you've resumed the context and are ready to continue.",
                cwd.display(),
                recent_str
            );

            self.history
                .lock()
                .push(ChatMessage::new(MessageRole::System, pulse));
            try_send_event(
                &self.event_tx,
                crate::tui::AgentEvent::SystemUpdate(
                    "✨ Session Resumed: Environment grounded.".to_string(),
                ),
            );
        }
        Ok(())
    }

    pub fn save_history(&self) -> Result<()> {
        let history = self.history.lock();
        let scope = layer0::effect::Scope::Session(layer0::id::SessionId::new(&self.session_id));
        let val = serde_json::to_value(&*history).into_diagnostic()?;

        tokio::task::block_in_place(|| {
            tokio::runtime::Handle::current()
                .block_on(async { self.state_store.write(&scope, "history", val).await })
        })
        .map_err(|e| miette::miette!("Failed to write state: {:?}", e))?;

        if let Some(raw_hist_arc) = self.backend.try_read().ok().and_then(|b| b.raw_history()) {
            let raw_hist = raw_hist_arc.lock();
            let raw_val = serde_json::to_value(&*raw_hist).into_diagnostic()?;
            tokio::task::block_in_place(|| {
                tokio::runtime::Handle::current().block_on(async {
                    self.state_store.write(&scope, "raw_history", raw_val).await
                })
            })
            .map_err(|e| miette::miette!("Failed to write raw state: {:?}", e))?;
        }

        Ok(())
    }

    pub fn clear_history(&self) {
        self.history.lock().clear();
        let _ = std::fs::remove_file(&self.history_path);
        let _ = std::fs::remove_file(".tempest_atlas.md");
    }

    pub(super) fn prune_tracking_maps(&self) {
        const MAX_RECENT_FAILURES: usize = 50;
        const MAX_RECENT_CALLS: usize = 100;
        const MAX_TOOL_STATS: usize = 100;

        prune_dashmap_excess(&self.recent_failures, MAX_RECENT_FAILURES);
        prune_dashmap_excess(&self.recent_tool_calls, MAX_RECENT_CALLS);

        if self.tool_stats.len() > MAX_TOOL_STATS {
            let mut stats: Vec<_> = self
                .tool_stats
                .iter()
                .map(|entry| (entry.key().clone(), *entry.value()))
                .collect();
            stats.sort_by_key(|entry| std::cmp::Reverse(entry.1.0));
            let to_remove: Vec<String> = stats
                .into_iter()
                .skip(MAX_TOOL_STATS - 10)
                .map(|(k, _)| k)
                .collect();
            for key in to_remove {
                self.tool_stats.remove(&key);
            }
        }
    }

    /// Explicitly unload all loaded models from Ollama's memory (GPU) by sending a request with keep_alive: 0.
    pub async fn shutdown(&self) {
        let backend = self.backend.read().await;

        let mut models = std::collections::HashSet::new();
        models.insert(self.model.lock().clone());
        if let Some(planner) = &self.planner_model {
            models.insert(planner.clone());
        }
        if let Some(executor) = &self.executor_model {
            models.insert(executor.clone());
        }
        if let Some(verifier) = &self.verifier_model {
            models.insert(verifier.clone());
        }
        if !self.sub_agent_model.is_empty() {
            models.insert(self.sub_agent_model.clone());
        }
        if !self.embedding_model.is_empty() {
            models.insert(self.embedding_model.clone());
        }

        for model in models {
            if !model.is_empty() {
                backend.shutdown(model).await;
            }
        }
    }
}
