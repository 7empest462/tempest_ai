# 🌪️ Tempest AI `v0.4.0` — "Command Center"

[![Download Latest Release](https://img.shields.io/badge/Download-Latest%20Release-blue?style=for-the-badge&logo=github)](https://github.com/7empest462/tempest_ai/releases/latest)

![License](https://img.shields.io/badge/license-Source--Available-blue?style=flat-square)
![GitHub Stars](https://img.shields.io/github/stars/7empest462/tempest_ai?style=flat-square&color=yellow)
![Rust Version](https://img.shields.io/badge/rust-1.100%2B%20(2024)-orange?style=flat-square&logo=rust)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=flat-square&logo=typescript&logoColor=white)
![WebAssembly](https://img.shields.io/badge/wasm-654FF0?style=flat-square&logo=webassembly&logoColor=white)
![Engine](https://img.shields.io/badge/backend-MLX%20%7C%20Ollama%20%7C%20OpenAI%20%7C%20Anthropic%20%7C%20Gemini%20%7C%20OpenRouter-blueviolet?style=flat-square)
![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Linux%20%7C%20Web-lightgrey?style=flat-square)

**The Hardware-Aware, Local-Inference Autonomous Engineer.**

Tempest AI is a high-performance, Rust-based autonomous agent designed to be your local "Principal Engineer." The **v0.4.0** release builds on the Command Center architecture with:
- **🎮 Optional Game Master & Social Memory**: Real-time game-engine pairing extracted into an optional workspace crate (`crates/tempest-game-master`, enabled via `--features game-master`) with NPC social memory, moral dilemmas, player telemetry, and a lazy-loaded Web Command Center panel (`GameMasterPanel`) omitted from default builds.
- **💥 AST Blast Radius & Custom Model Builder**: Tree-sitter workspace impact analysis (`/blast-radius`, `BlastRadiusModal`) and custom Ollama Modelfile creation with LoRA adapters and RAG ingestion (`/create-model`, `ModelBuilderModal`).
- **🛡️ Overwatch & Modular Core**: Dedicated `src/overwatch/` schema and runtime guards, modularized `agent`, `inference`, `nexus`, `tui`, and `ai_bridge` subsystems, plus consolidated integration tests (`tests/integration/`) and `pprof` flamegraph benchmarking (`benches/tool_performance.rs`).
- **🎨 WebGPU Neon Vortex Dashboard**: Hardware-accelerated fluid-neon visual animations directly in your browser or editor sidebar via WebGPU/WebGL auto-negotiation, built-in panic boundaries, and background layout safety.
- **⚡ Sandboxed WASM Compiler Caching**: Zero-overhead execution of local WASM tools via Wasmtime compiler caching and direct instantiation, bypassing expensive runtime Linker allocations.
- **🛡️ Physical RAM Guards & Safety Nets**: Dynamic 90% physical VRAM checks, localized process-level CPU/RAM metrics monitoring, and destructive file override protection guards to shield your workspace.
- **🔌 Model Context Protocol (MCP)**: Native integration with external tools and asynchronous sub-agent delegation via the Agent Client Protocol (ACP).

---

## 🕹️ Available Interfaces

- **🧠 Reasoning Monitor**: Live-streaming "Internal Monologue" stream showing the agent's thought process in real-time.
- **🚀 Mission Control Stepper**: Visual lifecycle tracking (Thinking → Planning → Executing) with pulse animations.
- **📦 Single-Binary Portable**: Web assets are embedded in the Rust binary — no external `dist` folder required.
- **💬 Neural Chat**: Conversational AI interface for autonomous engineering tasks
- **📂 File Explorer**: Full filesystem traversal with scrollable navigation and back-button support
- **📄 Code Deck**: Syntax-highlighted file viewer with inline editing and persistent save-to-disk
- **🖥️ PTY Terminal**: Real `zsh` session via `portable-pty` + `xterm.js` with auto-resize
- **🔍 Code Search**: Project-wide `grep` search — click results to open files in the editor
- **📊 Live Telemetry**: Real-time CPU, GPU (Metal/Linux), and RAM metrics in the header bar
- **🔀 Backend Switcher**: Toggle between MLX, Ollama, OpenAI, Anthropic, Gemini, OpenRouter, AI Bridge, and LM Studio

```bash
# Launch the Standalone Web Command Center
./target/release/tempest_ai --web --mlx        # Apple Silicon (Metal + Neural Engine)
./target/release/tempest_ai --web              # Default: Ollama backend
./target/release/tempest_ai --web --lmstudio   # LM Studio (local OpenAI-compatible API)
./target/release/tempest_ai --gemini           # Google Gemini API
./target/release/tempest_ai --openai           # OpenAI API
./target/release/tempest_ai --anthropic        # Anthropic Claude API
./target/release/tempest_ai --openrouter       # OpenRouter API
```

### 📟 "Cyber-Orchestrator" TUI
An industrial, high-fidelity terminal dashboard for full-screen autonomous workflows.

- **🦾 Smart Orchestrator Panel**: Context-aware suggestions based on your selected file
- **⚡ High-Velocity Shortcuts**: Numeric keys `1-5` for instant action dispatch
- **📂 Cyber-Explorer (Ctrl+E)**: Vim-style workspace navigation (`h/j/k/l`)
- **📄 Cyber-Viewer**: High-fidelity code observation pane
- **📊 Mission Control Pulse**: Boxed telemetry sparklines for CPU, GPU, and TPS

```bash
./target/release/tempest_ai       # Default: Ollama Engine
./target/release/tempest_ai --mlx # Premium: MLX Apple Silicon
```

### 💻 VS Code Sidebar
A Vue 3-powered engineering dashboard with glassmorphism design.

- **⚡ Smart Toolbar**: One-click actions — Fix, Explain, Refactor, Comment
- **🧠 Editor Awareness**: Explicit `[EDITOR GROUND TRUTH]` injection for accuracy

### 🖥️ Standard CLI
Lightweight, direct command-line interface for rapid tasks and piping.

```bash
./target/release/tempest_ai --cli
./target/release/tempest_ai --mlx --cli

# Resume a previous session and optionally swap the underlying model backend
./target/release/tempest_ai --cli --resume my_session_123 --gemini
```

---

## ⚙️ Multi-Backend Architecture

Tempest supports nine inference backends, selectable at launch:

| Backend | Flag | Hardware | Description |
|:--------|:-----|:---------|:------------|
| **🍏 MLX** | `--mlx` | Apple Silicon M1–M4 | Native Metal GPU + Neural Engine, ultra-low latency |
| **🧠 Kalosm** | `--kalosm` | Any (GPU/CPU) | Native Rust-based local inference using the Kalosm framework |
| **🐋 Ollama** | *(default)* | Any | Cross-platform local inference via Ollama API (native tool calling + fallback) |
| **🌐 Gemini** | `--gemini` | Any | Google Gemini API with smart 503 fallback routing (2M context window) |
| **🤖 OpenAI** | `--openai` | Any | OpenAI API (`OPENAI_API_KEY`, 1.05M context window) |
| **🧭 Anthropic** | `--anthropic` | Any | Anthropic Claude API (`ANTHROPIC_API_KEY`, 1M context window) |
| **🔀 OpenRouter** | `--openrouter` | Any | Multi-provider OpenRouter gateway (`OPENROUTER_API_KEY`, 200K context window) |
| **⚡ AI Bridge** | `--bridge` | Any | Custom OpenAI-compatible endpoints via `--bridge-url <URL>` (defaults to `http://127.0.0.1:11434/v1`) |
| **🔬 LM Studio** | `--lmstudio` | Any | Local LM Studio integration |

### Using Cloud & Local Backends
- **Google Gemini**: `export GEMINI_API_KEY="..."` and run `./target/release/tempest_ai --gemini`. Defaults to `gemini-4-hydrogen` (override via `gemini_model` in `config.toml`).
- **OpenAI**: `export OPENAI_API_KEY="..."` and run `./target/release/tempest_ai --openai`. Defaults to `gpt-6.2-sol` (override via `openai_model` in `config.toml`).
- **Anthropic**: `export ANTHROPIC_API_KEY="..."` and run `./target/release/tempest_ai --anthropic`. Defaults to `claude-sonnet-5-5` (override via `anthropic_model` in `config.toml`).
- **OpenRouter**: `export OPENROUTER_API_KEY="..."` and run `./target/release/tempest_ai --openrouter`. Defaults to `anthropic/claude-sonnet-5-5` (override via `openrouter_model` in `config.toml`).
- **Custom OpenAI-Compatible Endpoint**: Run `./target/release/tempest_ai --bridge --bridge-url http://localhost:8000/v1` (or set `bridge_url` in `config.toml`).
- **Kalosm**: Launch with `./target/release/tempest_ai --kalosm`. Set `kalosm_model` in `config.toml` to a valid local GGUF model path.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│              Tempest AI (Rust Core)              │
│  Agent → Inference → Tools → Checkpoint → TUI   │
├─────────────────────────┬───────────────────────┤
│   Nexus WebSocket       │   tempest-wasm        │
│   (axum + portable-pty) │   (wasm-bindgen)      │
├─────────────────────────┼───────────────────────┤
│   Web Command Center    │   VS Code Extension   │
│   (Vite + xterm.js)     │   (Vue 3)             │
└─────────────────────────┴───────────────────────┘
```

### Key Subsystems
- **Agent Orchestration** (`src/agent/`): State machine driving the turn lifecycle — Thinking → PendingTools → ExecutingTools → Done
- **Nexus WebSocket Engine** (`src/nexus/`): Real-time bridge serving the Web Command Center — telemetry, file I/O, PTY terminal, code search, and feature advertisement over WebSocket
- **Inference Backends** (`src/inference/`, `src/ai_bridge/`): Unified abstraction across MLX, Ollama, Kalosm, LM Studio, Google Gemini, OpenAI, Anthropic, OpenRouter, and custom OpenAI-compatible bridges
- **Overwatch Guards** (`src/overwatch/`): Schema-driven runtime safety guards and execution constraints
- **Game Master (Optional)** (`crates/tempest-game-master/`): Optional Cargo feature (`--features game-master`) for game-engine director, NPC social memory, moral dilemmas, and player telemetry integration
- **Tool System** (`src/tools/`): Extensible tool registry with parallel execution, AST blast-radius analysis, custom model creation, and automatic checkpointing
- **Sentinel Guards** (`src/sentinel.rs`): Runtime safety — loop detection, context pressure, hallucination checks
- **Context Manager** (`src/context_manager.rs`): Token-aware history compaction via sub-model summarization
- **Checkpoint System** (`src/checkpoint.rs`): Reversible file-change batches with diff preview and `/undo` support
- **MCP Integration** (`src/mcp.rs`): Dynamic tool discovery from external MCP servers

---

## 🚀 Key Abilities
- **🔌 MCP Protocol Support**: Native integration with any Model Context Protocol server
- **⚡ Parallel Tool Execution**: Independent tool calls dispatched concurrently
- **⏪ Multi-Level Undo**: Automatic file snapshots before every modification — `/undo` to revert
- **🔥 Hardcore Mode**: Zero-tolerance execution profile with ruthless context compaction and strict task-driven behavior via `/toggle_hardcore`
- **🔄 Session Resumption**: Resume past interactions and chat histories with `--resume <session_id>` while seamlessly swapping AI models
- **📊 Real-Time Telemetry**: CPU, GPU (Metal/Linux), and RAM monitoring via `tempest-monitor`
- **📦 Standalone Portable**: Web Command Center assets embedded via `include_dir` for single-file deployment
- **🛡️ Safe Mode**: Visual diff previews for all proposed changes during the approval phase
- **🧠 MLX Stabilization**: Hard hardware RAM capping (90% ceiling) and Prefix Cache eviction (16 sequences) for unbounded uptime on Apple Silicon
- **📡 Port Negotiation**: Automatic upward port scanning for Nexus (8080+) and Metrics (7777+) to prevent startup collisions
- **📦 Unified Library**: Core engine as a standalone Rust crate for WASM, VS Code, and CLI targets

---

## 🛠️ Quick Start

### Prerequisites
- **Rust** 1.100+ (Edition 2024) with `wasm32-unknown-unknown` target
- **Node.js** 18+ (for the Web Command Center)
- **wasm-pack** (`cargo install wasm-pack`)
- One of: Ollama, MLX-compatible Mac, LM Studio, or an API key (Gemini, OpenAI, Anthropic, OpenRouter)

### 1. Clone & Build
```bash
git clone https://github.com/7empest462/tempest_ai.git
cd tempest_ai
./tempest.sh build                          # Default build (WASM, Vite frontend, Rust core)
./tempest.sh build --features game-master   # Optional: include the Game Master & Social Memory crate
```

### 2. Launch

```bash
# Web Command Center (Standalone)
./target/release/tempest_ai --web --mlx

# TUI Mode
./target/release/tempest_ai --mlx

# CLI Mode
./target/release/tempest_ai --cli

# MCP Server (JSON-RPC over stdio)
./target/release/tempest_ai --mcp_server
```

### 3. Access the Web Command Center
Open **`http://localhost:8080`** in your browser after launching with `./tempest.sh web`.

---

## Getting Started: Configuration

Tempest AI reads settings from a local `config.toml`. To keep your personal settings private and make onboarding easy for new users, the repository includes a `config.example.toml` you can copy and customize locally. The repository’s `.gitignore` excludes `config.toml` by default.

1. Create your local config from the example:
```bash
cp config.example.toml config.toml
```

2. Run the test suite:
```bash
cargo test
```

## 📦 Project Structure

```
tempest_ai/
├── src/                  # Rust core — agent, inference, tools, nexus, TUI
│   ├── agent/            # Orchestration state machine & planner/executor
│   ├── inference/        # Backend abstraction (MLX, Ollama, Kalosm, Gemini, OpenAI, Anthropic, OpenRouter, Bridge)
│   ├── nexus/            # WebSocket engine (telemetry, PTY, file I/O, optional Game Master)
│   ├── tui/              # Cyber-Orchestrator terminal dashboard
│   ├── overwatch/        # Schema & runtime safety guards
│   ├── tools/            # Native & SKG tool implementations
│   ├── sentinel.rs       # Runtime safety guards
│   ├── checkpoint.rs     # Reversible file changes
│   └── mcp.rs            # MCP client integration
├── crates/
│   └── tempest-game-master/ # Optional Game Master crate (--features game-master)
├── tests/integration/    # Consolidated integration test suite
├── benches/              # Criterion + pprof flamegraph benchmarks
├── tempest-wasm/         # WASM crate (Rust 2024, wasm-bindgen dashboard)
├── tempest-web/          # React + Vite + TypeScript Web Command Center
│   ├── src/App.tsx       # Command Center layout & routing (lazy-loads GameMasterPanel)
│   ├── src/components/   # Chat, Monaco editor, PTY, BlastRadius, optional GameMaster UI
│   ├── src/hooks/        # Nexus WebSocket hooks
│   └── src/store.ts      # Zustand application state
├── vscode-tempest/       # VS Code extension (Vue 3)
├── tempest.sh            # Unified build/launch orchestrator
├── config.example.toml   # Example configuration template
└── MANUAL.md             # TUI keyboard shortcuts & slash-command reference
```

---

## 🔧 Configuration

Configuration is loaded from `config.toml` (lookup order: `--config` flag → `./config.toml` → `~/.config/tempest_ai/config.toml`).

Key fields:
- `mlx_model` — Default MLX model preset for Apple Silicon
- `planner_model` / `executor_model` — Model routing for planning vs. execution phases
- `safe_mode` — Persistent toggle for execution safety (diff approval before changes)
- `tui_theme` — Persistent TUI aesthetic (Ocean, Mocha, Solarized)
- `nexus_port` / `metrics_port` — Custom overrides for web and telemetry services

---

## ⚖️ License
Tempest AI is released under the **Tempest AI Source-Available License**.
- **Free for Personal, Educational, and Internal Business use.**
- **All commercial rights are exclusively reserved by Robert Simens.**

---

**Tempest AI is built for engineers who value privacy, speed, and autonomous reliability.** 🌬️🦾
