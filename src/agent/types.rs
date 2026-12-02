// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use crate::inference::{AgentMode, Backend};
use crate::memory::MemoryStore;
use dashmap::DashMap;
use ollama_rs::generation::chat::ChatMessage;
use parking_lot::Mutex;
use serde_json::Value;
use std::sync::Arc;
use std::sync::OnceLock;
use std::sync::atomic::AtomicBool;

/// Stack tracking tool repetitions: (tool_name, args_hash, result_snippet)
pub type ToolRepetitionStack = Arc<Mutex<Vec<(String, String, Option<String>)>>>;

#[derive(Clone, Debug, PartialEq, serde::Serialize, serde::Deserialize)]
pub enum AgentPhase {
    Planning,  // Strong reasoning model (DeepSeek R1)
    Execution, // Fast & accurate coding model (Qwen2.5-Coder)
    Testing,   // Verification & error-catching model (Ministral 8B)
}

impl AgentPhase {
    pub fn default_model(&self) -> String {
        match self {
            AgentPhase::Planning => "deepseek-r1:8b".to_string(),
            AgentPhase::Execution => "qwen2.5-coder:7b".to_string(),
            AgentPhase::Testing => "deepseek-r1:8b".to_string(),
        }
    }

    pub fn description(&self) -> &'static str {
        match self {
            AgentPhase::Planning => "Planning Phase (Reasoning)",
            AgentPhase::Execution => "Execution Phase (Coding)",
            AgentPhase::Testing => "Testing Phase (Verification)",
        }
    }
}

pub(super) struct PlannerOutput {
    pub(super) content: String,
    pub(super) reasoning: String,
    pub(super) native_tool_calls: Vec<ollama_rs::generation::tools::ToolCall>,
    /// Tool results that were already executed mid-stream (real-time approval)
    pub(super) executed_mid_stream: Vec<(
        ollama_rs::generation::tools::ToolCall,
        (String, String, bool),
    )>,
    pub(super) kv_cache_hit_pct: Option<f32>,
}

pub(super) static TOOL_BLOCK_RE: OnceLock<Option<regex::Regex>> = OnceLock::new();

#[derive(Debug, Clone)]
pub struct ToolResult {
    pub tool_name: String,
    pub result: String,
    pub is_success: bool,
}

#[derive(Debug, Clone)]
pub enum AgentStreamState {
    /// DeepSeek-R1 is generating its internal <think> block
    Thinking { accumulated: String },
    /// Model is generating the main response content
    StreamingContent { content: String },
    /// Model has suggested tool calls, waiting for approval
    PendingTools {
        tool_calls: Vec<ollama_rs::generation::tools::ToolCall>,
    },
    /// Actively running the approved tool batch
    ExecutingTools {
        tool_calls: Vec<ollama_rs::generation::tools::ToolCall>,
        results: Vec<ToolResult>,
    },
    /// Turn completed
    Done,
}

impl AgentStreamState {
    pub fn name(&self) -> &'static str {
        match self {
            AgentStreamState::Thinking { .. } => "Thinking",
            AgentStreamState::StreamingContent { .. } => "StreamingContent",
            AgentStreamState::PendingTools { .. } => "PendingTools",
            AgentStreamState::ExecutingTools { .. } => "ExecutingTools",
            AgentStreamState::Done => "Done",
        }
    }
}

#[derive(Clone)]
pub struct Agent {
    pub mode: AgentMode,
    pub phase: Arc<Mutex<AgentPhase>>,
    pub backend: Arc<tokio::sync::RwLock<Backend>>,
    pub(super) model: Arc<Mutex<String>>,
    pub history: Arc<Mutex<Vec<ChatMessage>>>,
    pub(super) tools: Arc<DashMap<String, Arc<dyn crate::tools::AgentTool>>>,
    #[allow(
        dead_code,
        reason = "Retained for backward-compatible tool schema storage and unit test assertions"
    )]
    pub(super) tool_registry: Vec<ollama_rs::generation::tools::ToolInfo>,
    pub(super) tool_rag_index: Arc<tokio::sync::RwLock<crate::tool_rag::ToolVectorIndex>>,
    pub(super) system_prompt: String,
    pub(super) recent_tool_calls: Arc<DashMap<String, String>>,
    pub(super) history_path: String,
    pub state_store: Arc<dyn layer0::StateStore + Send + Sync>,
    pub(super) brain_path: std::path::PathBuf,
    pub planning_mode: Arc<Mutex<bool>>,
    pub task_context: Arc<Mutex<String>>,
    pub vector_brain: Arc<Mutex<crate::vector_brain::VectorBrain>>,
    pub sub_agent_model: String,
    pub embedding_model: String,
    pub telemetry: Arc<Mutex<String>>,
    pub is_root: Arc<AtomicBool>,
    pub concurrency_semaphore: Arc<tokio::sync::Semaphore>,
    pub event_tx: Arc<Mutex<Option<tokio::sync::mpsc::Sender<crate::tui::AgentEvent>>>>,
    pub tool_rx:
        Arc<tokio::sync::Mutex<Option<tokio::sync::mpsc::Receiver<crate::tui::ToolResponse>>>>,
    pub rules: crate::rules::RuleEngine,
    pub recent_failures: Arc<DashMap<String, usize>>,
    pub sentinel: crate::sentinel::SentinelManager,
    pub verifier: crate::verification::VerificationManager,
    pub editor_context: Arc<Mutex<Option<Value>>>,
    pub safe_mode: Arc<AtomicBool>,
    pub hardcore_mode: Arc<AtomicBool>,
    pub tdd_mode: Arc<AtomicBool>,
    pub tool_stats: Arc<DashMap<String, (usize, usize)>>,
    pub tool_repetition_stack: ToolRepetitionStack,
    pub planner_model: Option<String>,
    pub executor_model: Option<String>,
    pub verifier_model: Option<String>,
    pub mlx_presets: Arc<DashMap<String, crate::MlxPreset>>,
    pub temp_planning: f32,
    pub temp_execution: f32,
    pub top_p_planning: f32,
    pub top_p_execution: f32,
    pub repeat_penalty_planning: f32,
    pub repeat_penalty_execution: f32,
    pub ctx_planning: u64,
    pub ctx_execution: u64,
    pub mlx_temp_planning: Option<f32>,
    pub mlx_temp_execution: Option<f32>,
    pub mlx_top_p_planning: Option<f32>,
    pub mlx_top_p_execution: Option<f32>,
    pub mlx_repeat_penalty_planning: Option<f32>,
    pub mlx_repeat_penalty_execution: Option<f32>,
    pub paged_attn: bool,
    pub pa_memory_mb: Option<usize>,
    pub llm_extract_retries: usize,
    pub ollama_remote: Option<crate::OllamaRemoteConfig>,
    pub planning_enabled: bool,
    pub overwatch: crate::overwatch::OverwatchEngine,
    pub checkpoint_mgr: crate::checkpoint::SharedCheckpointManager,
    pub memory_store: Arc<Mutex<MemoryStore>>,
    pub mcp_clients: Arc<DashMap<String, Arc<tokio::sync::Mutex<crate::mcp::McpClient>>>>,
    pub tool_registry_skg: Arc<skg_tool::ToolRegistry>,
    pub vram_time_sharing: bool,
    pub session_id: String,
    pub start_time: std::time::Instant,
    pub api_time_ms: Arc<std::sync::atomic::AtomicU64>,
    pub tool_time_ms: Arc<std::sync::atomic::AtomicU64>,
    pub total_tokens: Arc<std::sync::atomic::AtomicU64>,
    pub tool_engine: String,
    pub temp_override: Arc<Mutex<Option<f32>>>,
    pub ctx_override: Arc<Mutex<Option<u64>>>,
    pub role_override: Arc<Mutex<Option<String>>>,
    pub kv_cache_hit_history: Arc<Mutex<Vec<f32>>>,
}

pub struct AgentStream<'a> {
    pub agent: &'a Agent,
    pub state: AgentStreamState,
    pub stop: Arc<AtomicBool>,
    pub iteration: usize,
    pub decomposer: crate::turn_kit::TempestTurnDecomposer,
    pub silent_failure_count: usize,
}

#[derive(Debug, Clone, Default)]
pub struct AgentConfig {
    pub planner_model: Option<String>,
    pub executor_model: Option<String>,
    pub verifier_model: Option<String>,
    pub mlx_presets: std::collections::HashMap<String, crate::MlxPreset>,
    pub temp_planning: f32,
    pub temp_execution: f32,
    pub top_p_planning: f32,
    pub top_p_execution: f32,
    pub repeat_penalty_planning: f32,
    pub repeat_penalty_execution: f32,
    pub ctx_planning: u64,
    pub ctx_execution: u64,
    pub mlx_temp_planning: Option<f32>,
    pub mlx_temp_execution: Option<f32>,
    pub mlx_top_p_planning: Option<f32>,
    pub mlx_top_p_execution: Option<f32>,
    pub mlx_repeat_penalty_planning: Option<f32>,
    pub mlx_repeat_penalty_execution: Option<f32>,
    pub paged_attn: bool,
    pub planning_enabled: bool,
    pub lmstudio_url: Option<String>,
    pub bridge_url: Option<String>,
    pub pa_memory_mb: Option<usize>,
    pub vram_time_sharing: bool,
    pub ollama_remote: Option<crate::OllamaRemoteConfig>,
    pub tool_engine: String,
    pub verification_enabled: Option<bool>,
    pub max_auto_fix_attempts: Option<usize>,
    pub tdd_mode: Option<bool>,
}

pub(super) fn has_reasoning_keyword(name: &str) -> bool {
    const KEYWORDS: [&str; 12] = [
        "r1",
        "deepseek",
        "deep-seek",
        "qwq",
        "qwen3",
        "centurion",
        "battle",
        "reasoning",
        "carbon",
        "fable",
        "opus",
        "astra",
    ];
    KEYWORDS.iter().any(|k| name.contains(k))
}

pub(super) fn try_send_event(
    event_tx: &Arc<Mutex<Option<tokio::sync::mpsc::Sender<crate::tui::AgentEvent>>>>,
    ev: crate::tui::AgentEvent,
) {
    let tx_opt = event_tx.lock().clone();
    if let Some(tx) = tx_opt {
        let _ = tx.try_send(ev);
    }
}

pub(super) async fn send_event_async(
    event_tx: &Arc<Mutex<Option<tokio::sync::mpsc::Sender<crate::tui::AgentEvent>>>>,
    ev: crate::tui::AgentEvent,
) {
    let tx_opt = event_tx.lock().clone();
    if let Some(tx) = tx_opt {
        let _ = tx.send(ev).await;
    }
}
