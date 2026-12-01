# 🌪️ Tempest AI: Knowledge Graph & Architecture Reference (v0.3.9 "Cyber-Orchestrator")

This document provides the authoritative architectural map, data flows, and subsystem specifications for the Tempest AI engine. It is optimized for pre-baked RAG knowledge ingestion into local LLMs.

---

## 🧠 Core System Architecture (Mermaid)

```mermaid
graph TD
    %% User Interfaces & Ingress
    User((USER)) -->|Terminal TUI| TUI[src/tui.rs: Terminal Dashboard]
    User -->|Web Studio UI| WebUI[tempest-web: React + Vite HUD]
    WebUI -->|WebSocket JSON-RPC| Nexus[src/nexus.rs: Tempest Nexus Server]
    Main[src/main.rs: Binary Entry] -->|Load Config| AppConfig[config.toml]
    Main -->|Boot Engine| Agent[src/agent.rs: Agent Orchestrator]

    %% Orchestration & Event Loop
    TUI -->|AgentEvent Bus| Agent
    Nexus -->|Turn Stream| Agent
    Agent -->|State Machine| State[Thinking / PendingTools / Executing / Done]

    %% Inference Engine
    Agent -->|Inference Boundary| Inference[src/inference.rs: Backend Abstract]
    Inference -->|Native Local| MLX[Apple Metal GPU / MLX]
    Inference -->|Local Ollama| Ollama[Ollama Server - lfm2.5:8b]
    Inference -->|Cloud Bridge| AIBridge[src/ai_bridge.rs: Provider Abstraction]
    AIBridge -->|API Stream| Gemini[Google Gemini API]
    AIBridge -->|API Stream| OpenAI[OpenAI API]

    %% Tooling Subsystem
    Agent -->|Tool Dispatch| ToolRegistry[src/tools/mod.rs: Native & MCP Registry]
    ToolRegistry -->|AST Impact Scan| BlastRadius[src/tools/blast_radius.rs: AST Impact Analyzer]
    ToolRegistry -->|Ollama Model Creator| CreateModel[src/tools/create_model.rs: Model Studio Engine]
    ToolRegistry -->|Sub-agent ACP| AgentOps[src/tools/agent_ops.rs: Sub-Agent Spawner]
    ToolRegistry -->|External Tools| MCP[src/mcp.rs: Model Context Protocol]

    %% Safety & Context Control
    Agent -->|Guard Rails| Sentinel[src/sentinel.rs: Loop & Privilege Guards]
    Agent -->|Context Compaction| ContextMgr[src/context_manager.rs: Token Pressure Handler]
    Agent -->|File Backups & Diffs| Checkpoint[src/checkpoint.rs: Reversible Git-like Diffs]
    Checkpoint -->|Snapshot Storage| Backups[(.tempest/backups)]

    %% Memory Subsystem
    Agent -->|Vector RAG| ToolRAG[src/tool_rag.rs: Tool RAG Engine]
    Agent -->|Memory Persistence| MemoryStore[src/memory.rs: Memory & SKG Engine]
```

---

## 🛰️ Subsystem Specifications & Module Map

### 1. Engine Orchestration (`src/agent.rs`)
- **Turn State Machine**: Explicit transitions (`Thinking` ➔ `PendingTools` ➔ `ExecutingTools` ➔ `StreamingContent` ➔ `Done`).
- **Slash Commands**: Intercepts `/blast-radius`, `/create-model`, `/safemode`, `/toggle_hardcore`, and `/switch`. Automatically records turn outputs into history and streams events to both TUI and Web UI.
- **Session Context**: Automatically injects system prompts, tool schemas, active rules (`AGENTS.md`), and workspace context prior to LLM inference.

### 2. Model Creation Engine (`src/tools/create_model.rs` & `/create-model`)
- Constructs valid Ollama `Modelfile` definitions incorporating:
  - **Base Model Inheritance** (`FROM <base_model>`)
  - **LoRA Adapter pairing** (`ADAPTER <path.gguf>`)
  - **Pre-baked RAG Knowledge File Ingestion** (`SYSTEM <rag_file_contents>`)
  - **Hyperparameters** (`PARAMETER num_ctx <tokens>`, `PARAMETER temperature <temp>`)

### 3. AST Blast Radius Impact Analyzer (`src/tools/blast_radius.rs` & `/blast-radius`)
- Uses `arborium` tree-sitter parsers to perform workspace-wide AST analysis.
- Supports both **Symbol-level** (`fn`, `struct`, `class`, `enum`) and **File-level** (auto-extracting all declared public definitions inside a target file) risk scoring.
- Computes caller dependencies and assigns risk levels: 🟢 LOW (< 5 refs), 🟡 MEDIUM (5–15 refs), 🔴 HIGH (> 15 refs).

### 4. Tempest Nexus Web Server (`src/nexus.rs` & `tempest-web`)
- Provides real-time bidirectional WebSocket communication (`http://localhost:8080`).
- Streams `StreamToken`, `ReasoningToken`, `InferenceMetrics`, `FileTree`, `FileContent`, and `TurnReviewRequest` events to React/Zustand client applications.

### 5. Sentinel Safety & Checkpoint System (`src/sentinel.rs` & `src/checkpoint.rs`)
- **Sentinel**: Detects infinite loops, privilege escalations, context window pressure, and hallucinated tool calls.
- **CheckpointManager**: Automatically creates file diff snapshots before executing modifying tools, enabling full workspace undo functionality (`/undo`).

---

## 🛠️ Tool Calling Protocol & JSON Schema

When generating tool calls, models MUST emit clean, structured JSON matching `AgentTool` definitions:

```json
{
  "tool": "analyze_blast_radius",
  "arguments": {
    "symbol": "CreateModelTool",
    "search_path": "."
  }
}
```

---

## 🧪 Verification & Best Practices
- **Rust Backend**: Build with `cargo build --release`, run tests with `cargo test`.
- **Web UI**: Type-check with `npx tsc --noEmit`, lint with `npm run lint`.
- **Model Ingestion**: When compiling custom models, embed `KNOWLEDGE_GRAPH.md` via `--rag KNOWLEDGE_GRAPH.md` to ensure maximum architectural grounding.
