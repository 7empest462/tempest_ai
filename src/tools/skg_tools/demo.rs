use skg_tool::{ToolCallContext, ToolError};

skg_sync_tool! {
    struct: DemoTool,
    name: "demo_tool",
    description: "A demonstration tool using skg-tool-macro to showcase clean, declarative tool creation.",
    fn: demo(message: String, @ctx)
}

pub fn demo(message: String, _ctx: &ToolCallContext) -> Result<serde_json::Value, ToolError> {
    Ok(serde_json::json!({
        "received_message": message,
        "status": "hello from skg-tool-macro!"
    }))
}
