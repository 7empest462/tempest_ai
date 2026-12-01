use crossterm::{
    ExecutableCommand, event,
    terminal::{EnterAlternateScreen, LeaveAlternateScreen, disable_raw_mode, enable_raw_mode},
};
use miette::{IntoDiagnostic, Result};
use ratatui::{Terminal, backend::CrosstermBackend};
use std::io::stdout;
use std::time::{Duration, Instant};

use super::app::App;
use super::events::{AgentEvent, AudioCommand, ToolResponse, TuiEvent, get_theme_regex};
use super::input::handle_crossterm_event;
use super::render::ui;

static WHISPER_MODEL: tokio::sync::OnceCell<kalosm_sound::Whisper> =
    tokio::sync::OnceCell::const_new();

async fn run_whisper_session(
    mut cancel_rx: tokio::sync::oneshot::Receiver<()>,
    tui_event_tx: tokio::sync::mpsc::Sender<TuiEvent>,
) {
    use kalosm_sound::AsyncSourceTranscribeExt;

    let model_init = match WHISPER_MODEL
        .get_or_try_init(kalosm_sound::Whisper::new)
        .await
    {
        Ok(model) => model,
        Err(e) => {
            let _ = tui_event_tx
                .send(TuiEvent::AudioStatus(format!(
                    "⚠️ Failed to initialize Whisper model: {}",
                    e
                )))
                .await;
            return;
        }
    };

    let stream_res = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
        let mic = kalosm_sound::MicInput::default();
        mic.stream()
    }));

    let stream = match stream_res {
        Ok(s) => s,
        Err(e) => {
            let err_msg = if let Some(s) = e.downcast_ref::<&str>() {
                s.to_string()
            } else if let Some(s) = e.downcast_ref::<String>() {
                s.clone()
            } else {
                "Error starting stream: Requested stream configuration is not supported by the device".to_string()
            };
            let _ = tui_event_tx
                .send(TuiEvent::AudioStatus(format!("⚠️ {}", err_msg)))
                .await;
            return;
        }
    };

    let _ = tui_event_tx
        .send(TuiEvent::AudioStatus(
            "🎙️ Speak now! [Ctrl+G to stop]".to_string(),
        ))
        .await;

    use futures::StreamExt;
    let mut text_stream = stream.transcribe(model_init.clone());
    #[cfg(target_os = "macos")]
    unsafe extern "C" {
        fn objc_autoreleasePoolPush() -> *mut std::ffi::c_void;
        fn objc_autoreleasePoolPop(pool: *mut std::ffi::c_void);
    }

    tokio::select! {
        _ = &mut cancel_rx => {}
        _ = async {
            loop {
                #[cfg(target_os = "macos")]
                let pool_addr: usize = unsafe { objc_autoreleasePoolPush() as usize };

                let transcription_opt = text_stream.next().await;

                #[cfg(target_os = "macos")]
                unsafe { objc_autoreleasePoolPop(pool_addr as *mut std::ffi::c_void) };

                if let Some(transcription) = transcription_opt {
                    let text = transcription.text().to_string();
                    let _ = tui_event_tx.send(TuiEvent::AudioChunk(text)).await;
                    tokio::time::sleep(tokio::time::Duration::from_millis(300)).await;
                } else {
                    break;
                }
            }
        } => {}
    }

    let _ = tui_event_tx
        .send(TuiEvent::AudioStatus(String::new()))
        .await;
}

fn spawn_audio_worker(
    tui_event_tx: tokio::sync::mpsc::Sender<TuiEvent>,
    mut audio_cmd_rx: tokio::sync::mpsc::Receiver<AudioCommand>,
) {
    std::thread::spawn(move || {
        let Ok(rt) = tokio::runtime::Builder::new_current_thread()
            .enable_all()
            .build()
        else {
            tracing::error!("Failed to initialize TUI audio runtime");
            let _ = tui_event_tx.try_send(TuiEvent::AudioStatus(
                "⚠️ Failed to initialize TUI audio runtime".to_string(),
            ));
            return;
        };

        rt.block_on(async move {
            let mut active_cancel_tx: Option<tokio::sync::oneshot::Sender<()>> = None;
            while let Some(cmd) = audio_cmd_rx.recv().await {
                match cmd {
                    AudioCommand::Start => {
                        if let Some(cancel) = active_cancel_tx.take() {
                            let _ = cancel.send(());
                        }
                        let (cancel_tx, cancel_rx) = tokio::sync::oneshot::channel::<()>();
                        active_cancel_tx = Some(cancel_tx);
                        tokio::spawn(run_whisper_session(cancel_rx, tui_event_tx.clone()));
                    }
                    AudioCommand::Stop => {
                        if let Some(cancel) = active_cancel_tx.take() {
                            let _ = cancel.send(());
                        }
                    }
                }
            }
        });
    });
}

fn push_bounded<T>(buf: &mut Vec<T>, val: T, max_len: usize) {
    buf.push(val);
    if buf.len() > max_len {
        buf.remove(0);
    }
}

fn apply_system_update(app: &mut App, u: String) {
    if u.contains("-> Planning") || u.contains("-> PLANNING") || u.contains("PLANNING mode") {
        app.agent_mode = "PLANNING".to_string();
    } else if u.contains("-> Execution")
        || u.contains("-> EXECUTION")
        || u.contains("EXECUTION mode")
    {
        app.agent_mode = "EXECUTING".to_string();
    } else if u.contains("-> Testing") || u.contains("-> TESTING") {
        app.agent_mode = "TESTING".to_string();
    }
    app.telemetry_text = u;
}

fn handle_agent_event(app: &mut App, event: AgentEvent) {
    match event {
        AgentEvent::SystemUpdate(u) => apply_system_update(app, u),
        AgentEvent::Thinking(msg) => app.thinking_msg = msg,
        AgentEvent::RequestInput(tool, question) => {
            app.pending_input = Some((tool.clone(), question));
            app.input_response_buffer.clear();
            app.push_message(format!(
                "⚠️ [ACTION REQUIRED]: Approval needed for {} in the input bar below.",
                tool.to_uppercase()
            ));
        }
        AgentEvent::RequestPrivileges {
            rationale,
            response_tx,
        } => {
            app.pending_privilege_request = Some((rationale, response_tx));
        }
        AgentEvent::StreamToken(token) => {
            if token.is_empty() {
                if !app.current_stream.is_empty() {
                    app.push_message(format!("Tempest: {}", app.current_stream));
                    app.current_stream.clear();
                }
            } else {
                if app.current_stream.is_empty() {
                    app.reasoning_buffer.clear();
                    app.reasoning_lines = 0;
                    app.reasoning_scroll = 0;
                    app.show_reasoning = false;
                }
                app.current_stream.push_str(&token);
            }
        }
        AgentEvent::ReasoningToken(token) => {
            app.show_reasoning = true;
            if token.is_empty() {
                return;
            }
            app.reasoning_buffer.push_str(&token);
            app.reasoning_lines = app.reasoning_buffer.lines().count();
            if app.auto_scroll {
                app.reasoning_scroll = app.reasoning_lines.saturating_sub(10) as u16;
            }
        }
        AgentEvent::CommandOutput(line) => push_bounded(&mut app.command_output, line, 100),
        AgentEvent::SentinelUpdate { active, log } => {
            app.active_sentinels = active;
            if !log.is_empty() {
                push_bounded(&mut app.sentinel_log, log, 10);
            }
        }
        AgentEvent::TelemetryMetrics { cpu, gpu, ram, tps } => {
            if let Some(c) = cpu {
                push_bounded(&mut app.cpu_history, c, 100);
            }
            if let Some(g) = gpu {
                push_bounded(&mut app.gpu_history, g, 100);
            }
            if let Some(r) = ram {
                push_bounded(&mut app.ram_history, r, 100);
            }
            if let Some(t) = tps {
                push_bounded(&mut app.tps_history, t, 100);
            }
        }
        AgentEvent::SubagentStatus(msg) => app.engine_status = msg,
        AgentEvent::ContextStatus {
            used,
            total,
            kv_cache_hit_pct,
        } => {
            app.context_used = used;
            app.context_total = total;
            if let Some(hit) = kv_cache_hit_pct {
                app.kv_cache_hit_pct = Some(hit);
            }
        }
        AgentEvent::EditorEdit { path, .. } => {
            app.push_message(format!("📝 [EDITOR SYNC]: Applied changes to {}", path));
        }
        AgentEvent::ShowManual(content) => {
            app.viewer_content = Some(("OPERATIONAL MANUAL".to_string(), content));
            app.rebuild_focus();
            app.viewer_scroll = 0;
            app.focus.focus(&app.viewer_focus);
        }
        AgentEvent::AgentError(e) => {
            app.push_message(format!("❌ [CRITICAL ERROR]: {}", e));
            app.thinking_msg = None;
            app.engine_status = Some("🛑 FAILED".to_string());
        }
        AgentEvent::AgentStateChange(state) => {
            if state == "Done" {
                app.agent_mode = "IDLE".to_string();
            } else if state == "Compacting" {
                app.agent_mode = "COMPACTING".to_string();
            }
        }
        AgentEvent::ActiveTools(_) | AgentEvent::TaskUpdate(_) => {}
        AgentEvent::ToolSuccess { name, .. } => {
            app.push_message(format!(
                "✅ [TOOL]: {} completed successfully.",
                name.to_uppercase()
            ));
        }
        AgentEvent::ToolError { name, error, .. } => {
            app.push_message(format!(
                "❌ [TOOL]: {} failed: {}",
                name.to_uppercase(),
                error
            ));
        }
        AgentEvent::ToolStart { name, .. } => {
            app.push_message(format!("⚙️ [TOOL]: {} started...", name.to_uppercase()));
        }
        AgentEvent::PhaseDurations {
            planning_ms,
            executing_ms,
            verifying_ms,
        } => {
            app.push_message(format!(
                "⏱️ Phase timings: Planning: {}ms | Execution: {}ms | Verification: {}ms",
                planning_ms, executing_ms, verifying_ms
            ));
        }
    }
}

fn drain_events(
    app: &mut App,
    tui_event_rx: &mut tokio::sync::mpsc::Receiver<TuiEvent>,
    agent_rx: &mut tokio::sync::mpsc::Receiver<AgentEvent>,
) {
    while let Ok(tui_event) = tui_event_rx.try_recv() {
        match tui_event {
            TuiEvent::AudioChunk(text) => {
                app.input_buffer.insert_str(&text);
            }
            TuiEvent::AudioStatus(status) => {
                app.recording_status = (!status.is_empty()).then_some(status);
            }
        }
    }

    while let Ok(event) = agent_rx.try_recv() {
        handle_agent_event(app, event);
    }
}

pub async fn run_tui(
    mut agent_rx: tokio::sync::mpsc::Receiver<AgentEvent>,
    user_tx: tokio::sync::mpsc::Sender<String>,
    tool_tx: tokio::sync::mpsc::Sender<ToolResponse>,
    stop_flag: std::sync::Arc<std::sync::atomic::AtomicBool>,
    initial_theme: String,
) -> Result<()> {
    enable_raw_mode().into_diagnostic()?;
    stdout().execute(EnterAlternateScreen).into_diagnostic()?;
    stdout()
        .execute(crossterm::event::EnableMouseCapture)
        .into_diagnostic()?;
    let mut terminal = Terminal::new(CrosstermBackend::new(stdout())).into_diagnostic()?;

    let mut app = App::new(initial_theme);
    app.rebuild_focus();
    let (tui_event_tx, mut tui_event_rx) = tokio::sync::mpsc::channel::<TuiEvent>(100);
    let (audio_cmd_tx, audio_cmd_rx) = tokio::sync::mpsc::channel::<AudioCommand>(10);
    app.audio_cmd_tx = Some(audio_cmd_tx);
    spawn_audio_worker(tui_event_tx, audio_cmd_rx);

    let tick_rate = Duration::from_millis(50);
    let mut last_tick = Instant::now();
    let _ = get_theme_regex();

    loop {
        terminal.draw(|f| ui(f, &mut app)).into_diagnostic()?;

        let timeout = tick_rate
            .checked_sub(last_tick.elapsed())
            .unwrap_or(Duration::from_secs(0));

        if event::poll(timeout).into_diagnostic()? {
            let ev = event::read().into_diagnostic()?;
            handle_crossterm_event(&mut app, &mut terminal, ev, &user_tx, &tool_tx, &stop_flag)
                .await?;
        }

        drain_events(&mut app, &mut tui_event_rx, &mut agent_rx);

        if app.should_quit {
            break;
        }

        if last_tick.elapsed() >= tick_rate {
            app.animation_tick = app.animation_tick.wrapping_add(1);
            last_tick = Instant::now();
        }
    }

    disable_raw_mode().into_diagnostic()?;
    stdout().execute(LeaveAlternateScreen).into_diagnostic()?;
    stdout()
        .execute(crossterm::event::DisableMouseCapture)
        .into_diagnostic()?;
    Ok(())
}
