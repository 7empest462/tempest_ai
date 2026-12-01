# AGENTS.md

This file provides authoritative guidance for AI coding assistants working in this repository.

## Primary development commands

### Rust backend (root crate)
- Build (debug): `cargo build`
- Build (release): `cargo build --release`
- Run default TUI mode: `cargo run --release`
- Run Web Studio mode: `cargo run -- --web`
- Run CLI mode (non-TUI): `cargo run --release -- --cli`
- Run with MLX backend (Apple Silicon): `cargo run --release -- --mlx`
- Run as MCP server (JSON-RPC over stdio): `cargo run --release -- --mcp_server`
- Run tests: `cargo test`
- Run a single test (exact): `cargo test checkpoint::tests::test_checkpoint_and_undo -- --exact`
- Run benchmarks: `cargo bench`
- Lint: `cargo clippy --all-targets --all-features`
- Format: `cargo fmt --all`

### Web Studio UI (`tempest-web/`)
- Install deps: `npm install`
- Type-check: `npx tsc --noEmit`
- Lint & auto-fix: `npm run lint`
- Build production: `npm run build`

### VS Code extension (`vscode-tempest/`)
- Install deps: `npm install`
- Compile extension: `npm run compile`
- Watch mode: `npm run watch`

## Configuration and runtime notes
- Main config lookup order is implemented in `src/main.rs`:
  1. `--config` path if provided
  2. `./config.toml` (repo-local override)
  3. OS config locations (for example `~/.config/tempest_ai/config.toml`)
- Repository-local `config.toml` is actively used for model routing and sampling defaults (`model = "lfm2.5:8b"`).
- Metrics exporter starts at process boot and binds to `0.0.0.0:7777`.

## High-level architecture
### 1) Entry and mode selection
- `src/main.rs` is the executable entrypoint and orchestrates:
  - CLI parsing (`--cli`, `--mlx`, `--web`, `--bridge`, `--mcp_server`, daemon modes)
  - Config loading and model selection
  - `Agent::new(...)` construction
  - Runtime path selection: TUI loop, Web Nexus server (`src/nexus.rs`), CLI loop, or MCP server.

### 2) Agent orchestration state machine
- `src/agent.rs` contains the core orchestration logic:
  - `AgentStreamState` models turn lifecycle (`Thinking`, `PendingTools`, `ExecutingTools`, `StreamingContent`, `Done`).
  - Planner/executor phase switching is explicit via `AgentPhase` and model routing.
  - Intercepts slash commands (`/blast-radius`, `/create-model`, `/safemode`, `/toggle_hardcore`, `/switch`). Automatically records turn history and streams real-time events to clients.
  - `run(...)` drives iterative transitions until completion/interrupt.
- `initialize_session(...)` composes system prompt + tool schema + active rule injections before each user turn.

### 3) Inference backends and streaming
- `src/inference.rs` abstracts inference behind `Backend`:
  - Ollama backend (`lfm2.5:8b` default)
  - MLX backend on macOS (with optional paged attention)
  - AI bridge backend for provider abstraction (`src/ai_bridge.rs`)
- `stream_chat(...)` is the token/tool-call streaming boundary used by the agent loop.

### 4) Tooling architecture
- Tool trait and shared context live in `src/tools/mod.rs` (`AgentTool`, `ToolContext`).
- Registered native tools include:
  - `BlastRadiusTool` (`src/tools/blast_radius.rs`): AST tree-sitter workspace scanning and caller risk assessment.
  - `CreateModelTool` (`src/tools/create_model.rs`): Custom Ollama Modelfile creation with LoRA adapter and pre-baked RAG ingestion.
- Execution path:
  - Tool calls are normalized/repaired, deduplicated, then dispatched via `executor_dispatch(...)`.
  - Modifying tools are checkpointed and can be reverted (`/undo`).

### 5) Web Studio & Nexus Server (`src/nexus.rs` & `tempest-web`)
- `src/nexus.rs` spawns an asynchronous JSON-RPC WebSocket server (`http://localhost:8080`).
- Serves real-time tokens, telemetry, file system tree, file content, and turn review requests to `tempest-web` React/Zustand client.

### 6) Safety and context control layers
- `src/sentinel.rs` applies runtime guards (loop/repetition detection, context pressure, privilege warnings, hallucination checks, thermal/build checks).
- `src/context_manager.rs` tracks token pressure and performs history compaction through a sub-model when context is near saturation.
- `src/checkpoint.rs` provides reversible file-change batches with diff preview support and undo stack behavior.

### 7) TUI event-driven UI
- `src/tui.rs` implements the terminal dashboard and event bus (`AgentEvent`).
- Main loop receives streamed tokens/status updates and supports command palette, explorer, and telemetry HUD.

### 8) MCP integration model
- External MCP clients are implemented in `src/mcp.rs`.
- `Agent::initialize_mcp(...)` connects to configured servers, discovers tools dynamically, and registers proxied MCP tools into the same tool registry path as native tools.

## Additional repository context relevant to agents
- `README.md` is the authoritative user-facing quick-start and feature overview.
- `MANUAL.md` documents slash commands and runtime behavior details used by TUI/CLI flows.
- `KNOWLEDGE_GRAPH.md` visualizes system architecture, data flow, and tool calling schemas.
