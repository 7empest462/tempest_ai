use std::sync::Arc;

use llm_extract::Extract;
#[cfg(target_os = "macos")]
use mistralrs::Model;
use ollama_rs::{Ollama, generation::chat::ChatMessage};

use crate::tui::AgentEvent;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum AgentMode {
    Ollama,
    MLX,
    Bridge,
    LMStudio,
    Kalosm,
    Gemini,
    OpenAI,
    Anthropic,
    OpenRouter,
}

pub struct BackendConfig {
    pub mode: AgentMode,
    pub model: String,
    pub quant: String,
    pub event_tx: Arc<parking_lot::Mutex<Option<tokio::sync::mpsc::Sender<AgentEvent>>>>,
    pub paged_attn: bool,
    pub ctx_limit: usize,
    pub base_url: Option<String>,
    pub pa_memory_mb: Option<usize>,
    pub ollama_remote: Option<crate::OllamaRemoteConfig>,
    pub embedding_model: Option<String>,
}

#[derive(Clone)]
pub enum Backend {
    Ollama(Ollama, String),
    #[cfg(target_os = "macos")]
    MLX {
        model: std::sync::Arc<Model>,
        _ctx_limit: usize,
        embedder: Option<std::sync::Arc<Model>>,
        ollama_fallback: Option<Ollama>,
        embedding_model: String,
    },
    Bridge(crate::ai_bridge::TempestAiBridge),
    Kalosm {
        model: String,
        engine: std::sync::Arc<tokio::sync::Mutex<Option<kalosm::language::Llama>>>,
    },
}

#[derive(Debug, Clone, Copy)]
pub struct SamplingConfig {
    pub temperature: f32,
    pub top_p: f32,
    pub repeat_penalty: f32,
    pub context_size: u64,
}

pub struct InferenceOutput {
    pub content: String,
    pub reasoning: String,
    pub native_tool_calls: Vec<ollama_rs::generation::tools::ToolCall>,
    pub kv_cache_hit_pct: Option<f32>,
}

#[derive(serde::Deserialize, Extract, Debug)]
pub struct ToolCallPayload {
    #[serde(
        alias = "tool",
        alias = "function",
        alias = "action",
        alias = "function_name"
    )]
    pub name: String,
    #[serde(alias = "params", alias = "args", alias = "parameters")]
    pub arguments: serde_json::Value,
}

pub struct ChatRequest {
    pub model: String,
    pub history: Vec<ChatMessage>,
    pub sampling: SamplingConfig,
    pub event_tx: Arc<parking_lot::Mutex<Option<tokio::sync::mpsc::Sender<AgentEvent>>>>,
    pub stop: std::sync::Arc<std::sync::atomic::AtomicBool>,
    pub system_prompt: String,
    pub on_tool_call:
        Option<tokio::sync::mpsc::UnboundedSender<ollama_rs::generation::tools::ToolCall>>,
    pub tool_registry: Option<Vec<ollama_rs::generation::tools::ToolInfo>>,
}
