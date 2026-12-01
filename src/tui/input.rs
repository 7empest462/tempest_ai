use crossterm::event::{Event, KeyCode, KeyModifiers};
use miette::{IntoDiagnostic, Result};
use rat_focus::HasFocus;
use ratatui::{
    Terminal,
    backend::CrosstermBackend,
    layout::{Constraint, Direction, Layout},
    widgets::{Block, Borders},
};
use ratatui_textarea::TextArea;
use std::io::Stdout;
use std::path::Path;
use std::sync::{Arc, atomic::AtomicBool};

use super::app::App;
use super::events::{AudioCommand, ToolResponse, persist_theme_to_config};
use super::input_explorer::{handle_char_key, handle_context_menu_popup, handle_nav_key};

pub(super) async fn submit_chat_input(
    app: &mut App,
    user_tx: &tokio::sync::mpsc::Sender<String>,
    stop_flag: &Arc<AtomicBool>,
) {
    if app.input_buffer.text().is_empty() {
        return;
    }
    let msg = app.input_buffer.text().to_string();
    if msg.trim() == "/quit" {
        app.should_quit = true;
        stop_flag.store(true, std::sync::atomic::Ordering::Relaxed);
    } else {
        app.push_message(format!("You: {}", msg));
        let _ = user_tx.send(msg).await;
        app.auto_scroll = true;
        app.input_buffer.set_text("");
    }
}

pub(super) fn open_file_in_viewer(app: &mut App, full_path: &Path, init_editor: bool) {
    let Ok(content) = std::fs::read_to_string(full_path) else {
        return;
    };
    let path_str = full_path.to_string_lossy().into_owned();
    app.viewer_content = Some((path_str.clone(), content.clone()));
    app.rebuild_focus();
    app.viewer_scroll = 0;
    if init_editor {
        let mut textarea = TextArea::from(content.lines().map(String::from));
        textarea.set_block(
            Block::default()
                .borders(Borders::ALL)
                .title(format!(" 📝 EDITING: {} ", path_str)),
        );
        app.viewer_editor = Some(textarea);
        app.is_editing = false;
    }
    app.focus.focus(&app.viewer_focus);
}

pub(super) async fn execute_command_palette_option(
    app: &mut App,
    user_tx: &tokio::sync::mpsc::Sender<String>,
    option: &str,
) {
    app.push_message(format!("⚡ [PALETTE]: Executing '{}'", option));

    if option.starts_with("Theme: ") {
        let theme_name = match option {
            "Theme: Base16 Ocean (Dark)" => "base16-ocean.dark",
            "Theme: Base16 Mocha" => "base16-mocha.dark",
            "Theme: Base16 Eighties" => "base16-eighties.dark",
            "Theme: Solarized (Dark)" => "Solarized (dark)",
            "Theme: Solarized (Light)" => "Solarized (light)",
            _ => "base16-ocean.dark",
        };
        app.current_theme = theme_name.to_string();
        app.push_message(format!("🎨 Aesthetic updated to {}", theme_name));
        persist_theme_to_config(theme_name);
    } else {
        let cmd = match option {
            "Hot-Swap: DeepSeek R1 (Distill)" => "/switch deepseek-r1:8b".to_string(),
            "Hot-Swap: Qwen 2.5 Coder" => "/switch qwen2.5-coder:7b".to_string(),
            "Toggle Safe Mode: ON/OFF" => "/safemode".to_string(),
            "Recall: Latest Memory Item" => "/recall".to_string(),
            "System: Compact Context" => "/compact".to_string(),
            "Sentinel: Toggle Hardcore Mode" => "/toggle_hardcore".to_string(),
            other => format!("/{}", other.to_lowercase().replace(' ', "_")),
        };
        let _ = user_tx.send(cmd).await;
    }
}

pub(super) enum OverlayKind {
    CommandPalette,
    ContextMenu,
}

pub(super) fn close_overlay(app: &mut App, kind: OverlayKind) {
    match kind {
        OverlayKind::CommandPalette => app.show_command_palette = false,
        OverlayKind::ContextMenu => app.show_context_menu = false,
    }
    app.rebuild_focus();
    let return_focus: &dyn rat_focus::HasFocus = match kind {
        OverlayKind::CommandPalette => &app.input_buffer,
        OverlayKind::ContextMenu => &app.explorer_focus,
    };
    app.focus.focus(return_focus);
}

async fn handle_command_palette_popup(
    app: &mut App,
    user_tx: &tokio::sync::mpsc::Sender<String>,
    ev: &Event,
) -> bool {
    use rat_event::{HandleEvent, Popup};
    use rat_menu::event::MenuOutcome;
    match app.command_palette_state.handle(ev, Popup) {
        MenuOutcome::Activated(idx) => {
            if let Some(option) = app.command_palette_options.get(idx).cloned() {
                execute_command_palette_option(app, user_tx, &option).await;
            }
            close_overlay(app, OverlayKind::CommandPalette);
            true
        }
        MenuOutcome::Selected(_) => true,
        MenuOutcome::Hide => {
            close_overlay(app, OverlayKind::CommandPalette);
            true
        }
        MenuOutcome::Changed | MenuOutcome::Unchanged => {
            if let Event::Key(key) = ev
                && key.code == KeyCode::Esc
            {
                close_overlay(app, OverlayKind::CommandPalette);
            }
            true
        }
        MenuOutcome::Continue => {
            if let Event::Key(key) = ev
                && key.code == KeyCode::Esc
            {
                close_overlay(app, OverlayKind::CommandPalette);
                return true;
            }
            false
        }
        _ => false,
    }
}

pub(super) fn build_main_constraints(app: &App) -> Vec<Constraint> {
    let mut main_constraints = Vec::new();
    let explorer_width = if app.show_explorer { 18 } else { 0 };
    let reasoning_width = if app.show_reasoning { 35 } else { 0 };
    let viewer_width = if app.viewer_content.is_some() { 35 } else { 0 };

    if app.show_explorer {
        main_constraints.push(Constraint::Percentage(explorer_width));
    }
    let chat_width = 100 - explorer_width - reasoning_width - viewer_width;
    main_constraints.push(Constraint::Percentage(chat_width));
    if app.show_reasoning {
        main_constraints.push(Constraint::Percentage(reasoning_width));
    }
    if app.viewer_content.is_some() {
        main_constraints.push(Constraint::Percentage(viewer_width));
    }
    main_constraints
}

fn handle_mouse_click(
    app: &mut App,
    terminal: &Terminal<CrosstermBackend<Stdout>>,
    mev: &crossterm::event::MouseEvent,
) -> Result<()> {
    let size = terminal.size().into_diagnostic()?;
    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(8),
            Constraint::Min(3),
            Constraint::Length(3),
        ])
        .split(size.into());

    if let Some(&main_area) = chunks.get(1) {
        let main_chunks = Layout::default()
            .direction(Direction::Horizontal)
            .constraints(build_main_constraints(app))
            .split(main_area);

        let pos = ratatui::layout::Position {
            x: mev.column,
            y: mev.row,
        };
        let mut current_idx = 0;
        if app.show_explorer {
            if main_chunks
                .get(current_idx)
                .is_some_and(|r| r.contains(pos))
            {
                app.focus.focus(&app.explorer_focus);
            }
            current_idx += 1;
        }
        if main_chunks
            .get(current_idx)
            .is_some_and(|r| r.contains(pos))
        {
            app.focus.focus(&app.input_buffer);
        }
        current_idx += 1;
        if app.show_reasoning {
            if main_chunks
                .get(current_idx)
                .is_some_and(|r| r.contains(pos))
            {
                app.focus.focus(&app.reasoning_focus);
            }
            current_idx += 1;
        }
        if app.viewer_content.is_some()
            && main_chunks
                .get(current_idx)
                .is_some_and(|r| r.contains(pos))
        {
            app.focus.focus(&app.viewer_focus);
        }
    }
    Ok(())
}

fn handle_mouse_scroll(app: &mut App, kind: crossterm::event::MouseEventKind) {
    use crossterm::event::MouseEventKind;
    if app.input_buffer.is_focused() {
        match kind {
            MouseEventKind::ScrollUp => {
                let cur = app.list_state.selected().unwrap_or(0);
                app.list_state.select(Some(cur.saturating_sub(1)));
                app.auto_scroll = false;
            }
            MouseEventKind::ScrollDown => {
                let cur = app.list_state.selected().unwrap_or(0);
                app.list_state.select(Some(cur + 1));
            }
            _ => {}
        }
    } else if app.viewer_focus.get() {
        match kind {
            MouseEventKind::ScrollUp => app.viewer_scroll = app.viewer_scroll.saturating_sub(1),
            MouseEventKind::ScrollDown => app.viewer_scroll = app.viewer_scroll.saturating_add(1),
            _ => {}
        }
    } else {
        match kind {
            MouseEventKind::ScrollUp => {
                app.reasoning_scroll = app.reasoning_scroll.saturating_sub(1);
            }
            MouseEventKind::ScrollDown => {
                app.reasoning_scroll = app.reasoning_scroll.saturating_add(1);
            }
            _ => {}
        }
    }
}

async fn handle_modal_input_key(
    app: &mut App,
    tool_tx: &tokio::sync::mpsc::Sender<ToolResponse>,
    key: crossterm::event::KeyEvent,
) -> bool {
    if app.pending_input.is_some() {
        match key.code {
            KeyCode::Enter => {
                let mut resp = app.input_response_buffer.clone();
                if resp.is_empty() {
                    resp = "y".to_string();
                }
                let _ = tool_tx.send(ToolResponse::Text(resp)).await;
                app.pending_input = None;
                app.input_response_buffer.clear();
            }
            KeyCode::Char(c) => app.input_response_buffer.push(c),
            KeyCode::Backspace => {
                app.input_response_buffer.pop();
            }
            KeyCode::Esc => {
                let _ = tool_tx.send(ToolResponse::Text("n".to_string())).await;
                app.pending_input = None;
                app.input_response_buffer.clear();
            }
            _ => {}
        }
        return true;
    }

    if let Some((_rationale, resp_tx)) = &app.pending_privilege_request {
        match key.code {
            KeyCode::Char('y') | KeyCode::Char('Y') => {
                let tx = resp_tx.clone();
                tokio::spawn(async move {
                    let _ = tx.send(ToolResponse::Confirmed(true)).await;
                });
                app.pending_privilege_request = None;
            }
            KeyCode::Char('n') | KeyCode::Char('N') | KeyCode::Esc => {
                let tx = resp_tx.clone();
                tokio::spawn(async move {
                    let _ = tx.send(ToolResponse::Confirmed(false)).await;
                });
                app.pending_privilege_request = None;
            }
            _ => {}
        }
        return true;
    }

    false
}

fn toggle_voice_recording(app: &mut App) {
    if app.is_recording {
        if let Some(ref cmd_tx) = app.audio_cmd_tx {
            let _ = cmd_tx.try_send(AudioCommand::Stop);
        }
        app.is_recording = false;
        app.recording_status = None;
        app.push_message("🎙️ [MIC]: Stopped recording.".to_string());
    } else {
        if let Some(ref cmd_tx) = app.audio_cmd_tx {
            let _ = cmd_tx.try_send(AudioCommand::Start);
        }
        app.is_recording = true;
        app.recording_status = Some("🎙️ Loading Whisper...".to_string());
        app.push_message("🎙️ [MIC]: Initializing Whisper audio...".to_string());
    }
}

async fn handle_focused_input_buffer_key(
    app: &mut App,
    user_tx: &tokio::sync::mpsc::Sender<String>,
    stop_flag: &Arc<AtomicBool>,
    key: crossterm::event::KeyEvent,
    ev: &Event,
) -> bool {
    let is_ctrl = key.modifiers.contains(KeyModifiers::CONTROL);
    let is_alt = key.modifiers.contains(KeyModifiers::ALT);
    let is_shift = key.modifiers.contains(KeyModifiers::SHIFT);

    match key.code {
        KeyCode::Char('c' | 'C' | 'e' | 'E' | 'p' | 'P') if is_ctrl => false,
        KeyCode::Char('g') | KeyCode::Char('G') if is_ctrl => {
            toggle_voice_recording(app);
            true
        }
        KeyCode::Enter if is_ctrl || is_alt || is_shift => {
            submit_chat_input(app, user_tx, stop_flag).await;
            true
        }
        KeyCode::Char('j') | KeyCode::Char('J') if is_ctrl => {
            submit_chat_input(app, user_tx, stop_flag).await;
            true
        }
        KeyCode::Up if is_ctrl || is_alt => {
            let cur = app.list_state.selected().unwrap_or(0);
            app.list_state.select(Some(cur.saturating_sub(1)));
            app.auto_scroll = false;
            true
        }
        KeyCode::Down if is_ctrl || is_alt => {
            let cur = app.list_state.selected().unwrap_or(0);
            app.list_state.select(Some(cur + 1));
            true
        }
        KeyCode::PageUp => {
            let cur = app.list_state.selected().unwrap_or(0);
            app.list_state.select(Some(cur.saturating_sub(15)));
            app.auto_scroll = false;
            true
        }
        KeyCode::PageDown => {
            let cur = app.list_state.selected().unwrap_or(0);
            app.list_state.select(Some(cur + 15));
            true
        }
        _ => {
            use rat_event::HandleEvent;
            use rat_markdown::MarkDown;
            let mark_down = MarkDown::new(80);
            app.input_buffer.handle(ev, mark_down);
            true
        }
    }
}

pub(super) async fn handle_crossterm_event(
    app: &mut App,
    terminal: &mut Terminal<CrosstermBackend<Stdout>>,
    ev: Event,
    user_tx: &tokio::sync::mpsc::Sender<String>,
    tool_tx: &tokio::sync::mpsc::Sender<ToolResponse>,
    stop_flag: &Arc<AtomicBool>,
) -> Result<()> {
    use rat_event::{HandleEvent, Outcome, Regular};
    if app.focus.handle(&ev, Regular) == Outcome::Changed {
        return Ok(());
    }
    if app.show_command_palette && handle_command_palette_popup(app, user_tx, &ev).await {
        return Ok(());
    }
    if app.show_context_menu && handle_context_menu_popup(app, user_tx, &ev).await {
        return Ok(());
    }
    if let Event::Mouse(mev) = &ev {
        if let crossterm::event::MouseEventKind::Down(crossterm::event::MouseButton::Left) =
            mev.kind
        {
            handle_mouse_click(app, terminal, mev)?;
        }
        handle_mouse_scroll(app, mev.kind);
    }

    if let Event::Key(key) = ev {
        if handle_modal_input_key(app, tool_tx, key).await {
            return Ok(());
        }
        if app.viewer_focus.get() && app.is_editing {
            match key.code {
                KeyCode::Esc => {}
                KeyCode::Char('s') | KeyCode::Char('S')
                    if key.modifiers.contains(KeyModifiers::CONTROL) => {}
                _ => {
                    if let Some(textarea) = &mut app.viewer_editor {
                        textarea.input(ev);
                    }
                    return Ok(());
                }
            }
        }
        if app.input_buffer.is_focused()
            && handle_focused_input_buffer_key(app, user_tx, stop_flag, key, &ev).await
        {
            return Ok(());
        }
        match key.code {
            KeyCode::Char(c) => handle_char_key(app, user_tx, stop_flag, c, key, &ev).await,
            other => handle_nav_key(app, user_tx, stop_flag, other, &ev).await,
        }
    }
    Ok(())
}
