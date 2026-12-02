use axum::extract::ws::{Message, WebSocket};
use futures::{sink::SinkExt, stream::StreamExt};
use portable_pty::{MasterPty, PtySize};
use std::io::Write;
use std::sync::Arc;
use sysinfo::System;

use super::history::reconstruct_web_history;
#[cfg(feature = "game-master")]
use super::server::broadcast_response;
use super::server::send_nexus_response;
use super::types::{NexusRequest, NexusResponse, NexusState};
#[cfg(feature = "game-master")]
use super::ws_gamemaster;
use super::{ws_chat, ws_fs};

fn spawn_socket_forwarders(
    mut sender: futures::stream::SplitSink<WebSocket, Message>,
    mut ws_rx: tokio::sync::mpsc::Receiver<Message>,
    mut broadcast_rx: tokio::sync::broadcast::Receiver<String>,
    ws_tx_broadcast: tokio::sync::mpsc::Sender<Message>,
) {
    tokio::spawn(async move {
        while let Some(msg) = ws_rx.recv().await {
            if sender.send(msg).await.is_err() {
                break;
            }
        }
    });

    tokio::spawn(async move {
        loop {
            match broadcast_rx.recv().await {
                Ok(json) => {
                    let _ = ws_tx_broadcast.send(Message::Text(json.into())).await;
                }
                Err(tokio::sync::broadcast::error::RecvError::Lagged(_)) => continue,
                Err(tokio::sync::broadcast::error::RecvError::Closed) => break,
            }
        }
    });
}

fn spawn_socket_telemetry(ws_tx_tele: tokio::sync::mpsc::Sender<Message>) {
    tokio::spawn(async move {
        let mut sys = System::new_all();
        loop {
            sys.refresh_cpu_all();
            sys.refresh_memory();
            let cpu = sys.global_cpu_usage();
            let used_ram = sys.used_memory() / 1024 / 1024;
            let total_ram = sys.total_memory() / 1024 / 1024;

            #[cfg(target_os = "macos")]
            let gpu = tokio::task::spawn_blocking(|| {
                tempest_monitor::macos_helper::get_macos_gpu_info(false).usage_pct as f32
            })
            .await
            .unwrap_or(0.0);
            #[cfg(target_os = "linux")]
            let gpu = tokio::task::spawn_blocking(|| {
                tempest_monitor::linux_helper::collect_gpu_telemetry().usage_pct as f32
            })
            .await
            .unwrap_or(0.0);
            #[cfg(not(any(target_os = "macos", target_os = "linux")))]
            let gpu = 0.0;

            let res = NexusResponse::Telemetry {
                cpu,
                gpu,
                ram: format!("{}/{} MB", used_ram, total_ram),
            };
            if let Ok(json) = serde_json::to_string(&res)
                && ws_tx_tele.send(Message::Text(json.into())).await.is_err()
            {
                break;
            }
            tokio::time::sleep(std::time::Duration::from_secs(1)).await;
        }
    });
}

async fn send_initial_socket_state(state: &NexusState, ws_tx: &tokio::sync::mpsc::Sender<Message>) {
    #[allow(
        unused_mut,
        reason = "Mutated conditionally when optional Cargo features such as game-master are enabled"
    )]
    let mut features = Vec::new();
    #[cfg(feature = "game-master")]
    features.push("game-master".to_string());

    let backend_info = NexusResponse::BackendInfo {
        backend: state.backend_id.clone(),
        planner: state.planner_model.clone(),
        executor: state.executor_model.clone(),
        verifier: state.verifier_model.clone(),
        features: Some(features),
    };
    send_nexus_response(ws_tx, &backend_info).await;

    let history = state.agent.history.lock().clone();
    let history_res = NexusResponse::History {
        messages: reconstruct_web_history(&history),
    };
    send_nexus_response(ws_tx, &history_res).await;
}

#[cfg(feature = "game-master")]
async fn dispatch_gamemaster_request(
    req: NexusRequest,
    state: &Arc<NexusState>,
    ws_tx: &tokio::sync::mpsc::Sender<Message>,
) {
    match req {
        NexusRequest::GameMasterCommand { spec } => {
            broadcast_response(&state.broadcast_tx, &NexusResponse::GameMasterSpec { spec });
        }
        NexusRequest::PlayerTelemetryReport { telemetry } => {
            ws_gamemaster::handle_player_telemetry_report(state, telemetry).await;
        }
        NexusRequest::PlayerChatPrompt { prompt, context } => {
            ws_gamemaster::handle_player_chat_prompt(state, prompt, context);
        }
        NexusRequest::SendCommMessage { sender, text } => {
            broadcast_response(
                &state.broadcast_tx,
                &NexusResponse::CommMessage {
                    sender,
                    text,
                    timestamp: "NOW".to_string(),
                },
            );
        }
        NexusRequest::GetSocialGraph {} => {
            let store = state.social_store.lock().await;
            if let Ok(graph) = serde_json::to_value(&*store) {
                send_nexus_response(ws_tx, &NexusResponse::SocialGraphData { graph }).await;
            }
        }
        NexusRequest::GenerateStoryArc { prompt } => {
            ws_gamemaster::handle_generate_story_arc(state, prompt).await;
        }
        NexusRequest::RecordSocialEvent {
            target_npc,
            target_faction,
            event_type,
            description,
            delta_trust,
        } => {
            ws_gamemaster::handle_record_social_event(
                state,
                target_npc,
                target_faction,
                event_type,
                description,
                delta_trust,
            )
            .await;
        }
        NexusRequest::NpcDialoguePrompt { npc_name } => {
            ws_gamemaster::handle_npc_dialogue_prompt(state, ws_tx, npc_name).await;
        }
        _ => {}
    }
}

async fn dispatch_fs_or_gm_request(
    req: NexusRequest,
    state: &Arc<NexusState>,
    ws_tx: &tokio::sync::mpsc::Sender<Message>,
    pty_writer: &Arc<tokio::sync::Mutex<Option<Box<dyn Write + Send>>>>,
    pty_pair: &Arc<tokio::sync::Mutex<Option<Box<dyn MasterPty + Send>>>>,
) {
    match req {
        NexusRequest::ListFiles { path } => ws_fs::handle_list_files(ws_tx, &path).await,
        NexusRequest::ListFolderItems { path } => {
            ws_fs::handle_list_folder_items(ws_tx, path).await;
        }
        NexusRequest::ReadFile { path } => ws_fs::handle_read_file(ws_tx, path).await,
        NexusRequest::WriteFile { path, content } => {
            ws_fs::handle_write_file(ws_tx, &path, &content).await;
        }
        NexusRequest::CreateFile { path } => ws_fs::handle_create_file(ws_tx, &path).await,
        NexusRequest::CreateFolder { path } => ws_fs::handle_create_folder(ws_tx, &path).await,
        NexusRequest::DeleteItem { path } => ws_fs::handle_delete_item(ws_tx, &path).await,
        NexusRequest::RenameItem { old_path, new_path } => {
            ws_fs::handle_rename_item(ws_tx, &old_path, &new_path).await;
        }
        NexusRequest::TerminalSpawn {} => {
            ws_fs::handle_terminal_spawn(
                ws_tx.clone(),
                ws_tx.clone(),
                pty_writer.clone(),
                pty_pair.clone(),
            )
            .await;
        }
        NexusRequest::TerminalInput { data } => {
            let mut w = pty_writer.lock().await;
            if let Some(ref mut writer) = *w {
                let _ = writer.write_all(data.as_bytes());
                let _ = writer.flush();
            }
        }
        NexusRequest::TerminalResize { cols, rows } => {
            let mut p = pty_pair.lock().await;
            if let Some(ref mut master) = *p {
                let _ = master.resize(PtySize {
                    rows,
                    cols,
                    pixel_width: 0,
                    pixel_height: 0,
                });
            }
        }
        NexusRequest::SearchFiles { query, path } => {
            ws_fs::handle_search_files(ws_tx.clone(), query, path);
        }
        #[cfg(feature = "game-master")]
        other => dispatch_gamemaster_request(other, state, ws_tx).await,
        #[cfg(not(feature = "game-master"))]
        _ => {
            let _ = state;
        }
    }
}

async fn dispatch_nexus_request(
    req: NexusRequest,
    state: &Arc<NexusState>,
    ws_tx: &tokio::sync::mpsc::Sender<Message>,
    pty_writer: &Arc<tokio::sync::Mutex<Option<Box<dyn Write + Send>>>>,
    pty_pair: &Arc<tokio::sync::Mutex<Option<Box<dyn MasterPty + Send>>>>,
) {
    let agent = state.agent.clone();
    match req {
        NexusRequest::Chat {
            message,
            editor_context,
            temperature,
            context_limit,
            role,
        } => {
            ws_chat::handle_chat_request(
                state.clone(),
                agent,
                ws_tx.clone(),
                ws_chat::ChatRequestPayload {
                    message,
                    editor_context,
                    temperature,
                    context_limit,
                    role,
                },
            )
            .await;
        }
        NexusRequest::SafeModeApprove {} => {
            if let Some(tx) = &state.tool_tx {
                let _ = tx
                    .send(crate::tui::ToolResponse::Text("yes".to_string()))
                    .await;
            }
        }
        NexusRequest::SafeModeReject {} => {
            if let Some(tx) = &state.tool_tx {
                let _ = tx
                    .send(crate::tui::ToolResponse::Text("no".to_string()))
                    .await;
            }
        }
        NexusRequest::StopStream {} => {
            state
                .stop_flag
                .store(true, std::sync::atomic::Ordering::Relaxed);
        }
        NexusRequest::AskUserResponse { answer } => {
            if let Some(tx) = &state.tool_tx {
                let _ = tx.send(crate::tui::ToolResponse::Text(answer)).await;
            }
        }
        NexusRequest::GetHistory {} => {
            let history = agent.history.lock().clone();
            let res = NexusResponse::History {
                messages: reconstruct_web_history(&history),
            };
            send_nexus_response(ws_tx, &res).await;
        }
        NexusRequest::RollbackHistory { user_message_index } => {
            ws_chat::handle_rollback_history(&agent, ws_tx, user_message_index).await;
        }
        NexusRequest::GetMemories {} => ws_chat::handle_get_memories(&agent, ws_tx).await,
        NexusRequest::ReviewApprove {} => {
            *state.pending_review_checkpoints.lock().await = None;
            send_nexus_response(ws_tx, &NexusResponse::Done).await;
        }
        NexusRequest::ReviewReject {} => {
            ws_chat::handle_review_reject(state, &agent, ws_tx).await;
        }
        other => dispatch_fs_or_gm_request(other, state, ws_tx, pty_writer, pty_pair).await,
    }
}

pub(super) async fn handle_socket(socket: WebSocket, state: Arc<NexusState>) {
    let (sender, mut receiver) = socket.split();
    let (ws_tx, ws_rx) = tokio::sync::mpsc::channel::<Message>(4096);

    spawn_socket_forwarders(sender, ws_rx, state.broadcast_tx.subscribe(), ws_tx.clone());
    send_initial_socket_state(&state, &ws_tx).await;
    spawn_socket_telemetry(ws_tx.clone());

    let pty_writer: Arc<tokio::sync::Mutex<Option<Box<dyn Write + Send>>>> =
        Arc::new(tokio::sync::Mutex::new(None));
    let pty_pair: Arc<tokio::sync::Mutex<Option<Box<dyn MasterPty + Send>>>> =
        Arc::new(tokio::sync::Mutex::new(None));

    while let Some(Ok(msg)) = receiver.next().await {
        if let Message::Text(text) = msg {
            match serde_json::from_str::<NexusRequest>(&text) {
                Ok(req) => {
                    dispatch_nexus_request(req, &state, &ws_tx, &pty_writer, &pty_pair).await
                }
                Err(_) => tracing::warn!("⚠️ [NEXUS]: Failed to parse NexusRequest: {}", text),
            }
        }
    }
}
