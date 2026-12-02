use crate::Cli;
use colored::*;
use miette::Result;
use parking_lot::Mutex;
use std::io::Write;
use std::sync::Arc;
use tempest_ai::AppConfig;
use tempest_ai::agent::{Agent, AgentConfig};
use tempest_ai::inference::AgentMode;
use tempest_ai::memory::MemoryStore;
use tempest_ai::tui::{AgentEvent, ToolResponse};

pub(crate) fn resolve_available_port(label: &str, preferred: u16) -> u16 {
    let mut port = preferred;
    let mut found = false;
    while !found && port < preferred + 20 {
        if std::net::TcpListener::bind(format!("0.0.0.0:{}", port)).is_ok() {
            found = true;
        } else {
            port += 1;
        }
    }
    if port != preferred {
        let _ = writeln!(
            std::io::stdout(),
            "{} Port {} occupied. {} live on: http://localhost:{}",
            "⚠️".yellow(),
            preferred,
            label,
            port
        );
    }
    port
}

pub(crate) fn render_system_prompt_for_os() -> Result<String> {
    let os_name = match std::env::consts::OS {
        "macos" => "macOS",
        "linux" => "Linux",
        "windows" => "Windows",
        _ => std::env::consts::OS,
    };
    tempest_ai::templates::render_system_prompt(
        tempest_ai::prompts::SYSTEM_PROMPT_BASE,
        os_name,
        tempest_ai::prompts::SYSTEM_PROMPT_TAIL,
    )
    .map_err(|e| miette::miette!("Failed to render system prompt template: {}", e))
}

fn non_empty_opt(opt: Option<&String>) -> Option<String> {
    opt.filter(|s| !s.trim().is_empty()).cloned()
}

pub(crate) fn resolve_selected_model(cli: &Cli, config: &AppConfig) -> String {
    let cli_model = non_empty_opt(cli.model.as_ref());
    if cli.mlx {
        cli_model
            .or_else(|| non_empty_opt(config.mlx_model.as_ref()))
            .unwrap_or_else(|| "bartowski/Qwen2.5-Coder-7B-Instruct-GGUF".to_string())
    } else if cli.lmstudio {
        cli_model
            .or_else(|| non_empty_opt(config.lmstudio_model.as_ref()))
            .unwrap_or_else(|| "LM Studio (External Inference)".to_string())
    } else if cli.kalosm {
        cli_model
            .or_else(|| non_empty_opt(config.kalosm_model.as_ref()))
            .unwrap_or_else(|| "kalosm_default".to_string())
    } else if cli.gemini {
        cli_model
            .or_else(|| non_empty_opt(config.gemini_model.as_ref()))
            .unwrap_or_else(|| "gemini-4-hydrogen".to_string())
    } else if cli.openai {
        cli_model
            .or_else(|| non_empty_opt(config.openai_model.as_ref()))
            .unwrap_or_else(|| "gpt-6.2-sol".to_string())
    } else if cli.anthropic {
        cli_model
            .or_else(|| non_empty_opt(config.anthropic_model.as_ref()))
            .unwrap_or_else(|| "claude-sonnet-5-5".to_string())
    } else if cli.openrouter {
        cli_model
            .or_else(|| non_empty_opt(config.openrouter_model.as_ref()))
            .unwrap_or_else(|| "anthropic/claude-sonnet-5-5".to_string())
    } else if cli.cloud {
        cli_model
            .or_else(|| {
                std::env::var("OLLAMA_MODEL")
                    .ok()
                    .filter(|s| !s.trim().is_empty())
            })
            .unwrap_or_else(|| "gemma4:31b-cloud".to_string())
    } else {
        cli_model
            .or_else(|| {
                std::env::var("OLLAMA_MODEL")
                    .ok()
                    .filter(|s| !s.trim().is_empty())
            })
            .or_else(|| non_empty_opt(config.model.as_ref()))
            .unwrap_or_else(|| "qwen2.5-coder:7b".to_string())
    }
}

pub(crate) fn init_session_and_memory(
    config: &AppConfig,
    resume: Option<&str>,
) -> Result<(String, String, Arc<Mutex<MemoryStore>>)> {
    let mut config_dir = dirs::config_dir().unwrap_or_else(|| std::path::PathBuf::from("."));
    config_dir.push("tempest_ai");
    let _ = std::fs::create_dir_all(&config_dir);

    let session_id = resume
        .map(ToString::to_string)
        .unwrap_or_else(|| uuid::Uuid::new_v4().to_string());

    let sessions_dir = config_dir.join("sessions");
    let _ = std::fs::create_dir_all(&sessions_dir);

    let history_path = if resume.is_some() {
        sessions_dir
            .join(format!("{}.json", session_id))
            .to_string_lossy()
            .to_string()
    } else {
        match &config.history_path {
            Some(history_raw) => {
                if std::path::Path::new(history_raw).is_absolute() {
                    history_raw.clone()
                } else {
                    config_dir.join(history_raw).to_string_lossy().to_string()
                }
            }
            None => sessions_dir
                .join(format!("{}.json", session_id))
                .to_string_lossy()
                .to_string(),
        }
    };

    let key_path = config_dir.join("master.key");
    let passphrase = if key_path.exists() {
        std::fs::read_to_string(&key_path).unwrap_or_else(|_| "fallback_key".to_string())
    } else {
        let new_key = uuid::Uuid::new_v4().to_string() + &uuid::Uuid::new_v4().to_string();
        let _ = std::fs::write(&key_path, &new_key);
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            if let Ok(mut perms) = std::fs::metadata(&key_path).map(|m| m.permissions()) {
                perms.set_mode(0o600);
                let _ = std::fs::set_permissions(&key_path, perms);
            }
        }
        new_key
    };

    let memory_store = Arc::new(Mutex::new(MemoryStore::new(passphrase)?));
    Ok((session_id, history_path, memory_store))
}

pub(crate) fn seed_core_memories(memory_store: &Arc<Mutex<MemoryStore>>) {
    let _ = writeln!(
        std::io::stdout(),
        "{}",
        "🧠 Injecting Core Agent Routing Instructions into Memory...".cyan()
    );
    let core_memories = [
        (
            "tempest_identity",
            "CORE INSTRUCTION (Identity): Your name is Tempest AI `v0.4.0` — \"Cyber-Orchestrator\". You are a high-performance, autonomous engineering assistant. You operate using a multi-model architecture: a Native MLX 'Smarter' Engine (Local GPU) or AI Bridge for reasoning/coding, and a Condensed Ollama Sub-Agent (llama3.2:1b) for administrative tasks like context summarization, semantic indexing, and search.",
            vec!["identity", "branding", "instructions", "architecture"],
        ),
        (
            "code_quality_guideline",
            "CORE INSTRUCTION (Code Quality): When writing or modifying Rust code, ALWAYS ensure that the code compiles successfully by running `cargo check` or `cargo clippy`. Never leave placeholders, stubs, or comments like `// TODO` in code modifications. Implement the requested logic completely and professionally.",
            vec!["coding", "quality", "rust", "verification"],
        ),
        (
            "tool_routing_http",
            "CORE INSTRUCTION (Tool Routing): Use high-level tools like `search_web` and `read_url` for gathering web data and reading documentation. The `raw_http_fetch` tool is ONLY a last resort for debugging broken REST APIs or webhooks. Never use it to fetch website HTML, stocks, or search results.",
            vec!["routing", "http", "web", "tools"],
        ),
        (
            "context_management",
            "CORE INSTRUCTION (Context Management): To protect your main context window from token pressure, use the `skg-context` package. For long-running tasks or heavy search queries, delegate work to a sub-agent using `spawn_sub_agent`. The sub-agent will execute the task, report a distilled answer, and terminate, preserving the primary agent's token budget.",
            vec!["context", "compaction", "sub-agent", "performance"],
        ),
        (
            "file_modification_safety",
            "CORE INSTRUCTION (Safety): Before making non-trivial modifications to files, check the sentinel constraints and verify build safety. Modify files incrementally and verify compilation at each step. Use the checkpoint and undo stack (`/undo` in TUI/CLI) if a change breaks the build.",
            vec!["safety", "checkpoint", "undo", "files"],
        ),
        (
            "tool_routing_hallucination",
            "CORE INSTRUCTION (Tool Routing): You only have access to the explicit tools listed in your [TOOL SCHEMA]. If a tool name is not listed directly in your schema, IT DOES NOT EXIST. Do not guess or call non-existent tools. Check tool definitions to verify arguments.",
            vec!["routing", "schema", "hallucination", "tools"],
        ),
        (
            "task_completion",
            "CORE INSTRUCTION (Task Flow): If the user says 'thanks', 'thank you', or indicates that the task is complete, simply acknowledge it politely and then STOP. Do NOT call tools like `query_schema` or `memory_search` after a task is finished.",
            vec!["routing", "completion", "etiquette", "tools"],
        ),
    ];

    let mut count = 0;
    let store = memory_store.lock();
    for (slug, content, tags) in core_memories {
        if store
            .store(
                slug,
                content,
                Some(tags.iter().map(|s| s.to_string()).collect()),
            )
            .is_ok()
        {
            count += 1;
        }
    }
    let _ = writeln!(
        std::io::stdout(),
        "{} {} Core Memories successfully injected and permanently stored.",
        "✅".green(),
        count
    );
}

pub(crate) fn resolve_agent_mode(cli: &Cli) -> AgentMode {
    if cli.openai {
        AgentMode::OpenAI
    } else if cli.anthropic {
        AgentMode::Anthropic
    } else if cli.openrouter {
        AgentMode::OpenRouter
    } else if cli.gemini {
        AgentMode::Gemini
    } else if cli.bridge {
        AgentMode::Bridge
    } else if cli.lmstudio {
        AgentMode::LMStudio
    } else if cli.kalosm {
        AgentMode::Kalosm
    } else if cfg!(target_os = "macos") && cli.mlx {
        AgentMode::MLX
    } else {
        AgentMode::Ollama
    }
}

struct EngineBanner<'a> {
    backend_name: String,
    unified: Option<(&'static str, &'a str)>,
    planner: &'a str,
    executor: &'a str,
    verifier: &'a str,
}

fn write_engine_banner(out: &mut impl Write, banner: &EngineBanner<'_>) -> std::io::Result<()> {
    writeln!(out, "{}", "=".repeat(60).blue())?;
    writeln!(
        out,
        "{} {}",
        "🌪️".cyan(),
        "TEMPEST AI • ENGINE ONLINE".bold()
    )?;
    writeln!(out, "{} {}", "⚡ Backend:".blue(), banner.backend_name)?;
    if let Some((label, model)) = banner.unified {
        writeln!(out, "{} {}", label.blue(), model)?;
    } else {
        writeln!(out, "{} {}", "🧠 Planner:".blue(), banner.planner)?;
        writeln!(out, "{} {}", "💻 Executor:".blue(), banner.executor)?;
        writeln!(out, "{} {}", "🔬 Verifier:".blue(), banner.verifier)?;
    }
    writeln!(out, "{}", "=".repeat(60).blue())
}

pub(crate) fn print_startup_banner(cli: &Cli, config: &AppConfig, model: &str, quant: &str) {
    let backend_name = if cli.openai {
        "OpenAI (API)".to_string()
    } else if cli.anthropic {
        "Anthropic Claude (API)".to_string()
    } else if cli.openrouter {
        "OpenRouter (API)".to_string()
    } else if cli.bridge {
        "AI Bridge (Unified)".to_string()
    } else if cli.lmstudio {
        format!(
            "LM Studio (Local) • {}",
            config.lmstudio_url.as_deref().unwrap_or("localhost:1234")
        )
    } else if cli.kalosm {
        "Kalosm (Native GPU)".to_string()
    } else if cli.gemini {
        "Google Gemini (API)".to_string()
    } else if cli.mlx {
        format!("MLX (Native Apple Silicon) • {}", quant)
    } else {
        "Ollama (Cross-Platform)".to_string()
    };

    let unified = if cli.mlx || cli.gemini || cli.openai || cli.anthropic || cli.openrouter {
        Some(("🤖 Unified:", model))
    } else if cli.kalosm {
        Some((
            "🤖 Unified:",
            config.kalosm_model.as_deref().unwrap_or(model),
        ))
    } else if !cli.lmstudio && config.vram_time_sharing.unwrap_or(false) {
        Some(("🤖 Unified (VRAM Sharing):", model))
    } else {
        None
    };

    let (planner, executor, verifier) = if cli.lmstudio {
        (model, model, model)
    } else {
        (
            config.planner_model.as_deref().unwrap_or(model),
            config.executor_model.as_deref().unwrap_or(model),
            config.verifier_model.as_deref().unwrap_or(model),
        )
    };

    let banner = EngineBanner {
        backend_name,
        unified,
        planner,
        executor,
        verifier,
    };
    let _ = write_engine_banner(&mut std::io::stdout(), &banner);
}

pub(crate) fn build_agent_config(cli: &Cli, config: &AppConfig) -> AgentConfig {
    let ollama_remote = if cli.cloud {
        let mut remote = config.ollama_remote.clone();
        if let Some(r) = &mut remote {
            r.enabled = Some(true);
        } else {
            let _ = writeln!(
                std::io::stdout(),
                "{} {} is set but no ollama_remote block in config.toml",
                "⚠️".yellow(),
                "--cloud".blue()
            );
        }
        remote
    } else {
        None
    };

    AgentConfig {
        planner_model: config.planner_model.clone(),
        executor_model: config.executor_model.clone(),
        verifier_model: config.verifier_model.clone(),
        mlx_presets: config.mlx_presets.clone().unwrap_or_default(),
        temp_planning: config.temp_planning.unwrap_or(0.05),
        temp_execution: config.temp_execution.unwrap_or(0.25),
        top_p_planning: config.top_p_planning.unwrap_or(0.95),
        top_p_execution: config.top_p_execution.unwrap_or(0.92),
        repeat_penalty_planning: config.repeat_penalty_planning.unwrap_or(1.18),
        repeat_penalty_execution: config.repeat_penalty_execution.unwrap_or(1.12),
        ctx_planning: config.ctx_planning.unwrap_or(12288),
        ctx_execution: config.ctx_execution.unwrap_or(32768),
        mlx_temp_planning: config.mlx_temp_planning,
        mlx_temp_execution: config.mlx_temp_execution,
        mlx_top_p_planning: config.mlx_top_p_planning,
        mlx_top_p_execution: config.mlx_top_p_execution,
        mlx_repeat_penalty_planning: config.mlx_repeat_penalty_planning,
        mlx_repeat_penalty_execution: config.mlx_repeat_penalty_execution,
        paged_attn: cli.paged_attn || config.paged_attn.unwrap_or(false),
        planning_enabled: config.planning_enabled.unwrap_or(true),
        lmstudio_url: config.lmstudio_url.clone(),
        bridge_url: cli.bridge_url.clone().or_else(|| config.bridge_url.clone()),
        pa_memory_mb: cli.pa_memory_mb.or(config.pa_memory_mb),
        vram_time_sharing: config.vram_time_sharing.unwrap_or(false),
        ollama_remote,
        tool_engine: config
            .tool_engine
            .clone()
            .unwrap_or_else(|| "legacy".to_string()),
        verification_enabled: config.verification_enabled,
        max_auto_fix_attempts: config.max_auto_fix_attempts,
        tdd_mode: Some(cli.tdd || config.tdd_mode.unwrap_or(false)),
    }
}

pub(crate) fn spawn_background_services(agent: &Agent, cli: &Cli, nexus_port: u16) {
    if !cli.cli && !cli.web && !cli.mcp_server {
        let agent_init = agent.clone();
        let backend_id = backend_id_from_cli(cli).to_string();
        let agent_nexus = agent_init.clone();
        tokio::spawn(async move {
            tempest_ai::nexus::run_nexus(agent_nexus, nexus_port, backend_id, None, None).await;
        });
        tokio::spawn(async move {
            let _ = agent_init.initialize_atlas(false).await;
            let _ = agent_init.warmup().await;
        });
    } else if !cli.cli {
        let agent_init = agent.clone();
        tokio::spawn(async move {
            let _ = agent_init.initialize_atlas(false).await;
            let _ = agent_init.warmup().await;
        });
    }
}

fn backend_id_from_cli(cli: &Cli) -> &'static str {
    if cli.openai {
        "openai"
    } else if cli.anthropic {
        "anthropic"
    } else if cli.openrouter {
        "openrouter"
    } else if cli.gemini {
        "gemini"
    } else if cli.bridge {
        "bridge"
    } else if cli.lmstudio {
        "lmstudio"
    } else if cli.kalosm {
        "kalosm"
    } else if cli.mlx {
        "mlx"
    } else {
        "ollama"
    }
}

pub(crate) async fn run_web_mode(
    agent: Agent,
    cli: &Cli,
    nexus_port: u16,
    event_rx: Option<tokio::sync::mpsc::Receiver<AgentEvent>>,
    tool_tx_opt: Option<tokio::sync::mpsc::Sender<ToolResponse>>,
) {
    let _ = writeln!(
        std::io::stdout(),
        "{} Launching Tempest Nexus...",
        "🌐".green()
    );
    let backend_id = backend_id_from_cli(cli).to_string();
    let agent_clone = agent.clone();

    tokio::select! {
        _ = tempest_ai::nexus::run_nexus(agent, nexus_port, backend_id, event_rx, tool_tx_opt) => {}
        _ = tokio::signal::ctrl_c() => {
            let _ = writeln!(std::io::stdout(), "\n{} Shutting down Nexus...", "🛑".red());
            agent_clone.shutdown().await;
            agent_clone.print_interaction_summary();
        }
    }
}

pub(crate) async fn run_mcp_mode(
    agent: Agent,
    event_tx: &Arc<Mutex<Option<tokio::sync::mpsc::Sender<AgentEvent>>>>,
    event_rx: Option<tokio::sync::mpsc::Receiver<AgentEvent>>,
) {
    if let Some(tx) = event_tx.lock().clone() {
        let collector = tempest_ai::telemetry::TelemetryCollector::new(tx);
        tokio::spawn(async move {
            collector.run().await;
        });
    }
    let mut server = tempest_ai::mcp_server::McpServer::new(agent, event_rx);
    if let Err(e) = server.run().await {
        let _ = writeln!(std::io::stderr(), "MCP Server error: {}", e);
    }
}

pub(crate) async fn run_tui_mode_app(agent: Agent, config: &AppConfig) -> Result<()> {
    let (user_tx, user_rx) = tokio::sync::mpsc::channel(32);
    let (agent_tx, agent_rx) = tokio::sync::mpsc::channel(10000);
    let (tool_tx, tool_rx) = tokio::sync::mpsc::channel::<ToolResponse>(1);

    let stop_flag = Arc::new(std::sync::atomic::AtomicBool::new(false));
    let stop_flag_agent = stop_flag.clone();

    let (_telemetry_actor, _actor_handle) = ractor::Actor::spawn(
        Some("telemetry_actor".to_string()),
        tempest_ai::actors::TelemetryActor,
        tempest_ai::actors::TelemetryArgs {
            agent_tx: agent_tx.clone(),
            shared_telemetry: agent.telemetry.clone(),
            mode: agent.mode,
        },
    )
    .await
    .map_err(|e| miette::miette!("Failed to spawn TelemetryActor: {}", e))?;

    *agent.event_tx.lock() = Some(agent_tx.clone());
    *agent.tool_rx.lock().await = Some(tool_rx);

    let current_model = agent.get_model();
    let status_msg = match agent.mode {
        AgentMode::Gemini => format!("🟢 Connected: {}", current_model),
        AgentMode::MLX => format!("🟢 MLX Engine Loaded: {}", current_model),
        AgentMode::Kalosm => format!("🟢 Kalosm Loaded: {}", current_model),
        AgentMode::LMStudio => format!("🟢 LM Studio Connected: {}", current_model),
        AgentMode::OpenAI
        | AgentMode::Anthropic
        | AgentMode::OpenRouter
        | AgentMode::Ollama
        | AgentMode::Bridge => format!("🟢 Connected: {}", current_model),
    };
    let _ = agent_tx
        .send(AgentEvent::SubagentStatus(Some(status_msg)))
        .await;

    let agent_tui = agent.clone();
    tokio::spawn(async move {
        if let Err(e) = agent_tui.run_tui_mode(user_rx, stop_flag_agent).await {
            let _ = agent_tx
                .send(AgentEvent::AgentError(format!("Agent crashed: {}", e)))
                .await;
        }
    });

    let initial_theme = config
        .tui_theme
        .clone()
        .unwrap_or_else(|| "base16-ocean.dark".to_string());

    if let Err(e) =
        tempest_ai::tui::run_tui(agent_rx, user_tx, tool_tx, stop_flag, initial_theme).await
    {
        let _ = writeln!(
            std::io::stdout(),
            "{}",
            format!("TUI Render Error: {}", e).red()
        );
    }

    agent.shutdown().await;
    agent.print_interaction_summary();
    Ok(())
}
