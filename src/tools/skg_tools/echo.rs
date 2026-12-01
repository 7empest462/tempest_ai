use skg_tool::{ToolCallContext, ToolError};

skg_sync_tool! {
    struct: EchoTool,
    name: "echo",
    description: "Echoes back the message provided. Use this to test Skelegent integration.",
    fn: echo(message: String, @ctx)
}

pub fn echo(message: String, _ctx: &ToolCallContext) -> Result<serde_json::Value, ToolError> {
    Ok(serde_json::json!({
        "echo": message,
        "status": "success"
    }))
}
