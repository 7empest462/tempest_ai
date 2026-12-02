#![recursion_limit = "1024"]
// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.
// Modules are now exported via src/lib.rs

mod cli_launcher;

use clap::Parser;
use colored::*;
use metrics_exporter_prometheus::PrometheusBuilder;
use miette::{IntoDiagnostic, Result};
use std::io::Write;
use std::net::SocketAddr;
use std::sync::Arc;
use tempest_ai::AppConfig;
use tempest_ai::agent::Agent;

/// Tempest AI — An autonomous AI pair-programmer and system assistant.
///
/// Once started, you can use Slash Commands in the TUI:
///   /help      - Show the full user manual
///   /undo      - Revert the last file modifications
///   /safemode  - Toggle blocking approvals (ON/OFF)
///   /switch    - Hot-swap the inference model
///   /tool      - Test a tool directly (Diagnostic Mode)
#[derive(Parser, Debug)]
#[command(
    name = "tempest_ai",
    version,
    about = "🌪️ Tempest AI: The Hardware-Aware, Local-Inference Autonomous Engineer.",
    after_help = "LAUNCH MODES:\n  ./tempest_ai          Launch high-fidelity TUI (Ollama)\n  ./tempest_ai --mlx    Launch high-fidelity TUI (Native Apple Silicon)\n  ./tempest_ai --web    Launch Standalone Web Command Center\n  ./tempest_ai --cli    Launch standard command-line interface\n\nFor the full v0.4.0 Operational Manual, launch the TUI and type '/help'."
)]
pub(crate) struct Cli {
    /// Ollama model to use (overrides config and OLLAMA_MODEL env var)
    #[arg(short, long)]
    pub(crate) model: Option<String>,

    /// Disable colored output
    #[arg(long)]
    pub(crate) no_color: bool,

    /// Path to a TOML config file
    #[arg(short = 'C', long)]
    pub(crate) config: Option<String>,

    /// Run the Tempest Headless Background Watcher
    #[arg(long)]
    pub(crate) daemon: bool,

    /// Install the Tempest Daemon to run automatically on system boot (requires Root)
    #[arg(long)]
    pub(crate) install_daemon: bool,

    /// Run the original Tempest CLI (Command Line Interface) mode
    #[arg(short = 'c', long)]
    pub(crate) cli: bool,

    /// Seed the MemoryStore database with Core Agent Instructions for system resilience
    #[arg(long)]
    pub seed_memory: bool,

    /// Connect to remote Ollama cloud instance via SSH tunnel
    #[arg(long)]
    pub cloud: bool,

    /// Use the MLX Backend (Apple Silicon Neural Engine + GPU) instead of Ollama
    #[arg(long)]
    pub(crate) mlx: bool,

    /// Enable Test-Driven Development (TDD) Mode (Red-Green-Refactor)
    #[arg(long)]
    pub(crate) tdd: bool,

    /// Use Google Gemini API as the Backend (requires GEMINI_API_KEY env var)
    #[arg(long)]
    pub(crate) gemini: bool,

    /// Use OpenAI API as the Backend (requires OPENAI_API_KEY env var)
    #[arg(long)]
    pub(crate) openai: bool,

    /// Use Anthropic Claude API as the Backend (requires ANTHROPIC_API_KEY env var)
    #[arg(long)]
    pub(crate) anthropic: bool,

    /// Use OpenRouter API as the Backend (requires OPENROUTER_API_KEY env var)
    #[arg(long)]
    pub(crate) openrouter: bool,

    /// Custom OpenAI-compatible base URL for --bridge or --openai (e.g. http://localhost:8000/v1)
    #[arg(long)]
    pub(crate) bridge_url: Option<String>,

    /// MLX Quantization variant (e.g. Q4_K_M, Q8_0)
    #[arg(long)]
    pub(crate) quant: Option<String>,

    /// Enable Paged Attention for the MLX Backend (Experimental)
    #[arg(long)]
    pub(crate) paged_attn: bool,

    /// Use the AI Bridge (Universal Model Access) to connect to any provider
    #[arg(long)]
    pub(crate) bridge: bool,

    /// Start as a headless MCP Server (JSON-RPC over stdio) for IDE integration
    #[arg(long)]
    pub(crate) mcp_server: bool,

    /// Use LM Studio (Local OpenAI-compatible API) as the inference backend
    #[arg(long)]
    pub(crate) lmstudio: bool,

    /// Use Kalosm (Native GPU) as the inference backend
    #[arg(long)]
    pub(crate) kalosm: bool,

    /// Start the Tempest Nexus Web Server (WebSocket API)
    #[arg(long)]
    pub(crate) web: bool,

    /// Port for the Tempest Nexus Web Server (Default: 8080)
    #[arg(short, long)]
    pub port: Option<u16>,

    /// Port for the Prometheus Metrics Exporter (Default: 7777)
    #[arg(long)]
    pub metrics_port: Option<u16>,

    /// Hard cap for the PagedAttention memory budget (MB). E.g., 2048 for 2GB.
    #[arg(long)]
    pub pa_memory_mb: Option<usize>,

    /// Enable Safe Mode (block for approvals on file modifications)
    #[arg(short, long)]
    pub safe: bool,

    /// Resume a previous session by providing its Session ID
    #[arg(long)]
    pub resume: Option<String>,
}

fn load_config(cli_config_path: Option<&str>, tui_mode: bool) -> AppConfig {
    let mut paths_to_try: Vec<std::path::PathBuf> = vec![];

    if let Some(p) = cli_config_path {
        paths_to_try.push(std::path::PathBuf::from(p));
    }

    // Check local directory first for developer-centric overrides
    paths_to_try.push(std::path::PathBuf::from("config.toml"));

    if let Some(sudo_user) = std::env::var("SUDO_USER")
        .ok()
        .filter(|s| !s.is_empty() && s != "root")
    {
        cfg_select! {
            unix => {
                let prefixes = ["/home", "/Users"];
                for prefix in prefixes {
                    // Check standard XDG path
                    let p = std::path::PathBuf::from(prefix)
                        .join(&sudo_user)
                        .join(".config")
                        .join("tempest_ai")
                        .join("config.toml");
                    paths_to_try.push(p);

                    // Check macOS Application Support path
                    if prefix == "/Users" {
                        let p_mac = std::path::PathBuf::from(prefix)
                            .join(&sudo_user)
                            .join("Library")
                            .join("Application Support")
                            .join("tempest_ai")
                            .join("config.toml");
                        paths_to_try.push(p_mac);
                    }
                }
            },
            _ => {}
        }
    }

    if let Some(config_dir) = dirs::config_dir() {
        paths_to_try.push(config_dir.join("tempest_ai").join("config.toml"));
    }
    if let Some(home) = dirs::home_dir() {
        paths_to_try.push(home.join(".config").join("tempest_ai").join("config.toml"));
    }

    for path in &paths_to_try {
        let Ok(content) = std::fs::read_to_string(path) else {
            continue;
        };
        match toml::from_str::<AppConfig>(&content) {
            Ok(config) => {
                if !tui_mode {
                    let _ = writeln!(
                        std::io::stdout(),
                        "{} Loaded config from: {}",
                        "⚙️".blue(),
                        path.display()
                    );
                }
                return config;
            }
            Err(err) => {
                let _ = writeln!(
                    std::io::stderr(),
                    "⚠️ Failed to parse config at {}: {}",
                    path.display(),
                    err
                );
            }
        }
    }

    if !tui_mode {
        let _ = writeln!(
            std::io::stdout(),
            "{} No valid config found. Using default settings.",
            "ℹ️".dimmed()
        );
    }
    AppConfig::default()
}

fn print_cli_banner(out: &mut impl std::io::Write) -> std::io::Result<()> {
    let border = "=".repeat(60).blue();
    writeln!(
        out,
        "{border}\n{} {} Mode: ON\nType /help for internal commands or /quit to exit.\n{border}",
        "🚀".green(),
        "Tempest Command".bold()
    )
}

fn print_cli_help(out: &mut impl std::io::Write) -> std::io::Result<()> {
    const COMMANDS: &[(&str, &str)] = &[
        ("/clear", "Wipe conversation history"),
        ("/undo", "Revert the last file modification"),
        ("/checkpoints", "List available undo checkpoints"),
        ("/dream", "Consolidate long-term memory records"),
        ("/tool", "Test a tool directly (usage: /tool <name> <json>)"),
        ("/quit", "Exit Tempest"),
    ];
    writeln!(out, "{}", "Commands:".bold())?;
    for (cmd, desc) in COMMANDS {
        writeln!(out, "  {cmd:<12} — {desc}")?;
    }
    Ok(())
}

struct RuntimeAgent {
    agent: Agent,
    event_tx:
        Arc<parking_lot::Mutex<Option<tokio::sync::mpsc::Sender<tempest_ai::tui::AgentEvent>>>>,
    event_rx: Option<tokio::sync::mpsc::Receiver<tempest_ai::tui::AgentEvent>>,
    tool_tx_opt: Option<tokio::sync::mpsc::Sender<tempest_ai::tui::ToolResponse>>,
}

fn init_tracing_subscriber() {
    #[cfg(feature = "console")]
    {
        let _ = writeln!(
            std::io::stdout(),
            "📡 [CONSOLE]: Initializing console-subscriber on 0.0.0.0:6669..."
        );
        console_subscriber::ConsoleLayer::builder()
            .server_addr(([0, 0, 0, 0], 6669))
            .init();
    }

    #[cfg(not(feature = "console"))]
    {
        tracing_subscriber::fmt()
            .with_writer(std::io::stderr)
            .with_env_filter(tracing_subscriber::EnvFilter::from_default_env())
            .init();
    }
}

fn init_ports_and_metrics(cli: &Cli, config: &AppConfig) -> Result<u16> {
    let nexus_port = cli_launcher::resolve_available_port(
        "Nexus",
        cli.port.or(config.nexus_port).unwrap_or(8080),
    );
    let metrics_port = cli_launcher::resolve_available_port(
        "Metrics",
        cli.metrics_port.or(config.metrics_port).unwrap_or(7777),
    );
    PrometheusBuilder::new()
        .with_http_listener(SocketAddr::from(([0, 0, 0, 0], metrics_port)))
        .install()
        .into_diagnostic()?;
    Ok(nexus_port)
}

async fn build_and_connect_agent(cli: &Cli, config: &AppConfig) -> Result<Option<RuntimeAgent>> {
    let system_prompt = cli_launcher::render_system_prompt_for_os()?;
    let model = cli_launcher::resolve_selected_model(cli, config);
    let (session_id, history_path, memory_store) =
        cli_launcher::init_session_and_memory(config, cli.resume.as_deref())?;

    if cli.seed_memory {
        cli_launcher::seed_core_memories(&memory_store);
        return Ok(None);
    }

    let sub_agent_model = config
        .sub_agent_model
        .clone()
        .unwrap_or_else(|| "llama3.2:1b".to_string());
    let embedding_model = config
        .embedding_model
        .clone()
        .unwrap_or_else(|| "mxbai-embed-large".to_string());
    let mode = cli_launcher::resolve_agent_mode(cli);

    if cli.mlx && cfg!(not(target_os = "macos")) {
        let _ = writeln!(
            std::io::stdout(),
            "{} MLX Backend is only available on macOS (Apple Silicon). Defaulting to Ollama...",
            "⚠️".yellow()
        );
    }

    let quant = cli
        .quant
        .as_deref()
        .or(config.mlx_quant.as_deref())
        .unwrap_or("Q4_K_M")
        .to_string();

    if !cli.cli {
        cli_launcher::print_startup_banner(cli, config, &model, &quant);
    }

    let event_tx = Arc::new(parking_lot::Mutex::new(None));
    let mut event_rx = None;
    let (tool_tx, tool_rx_internal) =
        tokio::sync::mpsc::channel::<tempest_ai::tui::ToolResponse>(1);
    let mut tool_tx_opt = None;
    if cli.mcp_server || cli.web {
        let (tx, rx) = tokio::sync::mpsc::channel(100);
        *event_tx.lock() = Some(tx);
        event_rx = Some(rx);
        tool_tx_opt = Some(tool_tx);
    }

    let agent = Agent::new(
        mode,
        model,
        quant,
        system_prompt,
        history_path,
        session_id,
        memory_store,
        sub_agent_model,
        embedding_model,
        event_tx.clone(),
        cli_launcher::build_agent_config(cli, config),
    )
    .await?;

    if cli.web || cli.mcp_server {
        *agent.tool_rx.lock().await = Some(tool_rx_internal);
    }

    agent
        .check_connection()
        .await
        .map_err(|e| miette::miette!("Agent Error: {}", e))?;

    let _ = agent.load_history();
    let _ = agent
        .initialize_mcp(config.mcp_servers.clone().unwrap_or_default())
        .await;
    let _ = agent.resume_session();
    if cli.safe {
        agent.set_safe_mode(true);
    }

    Ok(Some(RuntimeAgent {
        agent,
        event_tx,
        event_rx,
        tool_tx_opt,
    }))
}

async fn dispatch_agent_mode(
    runtime: RuntimeAgent,
    cli: &Cli,
    config: &AppConfig,
    nexus_port: u16,
) -> Result<()> {
    let RuntimeAgent {
        agent,
        event_tx,
        event_rx,
        tool_tx_opt,
    } = runtime;

    cli_launcher::spawn_background_services(&agent, cli, nexus_port);
    if !cli.cli && !cli.mcp_server {
        let _ = writeln!(std::io::stdout(), "{} Launching TUI...", "🚀".green());
    }

    if cli.web {
        cli_launcher::run_web_mode(agent, cli, nexus_port, event_rx, tool_tx_opt).await;
        return Ok(());
    }
    if cli.mcp_server {
        cli_launcher::run_mcp_mode(agent, &event_tx, event_rx).await;
        return Ok(());
    }
    if cli.cli {
        let res = run_cli_mode(agent.clone()).await;
        agent.shutdown().await;
        agent.print_interaction_summary();
        return res.map_err(|e| miette::miette!("CLI Mode error: {}", e));
    }

    cli_launcher::run_tui_mode_app(agent, config).await
}

#[tokio::main(flavor = "multi_thread")]
async fn main() -> Result<()> {
    init_tracing_subscriber();

    let cli = Cli::parse();
    let initial_config = load_config(
        cli.config.as_deref(),
        !cli.web && !cli.cli && !cli.mcp_server,
    );
    let nexus_port = init_ports_and_metrics(&cli, &initial_config)?;

    if cli.install_daemon {
        tempest_ai::daemon::install_daemon();
        return Ok(());
    }
    if cli.daemon {
        tempest_ai::daemon::run_daemon().await;
        return Ok(());
    }
    if cli.no_color {
        colored::control::set_override(false);
    }

    let config = load_config(cli.config.as_deref(), !cli.cli);
    if let Some(runtime) = build_and_connect_agent(&cli, &config).await? {
        dispatch_agent_mode(runtime, &cli, &config, nexus_port).await?;
    }
    Ok(())
}

async fn run_cli_mode(agent: Agent) -> Result<()> {
    use rustyline::DefaultEditor;
    let mut rl = DefaultEditor::new().into_diagnostic()?;
    let stop_flag = std::sync::Arc::new(std::sync::atomic::AtomicBool::new(false));

    let mut out = std::io::stdout();
    let _ = print_cli_banner(&mut out);

    loop {
        let readline = rl.readline(">> ");
        match readline {
            Ok(line) => {
                let p = line.trim();
                if p.is_empty() {
                    continue;
                }
                let _ = rl.add_history_entry(p);

                if p == "/quit" || p == "/exit" {
                    break;
                }
                if p == "/clear" {
                    agent.clear_history();
                    let _ = writeln!(out, "{} History wiped.", "🧹".yellow());
                    continue;
                }
                if p == "/undo" {
                    match agent.checkpoint_mgr.lock().undo() {
                        Ok(summary) => {
                            let _ = writeln!(out, "{}", summary);
                        }
                        Err(msg) => {
                            let _ = writeln!(out, "{} {}", "⚠️".yellow(), msg);
                        }
                    }
                    continue;
                }
                if p == "/checkpoints" {
                    let _ = writeln!(out, "{}", agent.checkpoint_mgr.lock().list_checkpoints());
                    continue;
                }
                if p == "/dream" {
                    let _ = writeln!(out, "💤 Entering memory consolidation phase (dreaming)...");
                    match agent.consolidate_memories().await {
                        Ok(summary) => {
                            let _ = writeln!(out, "✨ {}", summary);
                        }
                        Err(e) => {
                            let _ = writeln!(
                                out,
                                "{} Memory consolidation failed: {}",
                                "⚠️".yellow(),
                                e
                            );
                        }
                    }
                    continue;
                }
                if p == "/help" {
                    let _ = print_cli_help(&mut out);
                    continue;
                }

                if p.starts_with("/tool ") {
                    let parts: Vec<&str> = p.splitn(3, ' ').collect();
                    if let [_, tool_name, rest @ ..] = parts.as_slice() {
                        let args_str = rest.first().copied().unwrap_or("{}");
                        match serde_json::from_str::<serde_json::Value>(args_str) {
                            Ok(json_args) => {
                                if let Some(tool) = agent.get_tool_by_name(tool_name) {
                                    let ctx = agent.get_tool_context().await;
                                    match tool.execute(&json_args, ctx).await {
                                        Ok(msg) => {
                                            let _ = writeln!(
                                                out,
                                                "{} {}",
                                                "🛠️ Tool Success:".green(),
                                                msg
                                            );
                                        }
                                        Err(e) => {
                                            let _ =
                                                writeln!(out, "{} {}", "⚠️ Tool Error:".red(), e);
                                        }
                                    }
                                } else {
                                    let _ = writeln!(
                                        out,
                                        "{} Tool '{}' not found in registry.",
                                        "⚠️".yellow(),
                                        tool_name
                                    );
                                }
                            }
                            Err(e) => {
                                let _ =
                                    writeln!(out, "{} Invalid JSON arguments: {}", "⚠️".red(), e);
                            }
                        }
                    } else {
                        let _ = writeln!(
                            out,
                            "{} Usage: /tool <tool_name> <json_args>",
                            "⚠️".yellow()
                        );
                    }
                    continue;
                }

                if let Err(e) = agent.run(p.to_string(), stop_flag.clone()).await {
                    let _ = writeln!(out, "{} {}", "❌ Error:".red().bold(), e);
                }
            }
            Err(rustyline::error::ReadlineError::Interrupted)
            | Err(rustyline::error::ReadlineError::Eof) => break,
            Err(err) => {
                let _ = writeln!(out, "Error: {:?}", err);
                break;
            }
        }
    }
    Ok(())
}
