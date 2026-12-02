use axum::{
    Router,
    extract::ws::{Message, WebSocketUpgrade},
    response::IntoResponse,
    routing::get,
};
use include_dir::{Dir, include_dir};
use std::io::Write;
use std::sync::Arc;
use tower_http::cors::CorsLayer;

use crate::agent::Agent;
use crate::tui::{AgentEvent, ToolResponse};

use super::socket::handle_socket;
use super::types::{NexusResponse, NexusState};

static WEB_DIR: Dir<'_> = include_dir!("tempest-web/dist");

pub(super) fn broadcast_response(tx: &tokio::sync::broadcast::Sender<String>, res: &NexusResponse) {
    if let Ok(json) = serde_json::to_string(res) {
        let _ = tx.send(json);
    }
}

pub(super) async fn send_nexus_response(
    tx: &tokio::sync::mpsc::Sender<Message>,
    response: &NexusResponse,
) {
    if let Ok(json) = serde_json::to_string(response) {
        let _ = tx.send(Message::Text(json.into())).await;
    }
}

fn map_agent_event_to_response(evt: AgentEvent) -> Option<NexusResponse> {
    match evt {
        AgentEvent::AgentStateChange(state) => Some(NexusResponse::AgentStateChange { state }),
        AgentEvent::ActiveTools(tools) => Some(NexusResponse::ActiveTools { tools }),
        AgentEvent::TaskUpdate(task) => Some(NexusResponse::TaskUpdate { task }),
        AgentEvent::RequestInput(id, prompt) if id == "BATCH_APPROVAL" => {
            Some(NexusResponse::SafeModeRequest {
                rationale: "The agent is requesting batch approval for the following changes."
                    .to_string(),
                diff: prompt,
            })
        }
        AgentEvent::RequestInput(id, prompt) if id == "ask_user" => {
            Some(NexusResponse::AskUserRequest { question: prompt })
        }
        AgentEvent::RequestPrivileges { rationale, .. } => Some(NexusResponse::SafeModeRequest {
            rationale: format!("Privilege Escalation Requested: {}", rationale),
            diff: "PERMISSION REQUEST".to_string(),
        }),
        AgentEvent::ReasoningToken(token) => Some(NexusResponse::ReasoningToken { token }),
        AgentEvent::StreamToken(token) => Some(NexusResponse::StreamToken { token }),
        AgentEvent::TelemetryMetrics { tps, .. } if tps.is_some() => {
            Some(NexusResponse::InferenceMetrics {
                tps,
                ctx_used: None,
                ctx_total: None,
                kv_cache_hit_pct: None,
                planning_duration_ms: None,
                executing_duration_ms: None,
                verifying_duration_ms: None,
            })
        }
        AgentEvent::ContextStatus {
            used,
            total,
            kv_cache_hit_pct,
        } => Some(NexusResponse::InferenceMetrics {
            tps: None,
            ctx_used: Some(used),
            ctx_total: Some(total),
            kv_cache_hit_pct,
            planning_duration_ms: None,
            executing_duration_ms: None,
            verifying_duration_ms: None,
        }),
        AgentEvent::PhaseDurations {
            planning_ms,
            executing_ms,
            verifying_ms,
        } => Some(NexusResponse::InferenceMetrics {
            tps: None,
            ctx_used: None,
            ctx_total: None,
            kv_cache_hit_pct: None,
            planning_duration_ms: Some(planning_ms),
            executing_duration_ms: Some(executing_ms),
            verifying_duration_ms: Some(verifying_ms),
        }),
        AgentEvent::SentinelUpdate { active, log } if !log.is_empty() => {
            let sentinel = active
                .first()
                .cloned()
                .unwrap_or_else(|| "Unknown".to_string());
            Some(NexusResponse::SentinelLog {
                sentinel,
                message: log,
            })
        }
        AgentEvent::EditorEdit { path, content } => {
            Some(NexusResponse::FileContent { path, content })
        }
        AgentEvent::ToolSuccess { name, args, output } => Some(NexusResponse::ToolResult {
            name,
            args,
            output,
            success: true,
        }),
        AgentEvent::ToolError { name, error, args } => Some(NexusResponse::ToolResult {
            name,
            args,
            output: Some(error),
            success: false,
        }),
        AgentEvent::ToolStart { name, args } => Some(NexusResponse::ToolStart { name, args }),
        _ => None,
    }
}

fn spawn_agent_event_forwarder(
    event_rx: Option<tokio::sync::mpsc::Receiver<AgentEvent>>,
    b_tx: tokio::sync::broadcast::Sender<String>,
) {
    let Some(mut rx) = event_rx else {
        return;
    };
    tokio::spawn(async move {
        while let Some(evt) = rx.recv().await {
            if let Some(res) = map_agent_event_to_response(evt) {
                broadcast_response(&b_tx, &res);
            }
        }
    });
}

fn build_nexus_state(
    agent: Agent,
    backend_id: String,
    broadcast_tx: tokio::sync::broadcast::Sender<String>,
    tool_tx: Option<tokio::sync::mpsc::Sender<ToolResponse>>,
) -> Arc<NexusState> {
    let (planner_model, executor_model, verifier_model, effective_backend_id) =
        if agent.vram_time_sharing {
            let unified = agent.get_model();
            (
                unified.clone(),
                unified.clone(),
                unified,
                format!("{} (VRAM Sharing)", backend_id),
            )
        } else {
            (
                agent.planner_model.clone().unwrap_or_default(),
                agent.executor_model.clone().unwrap_or_default(),
                agent.verifier_model.clone().unwrap_or_default(),
                backend_id,
            )
        };

    Arc::new(NexusState {
        planner_model,
        executor_model,
        verifier_model,
        agent,
        backend_id: effective_backend_id,
        broadcast_tx,
        tool_tx,
        stop_flag: Arc::new(std::sync::atomic::AtomicBool::new(false)),
        pending_review_checkpoints: Arc::new(tokio::sync::Mutex::new(None)),
        #[cfg(feature = "game-master")]
        social_store: Arc::new(tokio::sync::Mutex::new(
            crate::social_memory::SocialMemoryStore::default(),
        )),
        #[cfg(feature = "game-master")]
        director: Arc::new(tokio::sync::Mutex::new(
            crate::game_master_director::GameMasterDirector::default(),
        )),
    })
}

pub async fn run_nexus(
    agent: Agent,
    port: u16,
    backend_id: String,
    event_rx: Option<tokio::sync::mpsc::Receiver<AgentEvent>>,
    tool_tx: Option<tokio::sync::mpsc::Sender<ToolResponse>>,
) {
    let (b_tx, _b_rx) = tokio::sync::broadcast::channel(4096);
    let state = build_nexus_state(agent, backend_id, b_tx.clone(), tool_tx);
    spawn_agent_event_forwarder(event_rx, b_tx);

    let app = Router::new().route("/ws", get(ws_handler));
    #[cfg(feature = "game-master")]
    let app = app.route(
        "/api/gamemaster",
        axum::routing::post(gamemaster_post_handler),
    );
    let app = app
        .fallback(static_handler)
        .layer(CorsLayer::permissive())
        .with_state(state);

    let listener = match tokio::net::TcpListener::bind(format!("0.0.0.0:{}", port)).await {
        Ok(l) => l,
        Err(e) => {
            tracing::error!("❌ Failed to bind Tempest Nexus on port {}: {}", port, e);
            return;
        }
    };
    let _ = writeln!(
        std::io::stdout(),
        "🌪️  Tempest Nexus Online: http://localhost:{}",
        port
    );
    if let Err(e) = axum::serve(listener, app).await {
        tracing::error!("❌ Tempest Nexus server error: {}", e);
    }
}

#[cfg(feature = "game-master")]
async fn gamemaster_post_handler(
    axum::extract::State(state): axum::extract::State<Arc<NexusState>>,
    axum::Json(spec): axum::Json<crate::game_master::WorldSpec>,
) -> impl IntoResponse {
    let spec_val = serde_json::to_value(&spec).unwrap_or_default();
    broadcast_response(
        &state.broadcast_tx,
        &NexusResponse::GameMasterSpec { spec: spec_val },
    );
    axum::Json(serde_json::json!({"status": "ok"}))
}

async fn ws_handler(
    ws: WebSocketUpgrade,
    axum::extract::State(state): axum::extract::State<Arc<NexusState>>,
) -> impl IntoResponse {
    ws.on_upgrade(move |socket| handle_socket(socket, state))
}

async fn static_handler(uri: axum::http::Uri) -> impl IntoResponse {
    let path = uri.path().trim_start_matches('/');
    let path = if path.is_empty() { "index.html" } else { path };

    match WEB_DIR.get_file(path) {
        Some(file) => {
            let mime = mime_guess::from_path(path).first_or_octet_stream();
            (
                axum::http::StatusCode::OK,
                [(axum::http::header::CONTENT_TYPE, mime.as_ref())],
                file.contents(),
            )
                .into_response()
        }
        None => {
            let has_extension = path.rsplit('/').next().is_some_and(|seg| seg.contains('.'));
            if !has_extension && let Some(index) = WEB_DIR.get_file("index.html") {
                return (
                    axum::http::StatusCode::OK,
                    [(axum::http::header::CONTENT_TYPE, "text/html")],
                    index.contents(),
                )
                    .into_response();
            }
            axum::http::StatusCode::NOT_FOUND.into_response()
        }
    }
}
