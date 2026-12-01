// ==========================================
// 🧠 SKG MEMORY TOOLS — Native Skelegent Implementations
// ==========================================
// Replaces the legacy AgentTool memory tools.

use skg_tool::{ToolCallContext, ToolError};

// ── store_memory ───────────────────────────────────────────────────────────────

skg_sync_tool! {
    struct: StoreMemoryTool,
    name: "store_memory",
    description: "Stores an important fact in long-term memory for later recall across sessions.",
    fn: store_memory(
        fact: String,
        tags: Option<Vec<String>>,
        @ctx
    )
}

pub fn store_memory(
    fact: String,
    tags: Option<Vec<String>>,
    ctx: &ToolCallContext,
) -> Result<serde_json::Value, ToolError> {
    let tool_ctx = ctx
        .deps::<std::sync::Arc<crate::tools::ToolContext>>()
        .ok_or_else(|| ToolError::ExecutionFailed("Missing ToolContext dependency".to_string()))?;

    let memory_store = tool_ctx.memory_store.clone();

    memory_store
        .lock()
        .store(&fact, &fact, tags)
        .map_err(|e| ToolError::ExecutionFailed(format!("Failed to store memory: {}", e)))?;

    Ok(serde_json::Value::String(
        "Fact stored successfully in long-term memory.".to_string(),
    ))
}

// ── recall_memory ──────────────────────────────────────────────────────────────

skg_sync_tool! {
    struct: RecallMemoryTool,
    name: "recall_memory",
    description: "Searches long-term memory for relevant facts based on keywords.",
    fn: recall_memory(
        query: String,
        @ctx
    )
}

fn query_skg_memory(
    query: &str,
    ctx: &ToolCallContext,
    empty_msg: &str,
    header: &str,
    action_label: &str,
) -> Result<serde_json::Value, ToolError> {
    let tool_ctx = ctx
        .deps::<std::sync::Arc<crate::tools::ToolContext>>()
        .ok_or_else(|| ToolError::ExecutionFailed("Missing ToolContext dependency".to_string()))?;

    let formatted = crate::tools::memory::format_memory_recall_results(
        &tool_ctx.memory_store,
        query,
        empty_msg,
        header,
    )
    .map_err(|e| ToolError::ExecutionFailed(format!("Failed to {action_label} memory: {e}")))?;
    Ok(serde_json::Value::String(formatted))
}

pub fn recall_memory(query: String, ctx: &ToolCallContext) -> Result<serde_json::Value, ToolError> {
    query_skg_memory(
        &query,
        ctx,
        "No matching memories found.",
        "Relevant memories discovered:\n",
        "recall",
    )
}

// ── memory_search ──────────────────────────────────────────────────────────────

skg_sync_tool! {
    struct: MemorySearchTool,
    name: "memory_search",
    description: "Performs a global search across all stored memories and facts.",
    fn: memory_search(
        query: String,
        @ctx
    )
}

pub fn memory_search(query: String, ctx: &ToolCallContext) -> Result<serde_json::Value, ToolError> {
    query_skg_memory(
        &query,
        ctx,
        "No matching memories found in search.",
        "Global memory search results:\n",
        "search",
    )
}
