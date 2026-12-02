// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use super::types::*;
use crate::inference::{AgentMode, SamplingConfig};
use miette::{Result, miette};
use ollama_rs::generation::chat::{ChatMessage, MessageRole};
use ollama_rs::generation::tools::{ToolCall, ToolInfo};
use std::io::Write;
use std::sync::Arc;
use std::sync::atomic::AtomicBool;

type MidStreamExecResults = Arc<parking_lot::Mutex<Vec<(ToolCall, (String, String, bool))>>>;

fn resolve_turn_model(agent: &Agent, mode: AgentMode, phase: &AgentPhase) -> String {
    if (agent.vram_time_sharing && mode == AgentMode::Ollama) || mode != AgentMode::Ollama {
        agent.model.lock().clone()
    } else {
        match phase {
            AgentPhase::Planning => agent
                .planner_model
                .clone()
                .unwrap_or_else(|| agent.model.lock().clone()),
            AgentPhase::Execution => agent
                .executor_model
                .clone()
                .unwrap_or_else(|| agent.model.lock().clone()),
            AgentPhase::Testing => agent
                .verifier_model
                .clone()
                .unwrap_or_else(|| agent.model.lock().clone()),
        }
    }
}

fn select_turn_sampling(agent: &Agent, is_planning: bool, is_mlx: bool) -> SamplingConfig {
    let (mlx_t, std_t, default_t, mlx_p, std_p, default_p, mlx_r, std_r, default_r, default_ctx) =
        if is_planning {
            (
                agent.mlx_temp_planning,
                agent.temp_planning,
                0.6,
                agent.mlx_top_p_planning,
                agent.top_p_planning,
                0.95,
                agent.mlx_repeat_penalty_planning,
                agent.repeat_penalty_planning,
                1.1,
                agent.ctx_planning,
            )
        } else {
            (
                agent.mlx_temp_execution,
                agent.temp_execution,
                0.2,
                agent.mlx_top_p_execution,
                agent.top_p_execution,
                0.9,
                agent.mlx_repeat_penalty_execution,
                agent.repeat_penalty_execution,
                1.05,
                agent.ctx_execution,
            )
        };

    SamplingConfig {
        temperature: (*agent.temp_override.lock()).unwrap_or(if is_mlx {
            mlx_t.unwrap_or(default_t)
        } else {
            std_t
        }),
        top_p: if is_mlx {
            mlx_p.unwrap_or(default_p)
        } else {
            std_p
        },
        repeat_penalty: if is_mlx {
            mlx_r.unwrap_or(default_r)
        } else {
            std_r
        },
        context_size: (*agent.ctx_override.lock()).unwrap_or(default_ctx),
    }
}

async fn apply_context_runway(
    agent: &Agent,
    mut history_snapshot: Vec<ChatMessage>,
) -> Vec<ChatMessage> {
    let ctx_limit = agent.calculate_optimal_ctx().await;
    let used = crate::context_manager::estimate_tokens(&history_snapshot);

    try_send_event(
        &agent.event_tx,
        crate::tui::AgentEvent::ContextStatus {
            used,
            total: ctx_limit,
            kv_cache_hit_pct: None,
        },
    );

    let mut skg_ctx = skg_context_engine::Context::new();
    skg_ctx.messages = crate::context_manager::to_layer0_messages(&history_snapshot);
    skg_ctx
        .extensions
        .insert(crate::context_manager::ContextLimit(ctx_limit as usize));
    skg_ctx.add_rule(skg_context_engine::Rule::when(
        "Context Runway Monitor",
        100,
        |_| true,
        crate::context_manager::RunwayReportOp,
    ));

    struct NoOp;
    #[async_trait::async_trait]
    impl skg_context_engine::ContextOp for NoOp {
        type Output = ();
        async fn execute(
            &self,
            _ctx: &mut skg_context_engine::Context,
        ) -> std::result::Result<(), skg_context_engine::EngineError> {
            Ok(())
        }
    }

    if skg_ctx.run(NoOp).await.is_ok() {
        history_snapshot = crate::context_manager::to_chat_messages(&skg_ctx.messages);
    }
    history_snapshot
}

async fn resolve_and_inject_tools(
    agent: &Agent,
    final_history: &mut [ChatMessage],
) -> Vec<ToolInfo> {
    let user_prompt_for_rag = final_history
        .iter()
        .rev()
        .find(|m| m.role == MessageRole::User)
        .map(|m| m.content.clone())
        .unwrap_or_default();

    let (dynamic_tool_registry, tool_rag_log) = match agent
        .tool_rag_index
        .read()
        .await
        .resolve(&user_prompt_for_rag, &*agent.backend.read().await, None)
        .await
    {
        Ok((tools, log)) => (tools, log),
        Err(e) => {
            try_send_event(
                &agent.event_tx,
                crate::tui::AgentEvent::SystemUpdate(format!(
                    "⚠️ [TOOL RAG]: Resolution failed ({}), using core tools fallback",
                    e
                )),
            );
            (
                agent.tool_rag_index.read().await.always_on_tools(),
                Vec::new(),
            )
        }
    };

    let rag_tools_str: Vec<String> = tool_rag_log
        .iter()
        .map(|(name, sim)| format!("{} ({:.2})", name, sim))
        .collect();
    let always_on_str = crate::tool_rag::ALWAYS_ON_TOOLS.join(", ");
    try_send_event(
        &agent.event_tx,
        crate::tui::AgentEvent::SystemUpdate(format!(
            "🎯 [TOOL RAG]: {} tools selected | RAG: [{}] | Always-on: [{}]",
            dynamic_tool_registry.len(),
            rag_tools_str.join(", "),
            always_on_str,
        )),
    );

    let supports_native_tools = agent.backend.read().await.supports_tools();
    if let Some(sys_msg) = final_history
        .iter_mut()
        .find(|m| m.role == MessageRole::System)
    {
        if supports_native_tools {
            sys_msg.content = sys_msg.content.replace("[TOOL_SCHEMA_PLACEHOLDER]", "");
        } else if let Ok(schema_json) = serde_json::to_string(&dynamic_tool_registry) {
            sys_msg.content = sys_msg.content.replace(
                "[TOOL_SCHEMA_PLACEHOLDER]",
                &format!("\n\n[TOOL SCHEMA]\n{}", schema_json),
            );
        }
    }
    dynamic_tool_registry
}

async fn inject_editor_and_memory_context(
    agent: &Agent,
    final_history: &mut Vec<ChatMessage>,
) -> Result<()> {
    if let Some(ctx) = agent.editor_context.lock().as_ref() {
        let visible_code = ctx
            .get("visible_code")
            .and_then(|v| v.as_str())
            .unwrap_or("");
        if !visible_code.is_empty()
            && let Some(last_user_msg) = final_history
                .iter_mut()
                .rev()
                .find(|m| m.role == MessageRole::User)
        {
            let file_name = ctx
                .get("file_name")
                .and_then(|v| v.as_str())
                .unwrap_or("unknown");
            let file_path = ctx.get("file_path").and_then(|v| v.as_str()).unwrap_or("");
            let language = ctx
                .get("language_id")
                .and_then(|v| v.as_str())
                .unwrap_or("text");
            let has_selection = ctx
                .get("has_selection")
                .and_then(|v| v.as_bool())
                .unwrap_or(false);
            let cursor_line = ctx.get("cursor_line").and_then(|v| v.as_u64()).unwrap_or(0);
            let lines_count = visible_code.lines().count();

            let context_prefix = crate::templates::render_editor_context(
                file_name,
                file_path,
                language,
                cursor_line,
                has_selection,
                lines_count,
                visible_code,
            )
            .map_err(|e| miette!("Failed to render editor context template: {}", e))?;

            if !last_user_msg.content.contains("[EDITOR]") {
                last_user_msg.content =
                    format!("{} [USER] {}", context_prefix, last_user_msg.content);
            }
        }
    }

    let last_user_content = final_history
        .iter()
        .rev()
        .find(|m| m.role == MessageRole::User)
        .map(|m| m.content.clone());

    if let Some(query_text) = last_user_content
        && let Ok(query_vec) = agent
            .backend
            .read()
            .await
            .generate_embeddings(&query_text)
            .await
    {
        let hits = agent.vector_brain.lock().search(&query_vec, 3);
        let mut retrieved_memories = Vec::new();
        for (entry, sim) in hits {
            if entry.source == "context_compaction" && sim >= 0.70 {
                retrieved_memories.push(entry.text);
            }
        }
        if !retrieved_memories.is_empty() {
            let injection = crate::templates::render_historical_context(&retrieved_memories)
                .map_err(|e| miette!("Failed to render historical context template: {}", e))?;
            if let Some(pos) = final_history
                .iter()
                .rposition(|m| m.role == MessageRole::User)
            {
                final_history.insert(pos, ChatMessage::new(MessageRole::System, injection));
            }
        }
    }

    Ok(())
}

fn spawn_mid_stream_tool_task(
    agent: &Agent,
    mut tool_rx: tokio::sync::mpsc::UnboundedReceiver<ToolCall>,
    executed_mid_stream: MidStreamExecResults,
) -> tokio::task::JoinHandle<()> {
    let agent_for_task = agent.clone();
    tokio::spawn(async move {
        let mut join_set = tokio::task::JoinSet::new();
        while let Some(call) = tool_rx.recv().await {
            let agent_clone = agent_for_task.clone();
            let call_clone = call.clone();
            join_set.spawn(async move {
                let res = agent_clone.process_single_tool_call(call, false).await;
                (call_clone, res)
            });
        }
        while let Some(res) = join_set.join_next().await {
            if let Ok(r) = res {
                executed_mid_stream.lock().push(r);
            }
        }
    })
}

async fn record_and_build_planner_output(
    agent: &Agent,
    output: crate::inference::InferenceOutput,
    input_tokens: usize,
    executed_mid_stream: MidStreamExecResults,
) -> PlannerOutput {
    let output_tokens = crate::context_manager::count_tokens(&output.content)
        + crate::context_manager::count_tokens(&output.reasoning);
    agent.total_tokens.fetch_add(
        (input_tokens + output_tokens) as u64,
        std::sync::atomic::Ordering::Relaxed,
    );

    let full_content = output.content;
    let reasoning_content = output.reasoning;
    let native_tool_calls = output.native_tool_calls;

    send_event_async(
        &agent.event_tx,
        crate::tui::AgentEvent::StreamToken(String::new()),
    )
    .await;
    if agent.event_tx.lock().is_none() {
        let _ = writeln!(std::io::stdout());
    }

    if !full_content.trim().is_empty()
        || !native_tool_calls.is_empty()
        || !reasoning_content.is_empty()
    {
        let mut stored_content = full_content.clone();
        if !native_tool_calls.is_empty() && stored_content.is_empty() {
            stored_content = "<think>I am executing a structural tool call.</think>".to_string();
            try_send_event(
                &agent.event_tx,
                crate::tui::AgentEvent::SystemUpdate(
                    "⚡ [System]: Executing tool call...".to_string(),
                ),
            );
        }

        let mut msg = ChatMessage::new(MessageRole::Assistant, stored_content);
        msg.tool_calls = native_tool_calls.clone();
        msg.thinking = Some(reasoning_content.clone());
        agent.history.lock().push(msg);
    }

    if agent.backend.read().await.mode() == AgentMode::Kalosm {
        agent.auto_prune_history_for_kalosm();
    }

    if let Some(hit) = output.kv_cache_hit_pct {
        agent.kv_cache_hit_history.lock().push(hit);
    }

    PlannerOutput {
        content: full_content,
        reasoning: reasoning_content,
        native_tool_calls,
        executed_mid_stream: Arc::try_unwrap(executed_mid_stream)
            .map(|m| m.into_inner())
            .unwrap_or_default(),
        kv_cache_hit_pct: output.kv_cache_hit_pct,
    }
}

impl Agent {
    pub(super) async fn planner_turn(&self, stop: Arc<AtomicBool>) -> Result<PlannerOutput> {
        let mut history_snapshot = self.history.lock().clone();
        let mode = self.backend.read().await.mode();
        let phase = self.phase.lock().clone();
        let is_planning = matches!(phase, AgentPhase::Planning);
        let is_mlx = mode == AgentMode::MLX;

        let model_name = resolve_turn_model(self, mode, &phase);
        let phase_system_prompt = self.build_system_prompt(phase.clone(), &model_name);
        if let Some(sys_msg) = history_snapshot
            .iter_mut()
            .find(|m| m.role == MessageRole::System)
        {
            sys_msg.content = phase_system_prompt;
        } else {
            history_snapshot.insert(
                0,
                ChatMessage::new(MessageRole::System, phase_system_prompt),
            );
        }

        let mut final_history = apply_context_runway(self, history_snapshot).await;

        let executed_mid_stream = Arc::new(parking_lot::Mutex::new(Vec::new()));
        let (tool_tx, tool_rx) = tokio::sync::mpsc::unbounded_channel::<ToolCall>();
        let tool_task = spawn_mid_stream_tool_task(self, tool_rx, executed_mid_stream.clone());

        try_send_event(
            &self.event_tx,
            crate::tui::AgentEvent::SubagentStatus(Some(format!(
                "🔄 {} [Using {}]...",
                phase.description(),
                model_name
            ))),
        );

        let sampling = select_turn_sampling(self, is_planning, is_mlx);
        let dynamic_tool_registry = resolve_and_inject_tools(self, &mut final_history).await;
        inject_editor_and_memory_context(self, &mut final_history).await?;

        let backend_name = match mode {
            AgentMode::MLX => "MLX Engine",
            AgentMode::Ollama => "Ollama",
            AgentMode::Bridge => "AI Bridge",
            AgentMode::LMStudio => "LM Studio",
            AgentMode::Kalosm => "Kalosm Native",
            AgentMode::Gemini => "Google Gemini",
            AgentMode::OpenAI => "OpenAI",
            AgentMode::Anthropic => "Anthropic Claude",
            AgentMode::OpenRouter => "OpenRouter",
        };
        try_send_event(
            &self.event_tx,
            crate::tui::AgentEvent::SubagentStatus(Some(format!(
                "📡 Dispatching request to {} ({}) [Waiting for GPU]...",
                backend_name, model_name
            ))),
        );

        let input_tokens = crate::context_manager::estimate_tokens(&final_history);
        let start_api = std::time::Instant::now();
        let output = self
            .backend
            .read()
            .await
            .stream_chat(crate::inference::ChatRequest {
                model: model_name,
                history: final_history,
                sampling,
                event_tx: self.event_tx.clone(),
                stop,
                system_prompt: self.system_prompt.clone(),
                on_tool_call: Some(tool_tx),
                tool_registry: Some(dynamic_tool_registry),
            })
            .await?;
        self.api_time_ms.fetch_add(
            start_api.elapsed().as_millis() as u64,
            std::sync::atomic::Ordering::Relaxed,
        );

        let _ = tool_task.await;
        Ok(record_and_build_planner_output(self, output, input_tokens, executed_mid_stream).await)
    }

    pub(super) fn auto_prune_history_for_kalosm(&self) {
        let max_history_depth = 15;
        let mut h_lock = self.history.lock();

        let (system_msgs, conversation_msgs): (Vec<_>, Vec<_>) = h_lock
            .iter()
            .enumerate()
            .partition(|(_, m)| m.role == MessageRole::System);

        if conversation_msgs.len() > max_history_depth {
            let kept_indices: Vec<usize> = system_msgs.iter().map(|(i, _)| *i).collect();
            let recent_indices: Vec<usize> = conversation_msgs
                .iter()
                .skip(conversation_msgs.len() - max_history_depth)
                .map(|(i, _)| *i)
                .collect();

            let mut all_kept = kept_indices;
            all_kept.extend(recent_indices);
            all_kept.sort_unstable();

            let new_history: Vec<ChatMessage> = h_lock
                .iter()
                .enumerate()
                .filter(|(i, _)| all_kept.contains(i))
                .map(|(_, m)| m.clone())
                .collect();

            let before = h_lock.len();
            *h_lock = new_history;
            let after = h_lock.len();

            if before != after {
                drop(h_lock);
                try_send_event(
                    &self.event_tx,
                    crate::tui::AgentEvent::SystemUpdate(format!(
                        "🧠 [KALOSM AUTO-PRUNE]: History reduced from {} to {} messages to manage swap usage",
                        before, after
                    )),
                );
                let _ = self.save_history();
            }
        }
    }
}
