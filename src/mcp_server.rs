// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use crate::agent::Agent;
use crate::mcp_protocol::{ChatPayload, JsonRpcRequest, TempestRequest, TempestResponse};
use miette::{IntoDiagnostic, Result, miette};
use serde_json::{Value, json};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};

use parking_lot::Mutex;
use std::sync::Arc;

pub struct McpServer {
    agent: Agent,
    active_chat_id: Arc<Mutex<Option<Value>>>,
    event_rx: Arc<tokio::sync::Mutex<Option<tokio::sync::mpsc::Receiver<crate::tui::AgentEvent>>>>,
    active_stop_flag: Arc<Mutex<Option<Arc<std::sync::atomic::AtomicBool>>>>,
}

impl McpServer {
    async fn write_json_line(stdout: &mut tokio::io::Stdout, value: &Value) {
        match serde_json::to_string(value) {
            Ok(mut line) => {
                line.push('\n');
                let _ = stdout.write_all(line.as_bytes()).await;
            }
            Err(e) => tracing::error!("Failed to serialize MCP JSON response: {}", e),
        }
    }

    pub fn new(
        agent: Agent,
        event_rx: Option<tokio::sync::mpsc::Receiver<crate::tui::AgentEvent>>,
    ) -> Self {
        Self {
            agent,
            active_chat_id: Arc::new(Mutex::new(None)),
            event_rx: Arc::new(tokio::sync::Mutex::new(event_rx)),
            active_stop_flag: Arc::new(Mutex::new(None)),
        }
    }

    pub async fn run(&mut self) -> Result<()> {
        let mut reader = BufReader::new(tokio::io::stdin());
        let mut stdout = tokio::io::stdout();

        let rx = self.event_rx.lock().await.take().unwrap_or_else(|| {
            // Fallback: if no receiver was passed, create a new channel
            let (tx, rx) = tokio::sync::mpsc::channel(100);
            *self.agent.event_tx.lock() = Some(tx);
            rx
        });

        Self::spawn_agent_event_relay(rx);

        loop {
            let mut line = String::new();
            let bytes_read = reader.read_line(&mut line).await.into_diagnostic()?;
            if bytes_read == 0 {
                break;
            }

            let request: Value = match serde_json::from_str(&line) {
                Ok(v) => v,
                Err(_) => continue,
            };

            let id = request.get("id").cloned();
            let method = request.get("method").and_then(|m| m.as_str()).unwrap_or("");

            if method.starts_with("tempest/") {
                let tempest_req: JsonRpcRequest = match serde_json::from_value(request) {
                    Ok(r) => r,
                    Err(e) => {
                        let error_resp = json!({
                            "jsonrpc": "2.0",
                            "id": id,
                            "error": { "code": -32602, "message": format!("Invalid semantic request: {}", e) }
                        });
                        Self::write_json_line(&mut stdout, &error_resp).await;
                        continue;
                    }
                };

                self.handle_tempest_request(id, tempest_req.payload, &mut stdout)
                    .await?;
                continue;
            }

            let response = self
                .handle_standard_mcp_method(id, method, &request)
                .await?;
            let response_line = serde_json::to_string(&response).into_diagnostic()? + "\n";
            stdout
                .write_all(response_line.as_bytes())
                .await
                .into_diagnostic()?;
            stdout.flush().await.into_diagnostic()?;
        }

        Ok(())
    }

    fn spawn_agent_event_relay(mut rx: tokio::sync::mpsc::Receiver<crate::tui::AgentEvent>) {
        let mut stdout_clone = tokio::io::stdout();
        tokio::spawn(async move {
            while let Some(event) = rx.recv().await {
                if let Some(envelope) = Self::agent_event_to_jsonrpc(event) {
                    Self::write_json_line(&mut stdout_clone, &envelope).await;
                }
                let _ = stdout_clone.flush().await;
            }
        });
    }

    fn agent_event_to_jsonrpc(event: crate::tui::AgentEvent) -> Option<Value> {
        match event {
            crate::tui::AgentEvent::SystemUpdate(text) => Some(
                json!({ "jsonrpc": "2.0", "method": "tempest/status", "params": { "text": text } }),
            ),
            crate::tui::AgentEvent::Thinking(text) => {
                let status_text = text.unwrap_or_else(|| "Thinking...".to_string());
                Some(
                    json!({ "jsonrpc": "2.0", "method": "tempest/status", "params": { "text": status_text } }),
                )
            }
            crate::tui::AgentEvent::SubagentStatus(Some(text)) => Some(
                json!({ "jsonrpc": "2.0", "method": "tempest/status", "params": { "text": text } }),
            ),
            crate::tui::AgentEvent::StreamToken(token) => {
                let resp = ChatPayload {
                    content: token,
                    reasoning: None,
                    is_streaming: true,
                    done: false,
                };
                Some(
                    json!({ "jsonrpc": "2.0", "method": "tempest/chat", "params": { "payload": resp } }),
                )
            }
            crate::tui::AgentEvent::ReasoningToken(token) => {
                let resp = ChatPayload {
                    content: String::new(),
                    reasoning: Some(token),
                    is_streaming: true,
                    done: false,
                };
                Some(
                    json!({ "jsonrpc": "2.0", "method": "tempest/chat", "params": { "payload": resp } }),
                )
            }
            crate::tui::AgentEvent::SentinelUpdate { log, .. } => {
                let resp = ChatPayload {
                    content: String::new(),
                    reasoning: Some(log),
                    is_streaming: true,
                    done: false,
                };
                Some(
                    json!({ "jsonrpc": "2.0", "method": "tempest/chat", "params": { "payload": resp } }),
                )
            }
            crate::tui::AgentEvent::EditorEdit { path, content } => Some(json!({
                "jsonrpc": "2.0",
                "method": "tempest/edit",
                "params": { "path": path, "content": content }
            })),
            crate::tui::AgentEvent::TelemetryMetrics { cpu, gpu, ram, tps } => Some(json!({
                "jsonrpc": "2.0",
                "method": "tempest/telemetry",
                "params": {
                    "cpu": cpu,
                    "gpu": gpu,
                    "ram": ram,
                    "tps": tps
                }
            })),
            _ => None,
        }
    }

    async fn handle_standard_mcp_method(
        &self,
        id: Option<Value>,
        method: &str,
        request: &Value,
    ) -> Result<Value> {
        let response = match method {
            "initialize" => json!({
                "jsonrpc": "2.0",
                "id": id,
                "result": {
                    "protocolVersion": "2024-11-05",
                    "capabilities": { "tools": { "listChanged": false } },
                    "serverInfo": { "name": "TempestAI-Server", "version": "0.1.0" }
                }
            }),
            "tools/list" => {
                let mut tool_list = Vec::new();
                for entry in self.agent.get_tools().iter() {
                    let tool = entry.value();
                    let info = tool.tool_info();
                    tool_list.push(json!({
                        "name": info.function.name,
                        "description": info.function.description,
                        "inputSchema": info.function.parameters
                    }));
                }
                json!({ "jsonrpc": "2.0", "id": id, "result": { "tools": tool_list } })
            }
            "tools/call" => {
                let params = request
                    .get("params")
                    .ok_or_else(|| miette!("Missing params"))?;
                let name = params
                    .get("name")
                    .and_then(|n| n.as_str())
                    .ok_or_else(|| miette!("Missing tool name"))?;
                let arguments = params.get("arguments").cloned().unwrap_or(json!({}));

                match self.agent.execute_tool_by_name(name, &arguments).await {
                    Ok(output) => {
                        json!({ "jsonrpc": "2.0", "id": id, "result": { "content": [{"type": "text", "text": output}] } })
                    }
                    Err(e) => {
                        json!({ "jsonrpc": "2.0", "id": id, "error": { "code": -32000, "message": e.to_string() } })
                    }
                }
            }
            _ => {
                json!({ "jsonrpc": "2.0", "id": id, "error": { "code": -32601, "message": "Method not found" } })
            }
        };
        Ok(response)
    }

    async fn handle_tempest_request(
        &self,
        id: Option<Value>,
        req: TempestRequest,
        stdout_param: &mut tokio::io::Stdout,
    ) -> Result<()> {
        match req {
            TempestRequest::Chat {
                message,
                editor_context,
                ..
            } => {
                tracing::debug!("DEBUG RUST: Handling tempest/chat - message: '{}'", message);

                // Abort any previous active runs gracefully by setting the stop flag
                if let Some(prev_flag) = self.active_stop_flag.lock().clone() {
                    prev_flag.store(true, std::sync::atomic::Ordering::Relaxed);
                }
                // Wait a brief moment to allow active stream and execution loops to exit cleanly
                tokio::time::sleep(tokio::time::Duration::from_millis(50)).await;

                // Set active chat ID so the global relay knows where to send tokens
                *self.active_chat_id.lock() = id.clone();

                // Update editor context in agent
                if let Some(ctx) = editor_context {
                    *self.agent.editor_context.lock() = Some(ctx);
                    tracing::debug!("DEBUG RUST: Injected editor context");
                }

                let agent_clone = self.agent.clone();
                let message_final = message.to_string();
                let stop_flag = std::sync::Arc::new(std::sync::atomic::AtomicBool::new(false));

                // Save the new stop flag
                *self.active_stop_flag.lock() = Some(stop_flag.clone());

                let active_chat_id_clone = self.active_chat_id.clone();
                let active_stop_flag_clone = self.active_stop_flag.clone();
                let stop_flag_val = stop_flag.clone();
                let mut stdout_clone = tokio::io::stdout();

                // Run the agent asynchronously
                tokio::spawn(async move {
                    if let Err(e) = agent_clone.run(message_final, stop_flag).await {
                        tracing::error!("Agent run error: {}", e);
                    }

                    // Send final 'done' notification so UI re-enables button
                    let final_resp = ChatPayload {
                        content: String::new(),
                        reasoning: None,
                        is_streaming: false,
                        done: true,
                    };
                    let envelope = json!({ "jsonrpc": "2.0", "method": "tempest/chat", "params": { "payload": final_resp } });
                    Self::write_json_line(&mut stdout_clone, &envelope).await;
                    let _ = stdout_clone.flush().await;

                    // Clear active chat ID
                    *active_chat_id_clone.lock() = None;

                    // Clear active stop flag if it matches ours
                    let mut flag_lock = active_stop_flag_clone.lock();
                    if let Some(ref current_flag) = *flag_lock
                        && std::sync::Arc::ptr_eq(current_flag, &stop_flag_val)
                    {
                        *flag_lock = None;
                    }
                });

                // Send immediate acknowledgment so UI knows request was received
                let ack = json!({
                    "jsonrpc": "2.0",
                    "id": id,
                    "result": {
                        "method": "tempest/chat",
                        "payload": {
                            "content": "",
                            "reasoning": "Thinking...",
                            "is_streaming": true,
                            "done": false
                        }
                    }
                });

                Self::write_json_line(stdout_param, &ack).await;
                let _ = stdout_param.flush().await;
            }
            TempestRequest::Status => {
                let model = self.agent.get_model();
                let phase = format!("{:?}", *self.agent.phase.lock());
                let resp = TempestResponse::StatusResponse {
                    backend: "mlx".to_string(),
                    phase,
                    model,
                    ram_usage_mb: 0,
                    context_tokens: 0,
                };
                let envelope = json!({ "jsonrpc": "2.0", "id": id, "result": resp });
                Self::write_json_line(stdout_param, &envelope).await;
                let _ = stdout_param.flush().await;
            }
            TempestRequest::SwitchBackend { backend } => {
                let resp = TempestResponse::SwitchBackendResponse {
                    success: true,
                    message: format!("Switched to {}", backend),
                };
                let envelope = json!({ "jsonrpc": "2.0", "id": id, "result": resp });
                Self::write_json_line(stdout_param, &envelope).await;
                let _ = stdout_param.flush().await;
            }
            TempestRequest::ClearHistory => {
                self.agent.clear_history();
                let resp = TempestResponse::ClearHistoryResponse { success: true };
                let envelope = json!({ "jsonrpc": "2.0", "id": id, "result": resp });
                Self::write_json_line(stdout_param, &envelope).await;
                let _ = stdout_param.flush().await;
            }
            TempestRequest::GetState => {
                let phase = format!("{:?}", *self.agent.phase.lock());
                let resp = TempestResponse::StateResponse {
                    phase,
                    planning_enabled: self.agent.planning_enabled,
                    recent_tool_calls: vec![],
                };
                let envelope = json!({ "jsonrpc": "2.0", "id": id, "result": resp });
                Self::write_json_line(stdout_param, &envelope).await;
                let _ = stdout_param.flush().await;
            }
        }
        Ok(())
    }
}
