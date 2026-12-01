// ==========================================
// 📊 SKG SYSTEM TELEMETRY TOOL — Native Skelegent Implementations
// ==========================================

use skg_tool::{ToolCallContext, ToolError};
use std::sync::atomic::Ordering;

// ── system_telemetry ───────────────────────────────────────────────────────────

skg_sync_tool! {
    struct: SystemTelemetryTool,
    name: "system_telemetry",
    description: "Performs a COMPLETE SYSTEM DIAGNOSTIC SCAN (Hardware, GPU, Services, Network, SSD). This is your primary tool for all 'checks' and 'scans'. Use extensive=true for deep sweeps.",
    fn: system_telemetry(
        summary_only: Option<bool>,
        extensive: Option<bool>,
        @ctx
    )
}

pub fn system_telemetry(
    summary_only: Option<bool>,
    extensive: Option<bool>,
    ctx: &ToolCallContext,
) -> Result<serde_json::Value, ToolError> {
    let tool_ctx = ctx
        .deps::<std::sync::Arc<crate::tools::ToolContext>>()
        .ok_or_else(|| ToolError::ExecutionFailed("Missing ToolContext dependency".to_string()))?;

    let report = crate::tools::telemetry::build_system_telemetry_report(
        summary_only.unwrap_or(false),
        extensive.unwrap_or(false),
        tool_ctx.is_root.load(Ordering::SeqCst),
    );

    Ok(serde_json::Value::String(report))
}
