// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use super::init_tools::{build_legacy_tools, register_skg_native_tools};
use super::types::*;
use crate::inference::{AgentMode, Backend};
use crate::memory::MemoryStore;
use colored::*;
use dashmap::DashMap;
use miette::{Result, miette};
use ollama_rs::{
    Ollama,
    generation::chat::{ChatMessage, MessageRole},
};
use parking_lot::Mutex;
use std::io::Write;
use std::path::Path;
use std::sync::Arc;
use std::sync::atomic::AtomicBool;

const MLX_OPERATIONAL_RULES: &str = "\n\n⚠️ AGENT OPERATIONAL RULES:
1. YOU ARE THE ACTOR: You possess the tools (`write_file`, `run_command`).
2. REASONING BOUNDARY: You MUST wrap your internal planning, logic, and thoughts inside `<think>` and `</think>` tags.
3. ACTIONS ARE EXTERNAL: All JSON tool calls and conversational responses MUST be placed OUTSIDE and AFTER the `</think>` tag.
4. TOOL CALL FORMAT: Deliver tool calls as ```json blocks containing valid JSON with a `tool` key and `arguments` key. Multiple tool calls may be placed in a single block as a comma-separated list.
5. CODE DISCIPLINE: You are FORBIDDEN from dumping raw source code in markdown blocks (```python, ```rust, ```sh, etc.). If you have code to write, deliver it via the `write_file` tool call — never as a bare code block.
6. EDITOR AWARENESS: You have direct visibility into the user's active editor. ALWAYS prioritize the file path and content provided in the `[EDITOR]` block. Never guess a path if one is provided in context.
7. DELIVERY GUARANTEE: If you have code to provide, YOU MUST output a `write_file` tool call. If you don't, the user gets nothing.
8. NEVER ask the user to write code. You are the engineer; they are the supervisor.";

struct AgentInitParams {
    mode: AgentMode,
    backend: Arc<tokio::sync::RwLock<Backend>>,
    final_model: String,
    tools_map: Arc<DashMap<String, Arc<dyn crate::tools::AgentTool>>>,
    tool_rag_index: Arc<tokio::sync::RwLock<crate::tool_rag::ToolVectorIndex>>,
    tool_registry_skg: Arc<skg_tool::ToolRegistry>,
    state_store: Arc<dyn layer0::StateStore + Send + Sync>,
    brain_path: std::path::PathBuf,
    vector_brain: Arc<Mutex<crate::vector_brain::VectorBrain>>,
    history_path: String,
    session_id: String,
    sub_agent_model: String,
    embedding_model: String,
    memory_store: Arc<Mutex<MemoryStore>>,
    event_tx: Arc<Mutex<Option<tokio::sync::mpsc::Sender<crate::tui::AgentEvent>>>>,
    planner_model: Option<String>,
    executor_model: Option<String>,
    verifier_model: Option<String>,
    system_prompt: String,
    config: AgentConfig,
}

fn resolve_model_and_tiers(
    mode: AgentMode,
    model: &mut String,
    quant: &mut String,
    config: &AgentConfig,
) -> (Option<String>, Option<String>, Option<String>) {
    if mode == AgentMode::MLX
        && let Some(preset) = config.mlx_presets.get(model)
    {
        if let Some(path) = &preset.path {
            *model = path.clone();
            *quant = "None".to_string(); // Native models don't use GGUF quant strings here
        } else if let Some(repo) = &preset.repo {
            *model = repo.clone();
            if let Some(q) = &preset.quant {
                *quant = q.clone();
            }
        }
    }

    // If we are not in Ollama mode, or if we are using a remote Ollama instance,
    // override the tiered models to None so they fallback to the unified primary model.
    if mode != AgentMode::Ollama
        || config
            .ollama_remote
            .as_ref()
            .is_some_and(|r| r.enabled.unwrap_or(false))
    {
        (None, None, None)
    } else {
        (
            config.planner_model.clone(),
            config.executor_model.clone(),
            config.verifier_model.clone(),
        )
    }
}

fn assemble_agent(p: AgentInitParams) -> Agent {
    let AgentInitParams {
        mode,
        backend,
        final_model,
        tools_map,
        tool_rag_index,
        tool_registry_skg,
        state_store,
        brain_path,
        vector_brain,
        history_path,
        session_id,
        sub_agent_model,
        embedding_model,
        memory_store,
        event_tx,
        planner_model,
        executor_model,
        verifier_model,
        system_prompt,
        config,
    } = p;

    let mlx_presets = {
        let dm = DashMap::new();
        for (k, v) in config.mlx_presets {
            dm.insert(k, v);
        }
        Arc::new(dm)
    };
    let mut final_system_prompt = system_prompt;
    if mode == AgentMode::MLX {
        final_system_prompt.push_str(MLX_OPERATIONAL_RULES);
    }

    Agent {
        mode,
        phase: Arc::new(Mutex::new(AgentPhase::Planning)),
        backend,
        model: Arc::new(Mutex::new(final_model)),
        history: Arc::new(Mutex::new(vec![])),
        tools: tools_map,
        tool_registry: Vec::new(),
        tool_rag_index,
        recent_tool_calls: Arc::new(DashMap::new()),
        history_path,
        state_store,
        brain_path,
        planning_mode: Arc::new(Mutex::new(true)),
        task_context: Arc::new(Mutex::new("Not started yet.".to_string())),
        vector_brain,
        sub_agent_model,
        embedding_model,
        rules: crate::rules::RuleEngine::new(),
        recent_failures: Arc::new(DashMap::new()),
        telemetry: Arc::new(Mutex::new(String::new())),
        is_root: Arc::new(AtomicBool::new({
            #[cfg(unix)]
            {
                nix::unistd::getuid().is_root()
            }
            #[cfg(not(unix))]
            {
                false
            }
        })),
        concurrency_semaphore: Arc::new(tokio::sync::Semaphore::new(5)),
        event_tx,
        tool_rx: Arc::new(tokio::sync::Mutex::new(None)),
        sentinel: crate::sentinel::SentinelManager::new(),
        verifier: crate::verification::VerificationManager::new(
            config.verification_enabled.unwrap_or(true),
            config.max_auto_fix_attempts.unwrap_or(6),
        ),
        editor_context: Arc::new(Mutex::new(None)),
        safe_mode: Arc::new(AtomicBool::new(false)),
        hardcore_mode: Arc::new(AtomicBool::new(false)),
        tdd_mode: Arc::new(AtomicBool::new(config.tdd_mode.unwrap_or(false))),
        tool_stats: Arc::new(DashMap::new()),
        tool_repetition_stack: Arc::new(Mutex::new(Vec::new())),
        planner_model,
        executor_model,
        verifier_model,
        mlx_presets,
        temp_planning: config.temp_planning,
        temp_execution: config.temp_execution,
        top_p_planning: config.top_p_planning,
        top_p_execution: config.top_p_execution,
        repeat_penalty_planning: config.repeat_penalty_planning,
        repeat_penalty_execution: config.repeat_penalty_execution,
        ctx_planning: config.ctx_planning,
        ctx_execution: config.ctx_execution,
        mlx_temp_planning: config.mlx_temp_planning,
        mlx_temp_execution: config.mlx_temp_execution,
        mlx_top_p_planning: config.mlx_top_p_planning,
        mlx_top_p_execution: config.mlx_top_p_execution,
        mlx_repeat_penalty_planning: config.mlx_repeat_penalty_planning,
        mlx_repeat_penalty_execution: config.mlx_repeat_penalty_execution,
        paged_attn: config.paged_attn,
        pa_memory_mb: config.pa_memory_mb,
        llm_extract_retries: 3,
        ollama_remote: config.ollama_remote,
        planning_enabled: config.planning_enabled,
        overwatch: crate::overwatch::OverwatchEngine::new(),
        checkpoint_mgr: crate::checkpoint::new_shared(50),
        memory_store,
        mcp_clients: Arc::new(DashMap::new()),
        tool_registry_skg,
        temp_override: Arc::new(Mutex::new(None)),
        ctx_override: Arc::new(Mutex::new(None)),
        role_override: Arc::new(Mutex::new(None)),
        vram_time_sharing: config.vram_time_sharing,
        session_id,
        start_time: std::time::Instant::now(),
        api_time_ms: Arc::new(std::sync::atomic::AtomicU64::new(0)),
        tool_time_ms: Arc::new(std::sync::atomic::AtomicU64::new(0)),
        total_tokens: Arc::new(std::sync::atomic::AtomicU64::new(0)),
        tool_engine: config.tool_engine,
        kv_cache_hit_history: Arc::new(Mutex::new(Vec::new())),
        system_prompt: final_system_prompt,
    }
}

async fn check_ollama_models(agent: &Agent, ollama: &Ollama) -> Result<()> {
    let models_result = tokio::time::timeout(
        std::time::Duration::from_secs(10),
        ollama.list_local_models(),
    )
    .await;

    let models = match models_result {
        Ok(Ok(m)) => m,
        Ok(Err(e)) => {
            return Err(miette!(
                "Ollama API Error: {:?}. Is the service running and responsive?",
                e
            ));
        }
        Err(_) => {
            return Err(miette!(
                "Ollama connection TIMEOUT (10s). The API is not responding. Please check your Ollama app."
            ));
        }
    };

    let model_names: std::collections::HashSet<String> =
        models.into_iter().map(|m| m.name).collect();

    let required = [
        AgentPhase::Planning.default_model(),
        AgentPhase::Execution.default_model(),
        AgentPhase::Testing.default_model(),
    ];

    for req in required {
        if !model_names.contains(&req) {
            let current_model = agent.model.lock().clone();
            if model_names.contains(&current_model) {
                break;
            }
            return Err(miette!(
                "Required model '{}' not found in Ollama. Please run: ollama pull {}",
                req,
                req
            ));
        }
    }
    Ok(())
}

async fn check_gemini_fallbacks(
    agent: &Agent,
    bridge: &crate::ai_bridge::TempestAiBridge,
    primary_model: &str,
) -> Result<()> {
    let fallbacks = [
        "gemini-3.5-flash",
        "gemini-3.1-pro-preview",
        "gemini-2.5-flash",
        "gemini-1.5-pro-latest",
    ];

    let mut models_to_try = vec![primary_model.to_string()];
    for f in fallbacks {
        if !models_to_try.iter().any(|m| m == f) {
            models_to_try.push(f.to_string());
        }
    }

    let tx_opt = agent.event_tx.lock().clone();
    let mut last_err = String::new();

    for model_name in models_to_try {
        if let Some(tx) = &tx_opt {
            let _ = tx.try_send(crate::tui::AgentEvent::SubagentStatus(Some(format!(
                "🔌 Connecting to: {}...",
                model_name
            ))));
        }
        let test_bridge = if model_name == primary_model {
            bridge.clone()
        } else {
            let api_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();
            crate::ai_bridge::TempestAiBridge::new(
                crate::ai_bridge::ModelProvider::Gemini { api_key },
                vec![model_name.clone()],
            )?
        };

        match test_bridge
            .chat(
                vec![ChatMessage::new(MessageRole::User, "ping".to_string())],
                None,
            )
            .await
        {
            Ok(_) => {
                if model_name != primary_model {
                    let update_msg = format!("Automatically falling back to {}...", model_name);
                    if let Some(tx) = &tx_opt {
                        let _ = tx.try_send(crate::tui::AgentEvent::SystemUpdate(format!(
                            "⚠️ {}",
                            update_msg
                        )));
                    } else {
                        let _ = writeln!(std::io::stdout(), "{} {}", "⚠️".yellow(), update_msg);
                    }
                    *agent.model.lock() = model_name.clone();
                    let mut b_write = agent.backend.write().await;
                    *b_write = Backend::Bridge(test_bridge);
                }
                if let Some(tx) = &tx_opt {
                    let _ = tx.try_send(crate::tui::AgentEvent::SubagentStatus(Some(format!(
                        "🟢 Connected: {}",
                        model_name
                    ))));
                }
                return Ok(());
            }
            Err(e) => {
                last_err = e.to_string();
                if last_err.contains("503")
                    || last_err.contains("UNAVAILABLE")
                    || last_err.contains("404")
                {
                    continue;
                }
                return Err(miette!(
                    "Bridge connection failed on model {}: {}",
                    model_name,
                    e
                ));
            }
        }
    }

    Err(miette!(
        "All Gemini fallback models failed or are unavailable. Last error: {}",
        last_err
    ))
}

fn register_mcp_server_tools(
    agent: &Agent,
    server_name: &str,
    client_arc: Arc<tokio::sync::Mutex<crate::mcp::McpClient>>,
    tools: Vec<crate::mcp::McpTool>,
) {
    let tx_opt = agent.event_tx.lock().clone();
    for tool in tools {
        if !tool.input_schema.is_object() {
            if let Some(tx) = tx_opt.as_ref() {
                let _ = tx.try_send(crate::tui::AgentEvent::SystemUpdate(format!(
                    "⚠️ Skipping MCP Tool {}: Malformed Schema (Not an object)",
                    tool.name
                )));
            }
            continue;
        }

        let namespaced_name = format!("{}_{}", server_name, tool.name);
        let leaked_name: &'static str = Box::leak(namespaced_name.into_boxed_str());
        let leaked_desc: &'static str = Box::leak(tool.description.into_boxed_str());

        let proxy = crate::mcp::McpToolProxy {
            client: client_arc.clone(),
            name: leaked_name,
            description: leaked_desc,
            input_schema: tool.input_schema,
        };

        agent.tools.insert(
            leaked_name.to_string(),
            Arc::new(proxy) as Arc<dyn crate::tools::AgentTool>,
        );

        if let Some(tx) = tx_opt.as_ref() {
            let _ = tx.try_send(crate::tui::AgentEvent::SystemUpdate(format!(
                "✅ Registered MCP Tool: {}",
                leaked_name
            )));
        }
    }
}

impl Agent {
    pub fn get_model(&self) -> String {
        self.model.lock().clone()
    }

    pub fn get_tool_by_name(&self, name: &str) -> Option<Arc<dyn crate::tools::AgentTool>> {
        self.tools.get(name).map(|r| r.clone())
    }

    #[allow(
        clippy::too_many_arguments,
        reason = "Public Agent constructor called across CLI, daemon, and test harnesses; keeping signature stable avoids broad caller churn"
    )]
    pub async fn new(
        mode: AgentMode,
        mut model: String,
        mut quant: String,
        system_prompt: String,
        history_path: String,
        session_id: String,
        memory_store: Arc<Mutex<MemoryStore>>,
        sub_agent_model: String,
        embedding_model: String,
        event_tx: Arc<Mutex<Option<tokio::sync::mpsc::Sender<crate::tui::AgentEvent>>>>,
        config: AgentConfig,
    ) -> Result<Self> {
        let (planner_model, executor_model, verifier_model) =
            resolve_model_and_tiers(mode, &mut model, &mut quant, &config);

        let b_url = (mode == AgentMode::LMStudio)
            .then(|| config.lmstudio_url.clone())
            .flatten();
        let backend_config = crate::inference::BackendConfig {
            mode,
            model,
            quant,
            event_tx: event_tx.clone(),
            paged_attn: config.paged_attn,
            ctx_limit: config.ctx_execution as usize,
            base_url: b_url,
            pa_memory_mb: config.pa_memory_mb,
            ollama_remote: config.ollama_remote.clone(),
            embedding_model: Some(embedding_model.clone()),
        };
        let (backend, final_model) = Backend::new(backend_config).await?;
        let backend = Arc::new(tokio::sync::RwLock::new(backend));

        let tools_vec = build_legacy_tools(memory_store.clone());
        let tools_map = Arc::new(DashMap::new());
        for t in &tools_vec {
            tools_map.insert(t.name().to_string(), t.clone());
        }
        let tool_registry_skg = register_skg_native_tools(&tools_vec);

        let history_path_obj = Path::new(&history_path);
        let brain_path = history_path_obj
            .parent()
            .unwrap_or(Path::new("."))
            .join("brain_vectors.json");

        let skg_tools_vec: Vec<Arc<dyn skg_tool::ToolDyn>> =
            tool_registry_skg.iter().cloned().collect();
        let tool_rag_index = crate::tool_rag::ToolVectorIndex::build(
            &skg_tools_vec,
            &*backend.read().await,
            event_tx.clone(),
        )
        .await
        .unwrap_or_else(|e| {
            let msg = format!(
                "⚠️ Tool RAG index build failed ({}), falling back to full toolset",
                e
            );
            tracing::warn!("{}", msg);
            try_send_event(&event_tx, crate::tui::AgentEvent::SystemUpdate(msg));
            crate::tool_rag::ToolVectorIndex::build_fallback(&skg_tools_vec)
        });
        let tool_rag_index = Arc::new(tokio::sync::RwLock::new(tool_rag_index));

        let passphrase = memory_store.lock().passphrase().to_string();
        let vector_brain = Arc::new(Mutex::new(
            crate::vector_brain::VectorBrain::load_from_disk(&brain_path, Some(&passphrase))
                .unwrap_or_else(|_| crate::vector_brain::VectorBrain::new()),
        ));

        let state_store: Arc<dyn layer0::StateStore + Send + Sync> = if history_path == ":memory:" {
            Arc::new(skg_state_memory::MemoryStore::new())
        } else {
            let parent = Path::new(&history_path)
                .parent()
                .unwrap_or_else(|| Path::new("."))
                .to_path_buf();
            Arc::new(crate::state_store::FileStateStore::new(parent))
        };

        Ok(assemble_agent(AgentInitParams {
            mode,
            backend,
            final_model,
            tools_map,
            tool_rag_index,
            tool_registry_skg,
            state_store,
            brain_path,
            vector_brain,
            history_path,
            session_id,
            sub_agent_model,
            embedding_model,
            memory_store,
            event_tx,
            planner_model,
            executor_model,
            verifier_model,
            system_prompt,
            config,
        }))
    }

    pub async fn get_ollama(&self) -> Result<Ollama> {
        match &*self.backend.read().await {
            Backend::Ollama(o, _) => Ok(o.clone()),
            #[cfg(target_os = "macos")]
            Backend::MLX { .. } => Err(miette!("Active backend is MLX, not Ollama")),
            Backend::Bridge(_) => Err(miette!("Active backend is AI Bridge, not Ollama")),
            Backend::Kalosm { .. } => Err(miette!("Active backend is Kalosm, not Ollama")),
        }
    }

    pub async fn initialize_atlas(&self, force: bool) -> Result<()> {
        let backend = self.backend.read().await;
        let tx = self.event_tx.lock().clone();
        crate::tools::atlas::run_semantic_indexing(
            &backend,
            self.vector_brain.clone(),
            &self.brain_path,
            force,
            tx,
        )
        .await
    }

    /// Returns the configured context window size.
    /// Driven entirely by config (ctx_execution in config.toml, default 32768).
    pub(super) async fn calculate_optimal_ctx(&self) -> u64 {
        let backend = self.backend.read().await;
        if backend.mode() == AgentMode::Gemini {
            return 2_000_000;
        }
        self.ctx_execution
    }

    pub async fn check_connection(&self) -> Result<()> {
        let bridge_opt = {
            let backend = self.backend.read().await;
            match &*backend {
                Backend::Ollama(_, _) => {
                    drop(backend);
                    if let Ok(ollama) = self.get_ollama().await {
                        check_ollama_models(self, &ollama).await?;
                    }
                    return Ok(());
                }
                Backend::Kalosm { .. } => return Ok(()),
                #[cfg(target_os = "macos")]
                Backend::MLX { .. } => return Ok(()),
                Backend::Bridge(bridge) => bridge.clone(),
            }
        };

        let primary_model = bridge_opt.models.first().cloned().unwrap_or_default();
        if !primary_model.starts_with("gemini") {
            try_send_event(
                &self.event_tx,
                crate::tui::AgentEvent::SubagentStatus(Some(format!(
                    "🔌 Connecting to: {}...",
                    primary_model
                ))),
            );
            if let Err(e) = bridge_opt
                .chat(
                    vec![ChatMessage::new(MessageRole::User, "ping".to_string())],
                    None,
                )
                .await
            {
                return Err(miette!(
                    "Bridge connection failed: {}. Ensure your local server (LM Studio/OpenAI) is running and the model '{}' is loaded.",
                    e,
                    self.model.lock()
                ));
            }
            try_send_event(
                &self.event_tx,
                crate::tui::AgentEvent::SubagentStatus(Some(format!(
                    "🟢 Connected: {}",
                    primary_model
                ))),
            );
            return Ok(());
        }

        check_gemini_fallbacks(self, &bridge_opt, &primary_model).await
    }

    pub async fn initialize_mcp(&self, configs: Vec<crate::McpServerConfig>) -> Result<()> {
        for config in configs {
            try_send_event(
                &self.event_tx,
                crate::tui::AgentEvent::SystemUpdate(format!(
                    "🔌 Connecting to MCP Server: {}...",
                    config.name
                )),
            );

            match crate::mcp::McpClient::new(
                config.name.clone(),
                &config.command,
                &config.args,
                &config.env.clone().unwrap_or_default(),
            ) {
                Ok(mut client) => {
                    if let Err(e) = client.initialize().await {
                        try_send_event(
                            &self.event_tx,
                            crate::tui::AgentEvent::SystemUpdate(format!(
                                "❌ MCP Init Failed ({}): {}",
                                config.name, e
                            )),
                        );
                        continue;
                    }

                    match client.list_tools().await {
                        Ok(tools) => {
                            let client_arc = Arc::new(tokio::sync::Mutex::new(client));
                            self.mcp_clients
                                .insert(config.name.clone(), client_arc.clone());
                            register_mcp_server_tools(self, &config.name, client_arc, tools);
                        }
                        Err(e) => try_send_event(
                            &self.event_tx,
                            crate::tui::AgentEvent::SystemUpdate(format!(
                                "❌ MCP Tools Failed ({}): {}",
                                config.name, e
                            )),
                        ),
                    }
                }
                Err(e) => try_send_event(
                    &self.event_tx,
                    crate::tui::AgentEvent::SystemUpdate(format!(
                        "❌ MCP Connection Failed ({}): {}",
                        config.name, e
                    )),
                ),
            }
        }
        Ok(())
    }
}
