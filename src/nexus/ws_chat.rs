use axum::extract::ws::Message;
use ollama_rs::generation::chat::MessageRole;
use std::sync::Arc;

use crate::agent::Agent;

use super::history::reconstruct_web_history;
use super::server::send_nexus_response;
use super::types::{NexusResponse, NexusState, WebFileDiff, WebMemoryItem};

pub(super) struct ChatRequestPayload {
    pub message: String,
    pub editor_context: Option<String>,
    pub temperature: Option<f32>,
    pub context_limit: Option<u64>,
    pub role: Option<String>,
}

pub(super) async fn handle_chat_request(
    state: Arc<NexusState>,
    agent: Agent,
    ws_tx: tokio::sync::mpsc::Sender<Message>,
    payload: ChatRequestPayload,
) {
    let ChatRequestPayload {
        message,
        editor_context,
        temperature,
        context_limit,
        role,
    } = payload;
    *agent.temp_override.lock() = temperature;
    *agent.ctx_override.lock() = context_limit;
    *agent.role_override.lock() = role;

    state
        .stop_flag
        .store(true, std::sync::atomic::Ordering::Relaxed);
    tokio::time::sleep(tokio::time::Duration::from_millis(50)).await;
    state
        .stop_flag
        .store(false, std::sync::atomic::Ordering::Relaxed);
    let stop_flag = state.stop_flag.clone();

    let full_message = if let Some(ref path) = editor_context {
        format!("[EDITOR] Active File: {}\n\n{}", path, message)
    } else {
        message
    };
    let pending_review_checkpoints = state.pending_review_checkpoints.clone();

    tokio::spawn(async move {
        let initial_cp = agent.checkpoint_mgr.lock().checkpoint_count();
        let run_result = agent.run(full_message, stop_flag).await;
        let final_cp = agent.checkpoint_mgr.lock().checkpoint_count();
        let cp_diff = final_cp.saturating_sub(initial_cp);

        if let Err(e) = run_result {
            let res = NexusResponse::Error {
                message: e.to_string(),
            };
            send_nexus_response(&ws_tx, &res).await;
        }

        if cp_diff > 0 {
            {
                let mut pending = pending_review_checkpoints.lock().await;
                *pending = Some(cp_diff);
            }

            let mods = agent.checkpoint_mgr.lock().get_turn_modifications(cp_diff);
            let mut files = Vec::new();
            let mut diff_mods = Vec::new();
            for (path, original, current) in mods {
                let modified = current.unwrap_or_default();
                let path_str = path.to_string_lossy().to_string();
                diff_mods.push((std::path::PathBuf::from(&path_str), modified.clone()));
                files.push(WebFileDiff {
                    path: path_str,
                    original: original.unwrap_or_default(),
                    modified,
                });
            }

            let diff = crate::checkpoint::generate_batch_diff(&diff_mods);
            let res = NexusResponse::TurnReviewRequest { diff, files };
            send_nexus_response(&ws_tx, &res).await;
        } else {
            send_nexus_response(&ws_tx, &NexusResponse::Done).await;
        }
    });
}

pub(super) async fn handle_rollback_history(
    agent: &Agent,
    ws_tx: &tokio::sync::mpsc::Sender<Message>,
    user_message_index: usize,
) {
    let success = {
        let mut h_lock = agent.history.lock();
        let mut user_count = 0;
        let mut target_idx = None;
        for (idx, msg) in h_lock.iter().enumerate() {
            if msg.role == MessageRole::User {
                if user_count == user_message_index {
                    target_idx = Some(idx);
                    break;
                }
                user_count += 1;
            }
        }

        if let Some(idx) = target_idx {
            h_lock.truncate(idx + 1);
            true
        } else {
            false
        }
    };

    if !success {
        return;
    }

    if let Some(raw_hist_arc) = agent.backend.try_read().ok().and_then(|b| b.raw_history()) {
        let mut raw_hist = raw_hist_arc.lock();
        let mut raw_user_count = 0;
        let mut raw_target_idx = None;
        for (raw_idx, msg_val) in raw_hist.iter().enumerate() {
            if msg_val.get("role").and_then(|r| r.as_str()) == Some("user") {
                if raw_user_count == user_message_index {
                    raw_target_idx = Some(raw_idx);
                    break;
                }
                raw_user_count += 1;
            }
        }
        if let Some(raw_idx) = raw_target_idx {
            raw_hist.truncate(raw_idx + 1);
        }
    }

    let _ = agent.save_history();

    let history = agent.history.lock().clone();
    let res = NexusResponse::History {
        messages: reconstruct_web_history(&history),
    };
    send_nexus_response(ws_tx, &res).await;
}

pub(super) async fn handle_get_memories(agent: &Agent, ws_tx: &tokio::sync::mpsc::Sender<Message>) {
    let items = {
        let m_store = agent.memory_store.lock();
        m_store.list_all()
    };
    match items {
        Ok(items) => {
            let memories: Vec<WebMemoryItem> = items
                .into_iter()
                .map(|record| WebMemoryItem {
                    topic: record.topic,
                    content: record.content,
                    tags: record.tags,
                    updated_at: record.updated_at,
                })
                .collect();
            send_nexus_response(ws_tx, &NexusResponse::Memories { memories }).await;
        }
        Err(e) => {
            let res = NexusResponse::Error {
                message: format!("Failed to read memories: {}", e),
            };
            send_nexus_response(ws_tx, &res).await;
        }
    }
}

pub(super) async fn handle_review_reject(
    state: &NexusState,
    agent: &Agent,
    ws_tx: &tokio::sync::mpsc::Sender<Message>,
) {
    let mut pending = state.pending_review_checkpoints.lock().await;
    if let Some(cp_count) = pending.take() {
        let mut cp_mgr = agent.checkpoint_mgr.lock();
        for _ in 0..cp_count {
            if let Err(e) = cp_mgr.undo() {
                tracing::error!("Error during review undo: {}", e);
            }
        }
    }
    send_nexus_response(ws_tx, &NexusResponse::Done).await;
}
