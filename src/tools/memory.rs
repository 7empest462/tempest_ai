use super::{AgentTool, ToolContext};
use crate::memory::MemoryStore;
use async_trait::async_trait;
use miette::{IntoDiagnostic, Result};
use ollama_rs::generation::tools::ToolInfo;
use parking_lot::Mutex;
use schemars::JsonSchema;
use serde::Deserialize;
use serde_json::Value;
use std::sync::Arc;

#[derive(Deserialize, JsonSchema)]
pub struct StoreMemoryArgs {
    /// The information to remember.
    pub fact: String,
    /// Optional search tags.
    pub tags: Option<Vec<String>>,
}

/// Queries `memory_store` and formats matching memories or `empty_msg`.
pub(crate) fn format_memory_recall_results(
    memory_store: &Mutex<MemoryStore>,
    query: &str,
    empty_msg: &str,
    header: &str,
) -> Result<String> {
    let memories = memory_store.lock().recall(query)?;
    if memories.is_empty() {
        return Ok(empty_msg.to_string());
    }
    let mut out = String::from(header);
    for (i, (topic, content)) in memories.iter().enumerate() {
        out.push_str(&format!("{}. [Topic: {}] {}\n", i + 1, topic, content));
    }
    Ok(out)
}

#[derive(Deserialize, JsonSchema)]
pub struct RecallMemoryArgs {
    /// Search keywords or query.
    pub query: String,
}

pub struct StoreMemoryTool {
    memory_store: Arc<Mutex<MemoryStore>>,
}

impl StoreMemoryTool {
    pub fn new(memory_store: Arc<Mutex<MemoryStore>>) -> Self {
        Self { memory_store }
    }
}

#[async_trait]
impl AgentTool for StoreMemoryTool {
    fn name(&self) -> &'static str {
        "store_memory"
    }
    fn description(&self) -> &'static str {
        "Stores an important fact in long-term memory for later recall across sessions."
    }
    fn tool_info(&self) -> ToolInfo {
        crate::tools::build_tool_info::<StoreMemoryArgs>(self)
    }

    async fn execute(&self, args: &Value, _context: ToolContext) -> Result<String> {
        let typed_args: StoreMemoryArgs = serde_json::from_value(args.clone()).into_diagnostic()?;

        self.memory_store
            .lock()
            .store(&typed_args.fact, &typed_args.fact, typed_args.tags)?;
        Ok("Fact stored successfully in long-term memory.".to_string())
    }
}

pub struct RecallMemoryTool {
    memory_store: Arc<Mutex<MemoryStore>>,
}

impl RecallMemoryTool {
    pub fn new(memory_store: Arc<Mutex<MemoryStore>>) -> Self {
        Self { memory_store }
    }
}

#[async_trait]
impl AgentTool for RecallMemoryTool {
    fn name(&self) -> &'static str {
        "recall_memory"
    }
    fn description(&self) -> &'static str {
        "Searches long-term memory for relevant facts based on keywords."
    }
    fn tool_info(&self) -> ToolInfo {
        crate::tools::build_tool_info::<RecallMemoryArgs>(self)
    }

    async fn execute(&self, args: &Value, _context: ToolContext) -> Result<String> {
        let typed_args: RecallMemoryArgs =
            serde_json::from_value(args.clone()).into_diagnostic()?;
        format_memory_recall_results(
            &self.memory_store,
            &typed_args.query,
            "No matching memories found.",
            "Relevant memories discovered:\n",
        )
    }
}

pub struct MemorySearchTool {
    memory_store: Arc<Mutex<MemoryStore>>,
}

impl MemorySearchTool {
    pub fn new(memory_store: Arc<Mutex<MemoryStore>>) -> Self {
        Self { memory_store }
    }
}

#[async_trait]
impl AgentTool for MemorySearchTool {
    fn name(&self) -> &'static str {
        "memory_search"
    }
    fn description(&self) -> &'static str {
        "Performs a global search across all stored memories and facts."
    }
    fn tool_info(&self) -> ToolInfo {
        crate::tools::build_tool_info::<RecallMemoryArgs>(self)
    }

    async fn execute(&self, args: &Value, _context: ToolContext) -> Result<String> {
        let typed_args: RecallMemoryArgs =
            serde_json::from_value(args.clone()).into_diagnostic()?;
        format_memory_recall_results(
            &self.memory_store,
            &typed_args.query,
            "No matching memories found in search.",
            "Global memory search results:\n",
        )
    }
}
