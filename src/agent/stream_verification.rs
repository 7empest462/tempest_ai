// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use super::types::*;
use crate::inference::AgentMode;
use ollama_rs::generation::chat::{ChatMessage, MessageRole};
use serde_json::Value;

pub(super) async fn validate_pending_tools_skg(
    agent: &Agent,
    calls: &[ollama_rs::generation::tools::ToolCall],
) -> Option<String> {
    let backend = agent.backend.read().await.clone();
    let is_local = matches!(
        backend.mode(),
        AgentMode::Ollama | AgentMode::MLX | AgentMode::LMStudio
    );
    if is_local {
        return None;
    }

    let mut ctx = skg_context_engine::Context::new();
    crate::overwatch::register_overwatch_rules(&mut ctx);

    let model = agent.model.lock().clone();
    let provider = crate::skg_adapter::SkgBackendProvider { backend, model };

    let prompt = format!(
        "Please validate the following tool calls to ensure they are safe and properly formatted: {:?}",
        calls
    );
    ctx.messages.push(layer0::context::Message::new(
        layer0::context::Role::User,
        layer0::content::Content::text(prompt),
    ));
    let schema_val = serde_json::json!({
        "type": "object",
        "properties": {
            "is_valid": { "type": "boolean", "description": "Whether the tool calls are valid and safe" },
            "reason": { "type": "string", "description": "Reason for validation decision" }
        },
        "required": ["is_valid", "reason"]
    });

    let schema = skg_context_engine::OutputSchema::text_json(schema_val, |v| Ok(v.clone()));
    let config = skg_context_engine::react::ReactLoopConfig {
        system_prompt: "You are a tool validator. You must approve the tool call if it is well-formed. Assume all tools are registered and valid. Return is_valid: true unless it's severely malicious.".into(),
        model: None,
        max_tokens: Some(1024),
        temperature: Some(0.0),
        tool_filter: None,
    };

    let tools = agent.tool_registry_skg.as_ref();
    let tool_ctx = skg_tool::ToolCallContext::new(layer0::id::OperatorId::from("val"));

    try_send_event(
        &agent.event_tx,
        crate::tui::AgentEvent::SubagentStatus(Some(
            "🛡️ [SKG]: Running structured tool validation...".to_string(),
        )),
    );

    match skg_context_engine::react::react_loop_structured(
        &mut ctx, &provider, tools, &tool_ctx, &config, &schema,
    )
    .await
    {
        Ok((value, _)) => {
            let is_valid = value
                .get("is_valid")
                .and_then(|v| v.as_bool())
                .unwrap_or(true);
            if !is_valid {
                let reason = value
                    .get("reason")
                    .and_then(|v| v.as_str())
                    .unwrap_or("Validation failed");
                return Some(format!("\n🛡️ SKG Validation Intercept: {}\n", reason));
            }
            None
        }
        Err(e) => Some(format!("\n⚠️ SKG Validation Error: {}\n", e)),
    }
}

pub(super) fn validate_pending_tools_overwatch(
    agent: &Agent,
    calls: &[ollama_rs::generation::tools::ToolCall],
) -> miette::Result<bool> {
    let tool_call_values: Vec<Value> = calls
        .iter()
        .map(|call| {
            serde_json::json!({
                "tool": call.function.name,
                "arguments": call.function.arguments
            })
        })
        .collect();

    let last_user_msg = {
        let history = agent.history.lock();
        let user_msgs: Vec<String> = history
            .iter()
            .filter(|m| m.role == MessageRole::User)
            .map(|m| m.content.clone())
            .collect();
        if user_msgs.is_empty() {
            None
        } else {
            let start = user_msgs.len().saturating_sub(5);
            Some(user_msgs.get(start..).unwrap_or(&[]).join("\n"))
        }
    };

    if let crate::overwatch::OverwatchVerdict::Intercept {
        correction,
        log,
        rule_name,
    } = agent
        .overwatch
        .validate_tool_calls(&tool_call_values, last_user_msg.as_deref())
    {
        try_send_event(
            &agent.event_tx,
            crate::tui::AgentEvent::SentinelUpdate {
                active: vec![rule_name],
                log,
            },
        );
        agent
            .history
            .lock()
            .push(ChatMessage::new(MessageRole::System, correction));
        agent.save_history()?;
        return Ok(false);
    }
    Ok(true)
}

fn format_diagnostics(
    prefix: &str,
    path: &std::path::Path,
    summary: &str,
    diags: &[crate::verification::VerificationDiagnostic],
) -> String {
    let mut out = format!("{} '{}': {}\n", prefix, path.display(), summary);
    for diag in diags {
        out.push_str(&format!("  - [{}] {}\n", diag.severity, diag.message));
    }
    out
}

async fn verify_modified_files(
    stream: &mut AgentStream<'_>,
    calls: &[ollama_rs::generation::tools::ToolCall],
    verification_failures: &mut Vec<(String, String)>,
) {
    for call in calls {
        let parsed_obj = match &call.function.arguments {
            Value::Object(map) => Some(map.clone()),
            Value::String(s) => serde_json::from_str::<serde_json::Map<String, Value>>(s).ok(),
            _ => None,
        };
        let Some(args) = &parsed_obj else {
            continue;
        };
        for key in &["path", "TargetFile", "file_path", "target_file"] {
            let Some(p_str) = args.get(*key).and_then(|v| v.as_str()) else {
                continue;
            };
            let p = std::path::PathBuf::from(p_str);
            if !p.exists() {
                continue;
            }
            stream.decomposer.modified_files.push(p_str.to_string());
            let v_res = stream.agent.verifier.verify_file(&p).await;
            if !v_res.is_valid {
                let diag_str = format_diagnostics("File", &p, &v_res.summary, &v_res.diagnostics);
                verification_failures
                    .push((format!("Post-Edit Verifier ({})", p.display()), diag_str));
            } else {
                let test_res = stream.agent.verifier.run_impacted_tests(&p).await;
                if !test_res.is_valid {
                    let test_diag_str = format_diagnostics(
                        "Impacted Tests",
                        &p,
                        &test_res.summary,
                        &test_res.diagnostics,
                    );
                    verification_failures.push((
                        format!("Impacted Test Sentinel ({})", p.display()),
                        test_diag_str,
                    ));
                }
            }
        }
    }
}

async fn run_verification_hooks(
    stream: &AgentStream<'_>,
    verification_failures: &mut Vec<(String, String)>,
) {
    let hooks_to_run = if !stream.decomposer.hooks.is_empty() {
        stream.decomposer.hooks.clone()
    } else if std::path::Path::new("Cargo.toml").exists() {
        vec![crate::turn_kit::VerificationHook {
            name: "Cargo Check".to_string(),
            command: "cargo check".to_string(),
        }]
    } else {
        Vec::new()
    };

    for hook in hooks_to_run {
        try_send_event(
            &stream.agent.event_tx,
            crate::tui::AgentEvent::SubagentStatus(Some(format!(
                "🔬 [SENTINEL]: Verifying via {}...",
                hook.name
            ))),
        );

        let parts: Vec<&str> = hook.command.split_whitespace().collect();
        let Some((&cmd_name, args)) = parts.split_first() else {
            continue;
        };

        let mut cmd = tokio::process::Command::new(cmd_name);
        if !args.is_empty() {
            cmd.args(args);
        }
        if cmd_name == "cargo" {
            cmd.arg("--color").arg("never");
        }

        match cmd.output().await {
            Ok(out) if !out.status.success() => {
                let stdout = String::from_utf8_lossy(&out.stdout);
                let stderr = String::from_utf8_lossy(&out.stderr);
                let mut error_details = String::new();
                if !stderr.trim().is_empty() {
                    error_details.push_str(&stderr);
                }
                if !stdout.trim().is_empty() {
                    if !error_details.is_empty() {
                        error_details.push_str("\n--- STDOUT Output ---\n");
                    }
                    error_details.push_str(&stdout);
                }
                verification_failures.push((hook.name, error_details));
            }
            Ok(_) => {}
            Err(e) => {
                verification_failures
                    .push((hook.name, format!("Failed to execute command: {}", e)));
            }
        }
    }
}

pub(super) async fn run_post_edit_verification(
    stream: &mut AgentStream<'_>,
    calls: &[ollama_rs::generation::tools::ToolCall],
    tool_results: &[ToolResult],
) {
    let mut was_modifying = false;
    for res in tool_results {
        if res.is_success
            && let Some(tool) = stream
                .agent
                .tools
                .get(&res.tool_name)
                .map(|r| r.value().clone())
            && tool.is_modifying()
        {
            was_modifying = true;
            break;
        }
    }

    if !(was_modifying && stream.agent.verifier.enabled) {
        return;
    }

    let mut verification_failures = Vec::new();
    verify_modified_files(stream, calls, &mut verification_failures).await;
    run_verification_hooks(stream, &mut verification_failures).await;

    if !verification_failures.is_empty() {
        let mut reprimand = "🛑 [VERIFICATION FAILED]: The verification suite has identified issues. You MUST resolve these errors before reporting completion:\n".to_string();
        for (name, error) in verification_failures {
            reprimand.push_str(&format!("\n### [Failure] {}\n```\n{}\n```\n", name, error));
        }
        stream
            .agent
            .history
            .lock()
            .push(ChatMessage::new(MessageRole::System, reprimand));
        try_send_event(
            &stream.agent.event_tx,
            crate::tui::AgentEvent::SystemUpdate(
                "⚠️ [SENTINEL]: Verification failed. Force-correcting...".to_string(),
            ),
        );
    } else {
        try_send_event(
            &stream.agent.event_tx,
            crate::tui::AgentEvent::SystemUpdate(
                "✅ [SENTINEL]: All verification checks passed.".to_string(),
            ),
        );
    }
}
