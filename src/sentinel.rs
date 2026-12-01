use crate::context_manager;
use ollama_rs::generation::chat::ChatMessage;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SentinelAction {
    pub message: String,
    pub needs_compaction: bool,
    pub needs_privilege: bool,
    pub hardcore_kill: bool,
    pub active_sentinels: Vec<String>,
}

use sysinfo::Components;

use std::sync::Mutex;

#[derive(Debug)]
pub struct SentinelState {
    pub last_error_count: Option<usize>,
    pub stagnation_counter: usize,
    pub components: Components,
}

pub struct SentinelManager {
    pub state: Mutex<SentinelState>,
}

impl Clone for SentinelManager {
    fn clone(&self) -> Self {
        let state = self.state.lock().unwrap_or_else(|e| e.into_inner());
        Self {
            state: Mutex::new(SentinelState {
                last_error_count: state.last_error_count,
                stagnation_counter: state.stagnation_counter,
                components: Components::new(),
            }),
        }
    }
}

impl Default for SentinelManager {
    fn default() -> Self {
        Self::new()
    }
}

impl SentinelManager {
    pub fn new() -> Self {
        Self {
            state: Mutex::new(SentinelState {
                last_error_count: None,
                stagnation_counter: 0,
                components: Components::new_with_refreshed_list(),
            }),
        }
    }

    /// Analyzes the current state and returns an action.
    /// Now always returns Some to ensure the TUI HUD stays populated.
    pub fn analyze_state(
        &self,
        messages: &[ChatMessage],
        ctx_limit: u64,
        repetition_stack: &[(String, String, Option<String>)],
        is_hardcore: bool,
    ) -> Option<SentinelAction> {
        let mut action = SentinelAction {
            message: String::new(),
            needs_compaction: false,
            needs_privilege: false,
            hardcore_kill: false,
            active_sentinels: vec![
                "Context Runway".into(),
                "Privilege Escalator".into(),
                "Compiler Guard".into(),
                "Build Watcher".into(),
                "Thermal Guard".into(),
                "Code Guard".into(),
                "Hallucination Guard".into(),
                "File I/O Overwatch".into(),
                "Fake Result Guard".into(),
                "Post-Edit Verifier".into(),
            ],
        };

        check_repetition_and_redundancy(repetition_stack, is_hardcore, &mut action);

        let threshold = if is_hardcore { 0.40 } else { 0.75 };
        if context_manager::needs_compaction(messages, (ctx_limit as f64 * threshold) as u64) {
            action.message.push_str(&format!(
                "⚠️ [SENTINEL - CONTEXT RUNWAY]: History is >{}% full. Automatic compaction recommended.\n",
                (threshold * 100.0) as u32
            ));
            action.needs_compaction = true;
        }

        if let Some(last_msg) = messages.last() {
            let content = last_msg.content.to_lowercase();
            check_privilege_and_hallucinations(last_msg, &content, is_hardcore, &mut action);
            self.check_compiler_guard(last_msg, is_hardcore, &mut action);
            check_build_watcher(last_msg, &mut action);
            check_code_guard(last_msg, is_hardcore, &mut action);
        }

        self.check_thermal_guard(&mut action);

        // Always return the action to keep TUI HUD active
        Some(action)
    }

    fn check_compiler_guard(
        &self,
        last_msg: &ChatMessage,
        is_hardcore: bool,
        action: &mut SentinelAction,
    ) {
        let error_count =
            last_msg.content.matches("error:").count() + last_msg.content.matches("error[").count();
        if error_count > 0 {
            let mut state = self.state.lock().unwrap_or_else(|e| e.into_inner());
            if let Some(last_count) = state.last_error_count {
                if error_count >= last_count {
                    state.stagnation_counter += 1;
                } else {
                    state.stagnation_counter = 0;
                }
            }
            state.last_error_count = Some(error_count);

            let stagnation_threshold = if is_hardcore { 1 } else { 3 };
            if state.stagnation_counter >= stagnation_threshold {
                action.message.push_str(&format!(
                    "⚠️ [SENTINEL - COMPILER GUARD]: Build is STAGNANT ({} errors).\n",
                    error_count
                ));
                if is_hardcore {
                    action.hardcore_kill = true;
                }
                state.stagnation_counter = 0;
            }
        } else if last_msg.content.contains("FINISHED") || last_msg.content.contains("COMPLETED") {
            let mut state = self.state.lock().unwrap_or_else(|e| e.into_inner());
            state.last_error_count = None;
            state.stagnation_counter = 0;
        }
    }

    fn check_thermal_guard(&self, action: &mut SentinelAction) {
        if let Ok(mut state) = self.state.try_lock() {
            // Only refresh sensors every 10 turns to avoid blocking UI/Engine
            state.stagnation_counter += 1;
            if state.stagnation_counter > 0 && state.stagnation_counter % 10 == 0 {
                state.components.refresh(true);
                for comp in &state.components {
                    let temp = comp.temperature().unwrap_or(0.0);
                    if temp > 80.0 {
                        action.message.push_str(&format!(
                            "⚠️ [SENTINEL - THERMAL GUARD]: {} is HOT ({:.1}°C).\n",
                            comp.label(),
                            temp
                        ));
                        break;
                    }
                }
            }
        }
    }
}

fn check_repetition_and_redundancy(
    repetition_stack: &[(String, String, Option<String>)],
    is_hardcore: bool,
    action: &mut SentinelAction,
) {
    let Some(last) = repetition_stack.last() else {
        return;
    };

    if let [.., prev2, prev1, _] = repetition_stack
        && last == prev1
        && last == prev2
    {
        action.message.push_str(&format!(
            "⚠️ [SENTINEL - REPETITION]: You have called '{}' with the same arguments 3 times in a row. YOU ARE LOOPING.\n",
            last.0
        ));
        if is_hardcore {
            action.hardcore_kill = true;
        }
    }

    if repetition_stack.len() >= 2 {
        for prev in repetition_stack.iter().take(repetition_stack.len() - 1) {
            if prev.0 == last.0
                && prev.1 == last.1
                && prev.2.is_some()
                && (last.0 == "read_file" || last.0 == "search_files" || last.0 == "ls")
            {
                action.message.push_str(&format!(
                    "⚠️ [SENTINEL - REDUNDANCY]: You already successfully called '{}' with these arguments in this session. CHECK YOUR CONTEXT.\n",
                    last.0
                ));
                if is_hardcore {
                    action.hardcore_kill = true;
                }
                break;
            }
        }
    }
}

fn check_privilege_and_hallucinations(
    last_msg: &ChatMessage,
    content_lower: &str,
    is_hardcore: bool,
    action: &mut SentinelAction,
) {
    if content_lower.contains("permission denied")
        || content_lower.contains("eacces")
        || content_lower.contains("operation not permitted")
    {
        action.message.push_str(
            "⚠️ [SENTINEL - PRIVILEGE ESCALATION]: Access error detected. Use 'request_privileges'.\n",
        );
        action.needs_privilege = true;
    }

    if last_msg.role == ollama_rs::generation::chat::MessageRole::Assistant {
        if content_lower.contains("tool not found in registry")
            || content_lower.contains("hallucinated a capability")
        {
            action.message.push_str(
                "⚠️ [SENTINEL - HALLUCINATION GUARD]: Tool hallucination detected. Model is inventing tools.\n",
            );
            if is_hardcore {
                action.hardcore_kill = true;
            }
        }
        if content_lower.contains("=== system observation ===")
            || content_lower.contains("=== system error ===")
            || content_lower.contains("=== tool result ===")
        {
            action.message.push_str(
                "⚠️ [SENTINEL - HALLUCINATION GUARD]: Faked tool output detected. Assistant is pretending to be the system.\n",
            );
            if is_hardcore {
                action.hardcore_kill = true;
            }
        }
    }
}

fn check_build_watcher(last_msg: &ChatMessage, action: &mut SentinelAction) {
    if !(last_msg.content.contains("running data_analysis_test")
        || last_msg.content.contains("cargo test")
        || last_msg.content.contains("run_tests"))
    {
        return;
    }
    let Ok(src_meta) = std::fs::metadata("src") else {
        return;
    };
    let src_time = src_meta
        .modified()
        .unwrap_or(std::time::SystemTime::UNIX_EPOCH);
    let bins = [
        "target/debug/tempest_ai",
        "target/release/tempest_ai",
        "target/debug/test_bin",
    ];
    for bin in bins {
        if let Ok(bin_meta) = std::fs::metadata(bin)
            && src_time
                > bin_meta
                    .modified()
                    .unwrap_or(std::time::SystemTime::UNIX_EPOCH)
        {
            action.message.push_str(
                "⚠️ [SENTINEL - BUILD WATCHER]: You are running tests against STALE code.\n",
            );
        }
    }
}

fn check_code_guard(last_msg: &ChatMessage, is_hardcore: bool, action: &mut SentinelAction) {
    if last_msg.role != ollama_rs::generation::chat::MessageRole::Assistant {
        return;
    }
    let has_code = last_msg.content.contains("```")
        || last_msg.content.contains("pub fn")
        || last_msg.content.contains("import ");
    let has_explicit_thought = last_msg.content.contains("THOUGHT:")
        || last_msg.content.to_lowercase().contains("<think>");
    let has_metadata_thought = last_msg.thinking.as_ref().is_some_and(|t| !t.is_empty());

    if has_code && !has_explicit_thought && !has_metadata_thought {
        action.message.push_str(
            "⚠️ [SENTINEL - CODE GUARD]: Raw code dump detected without thinking phase.\n",
        );
        if is_hardcore {
            action.hardcore_kill = true;
        }
    }
}
