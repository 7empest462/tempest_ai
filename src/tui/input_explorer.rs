use crossterm::event::{Event, KeyCode, KeyModifiers};
use rat_focus::HasFocus;
use std::sync::{Arc, atomic::AtomicBool};

use super::app::App;
use super::input::{
    OverlayKind, close_overlay, execute_command_palette_option, open_file_in_viewer,
    submit_chat_input,
};

pub(super) async fn handle_context_menu_popup(
    app: &mut App,
    user_tx: &tokio::sync::mpsc::Sender<String>,
    ev: &Event,
) -> bool {
    use rat_event::{HandleEvent, Popup};
    use rat_menu::event::MenuOutcome;
    match app.context_menu_state.handle(ev, Popup) {
        MenuOutcome::Activated(idx) => {
            if let Some(option) = app.context_menu_options.get(idx).cloned()
                && let Some(explorer_idx) = app.explorer_state.selected()
                && let Some(entry_name) =
                    app.explorer_files.get(explorer_idx).map(|e| e.name.clone())
            {
                let full_path = app.current_explorer_dir.join(&entry_name);
                let full_path_str = full_path.to_string_lossy().into_owned();
                app.push_message(format!(
                    "⚡ [MENU]: Executing '{}' on {}",
                    option, entry_name
                ));

                let cmd = match option.as_str() {
                    "View / Edit File" => {
                        open_file_in_viewer(app, &full_path, true);
                        None
                    }
                    "Analyze Code with Tempest" => Some(format!(
                        "Explain this code and check for issues in: {}",
                        full_path_str
                    )),
                    "Stage changes (Git Add)" => {
                        Some(format!("Stage this file to git: {}", full_path_str))
                    }
                    "Delete File safely" | "Delete Directory" => {
                        Some(format!("Delete this file safely: {}", full_path_str))
                    }
                    "Open Directory" => {
                        app.current_explorer_dir.push(&entry_name);
                        app.refresh_explorer();
                        app.explorer_state.select(Some(0));
                        None
                    }
                    "List Files with Tempest" => Some(format!(
                        "List files in this directory using Tempest: {}",
                        full_path_str
                    )),
                    "Create Subdirectory" => Some(format!(
                        "Create a new subdirectory inside: {}",
                        full_path_str
                    )),
                    _ => None,
                };

                if let Some(cmd_str) = cmd {
                    app.push_message(format!("You: {}", cmd_str));
                    let _ = user_tx.send(cmd_str).await;
                    app.focus.focus(&app.input_buffer);
                }
            }
            app.show_context_menu = false;
            app.rebuild_focus();
            if !app.viewer_focus.get() {
                app.focus.focus(&app.explorer_focus);
            }
            true
        }
        MenuOutcome::Selected(_) => true,
        MenuOutcome::Hide => {
            close_overlay(app, OverlayKind::ContextMenu);
            true
        }
        MenuOutcome::Changed | MenuOutcome::Unchanged => {
            if let Event::Key(key) = ev
                && key.code == KeyCode::Esc
            {
                close_overlay(app, OverlayKind::ContextMenu);
            }
            true
        }
        MenuOutcome::Continue => {
            if let Event::Key(key) = ev
                && key.code == KeyCode::Esc
            {
                close_overlay(app, OverlayKind::ContextMenu);
                return true;
            }
            false
        }
        _ => false,
    }
}

async fn run_explorer_suggestion(
    app: &mut App,
    user_tx: &tokio::sync::mpsc::Sender<String>,
    c: char,
) {
    if !app.messages.is_empty() {
        return;
    }
    let selected_path = app
        .explorer_state
        .selected()
        .and_then(|idx| app.explorer_files.get(idx))
        .map(|entry| app.current_explorer_dir.join(&entry.name));

    let suggestions = match &selected_path {
        Some(p) => app.generate_file_suggestions(&p.to_string_lossy()),
        None => app.get_general_suggestions(),
    };

    if let Some(d) = c.to_digit(10) {
        let num = d as usize;
        if num > 0
            && let Some(suggestion) = suggestions.get(num - 1)
        {
            let cmd = match &selected_path {
                Some(p) => format!("{}: {}", suggestion, p.to_string_lossy()),
                None => suggestion.clone(),
            };
            app.push_message(format!("You: {}", cmd));
            let _ = user_tx.send(cmd).await;
            app.focus.focus(&app.input_buffer);
        }
    }
}

fn open_explorer_context_menu(app: &mut App) {
    let Some(idx) = app.explorer_state.selected() else {
        return;
    };
    let Some(entry) = app.explorer_files.get(idx) else {
        return;
    };
    app.context_menu_options = if entry.is_dir {
        vec![
            "Open Directory".to_string(),
            "List Files with Tempest".to_string(),
            "Create Subdirectory".to_string(),
            "Delete Directory".to_string(),
        ]
    } else {
        vec![
            "View / Edit File".to_string(),
            "Analyze Code with Tempest".to_string(),
            "Stage changes (Git Add)".to_string(),
            "Delete File safely".to_string(),
        ]
    };
    app.show_context_menu = true;
    app.rebuild_focus();
    app.focus.focus(&app.context_menu_state);
    app.context_menu_state.set_active(true);
    app.context_menu_state.select(Some(0));
}

async fn handle_explorer_char(app: &mut App, user_tx: &tokio::sync::mpsc::Sender<String>, c: char) {
    match c {
        '1'..='5' => run_explorer_suggestion(app, user_tx, c).await,
        'j' => {
            let cur = app.explorer_state.selected().unwrap_or(0);
            app.explorer_state.select(Some(cur + 1));
        }
        'k' => {
            let cur = app.explorer_state.selected().unwrap_or(0);
            app.explorer_state.select(Some(cur.saturating_sub(1)));
        }
        'h' => {
            app.current_explorer_dir.pop();
            app.refresh_explorer();
            app.explorer_state.select(Some(0));
        }
        'l' => {
            if let Some(idx) = app.explorer_state.selected()
                && let Some(entry) = app.explorer_files.get(idx).cloned()
            {
                if entry.is_dir {
                    if entry.name == ".." {
                        app.current_explorer_dir.pop();
                    } else {
                        app.current_explorer_dir.push(entry.name);
                    }
                    app.refresh_explorer();
                    app.explorer_state.select(Some(0));
                } else {
                    let full_path = app.current_explorer_dir.join(&entry.name);
                    open_file_in_viewer(app, &full_path, true);
                }
            }
        }
        'c' => {
            if let Some(idx) = app.explorer_state.selected()
                && let Some(entry) = app.explorer_files.get(idx)
            {
                let full_path = app.current_explorer_dir.join(&entry.name);
                app.push_message(format!("📋 [COPIED]: {}", full_path.to_string_lossy()));
            }
        }
        'f' | 'r' => {
            if let Some(idx) = app.explorer_state.selected()
                && let Some(entry) = app.explorer_files.get(idx)
                && !entry.is_dir
            {
                let full_path = app.current_explorer_dir.join(&entry.name);
                let verb = if c == 'f' { "Fix" } else { "Refactor" };
                let cmd = format!("{} this file: {}", verb, full_path.to_string_lossy());
                app.push_message(format!("You: {}", cmd));
                let _ = user_tx.send(cmd).await;
                app.focus.focus(&app.input_buffer);
            }
        }
        'e' => {
            if let Some(idx) = app.explorer_state.selected()
                && let Some(entry) = app.explorer_files.get(idx)
                && !entry.is_dir
            {
                let full_path = app.current_explorer_dir.join(&entry.name);
                app.input_buffer
                    .insert_str(format!(" [CONTEXT: {}] ", full_path.to_string_lossy()));
                app.focus.focus(&app.input_buffer);
            }
        }
        'm' => open_explorer_context_menu(app),
        _ => {
            app.explorer_query.push(c);
            app.refresh_explorer();
        }
    }
}

pub(super) async fn handle_char_key(
    app: &mut App,
    user_tx: &tokio::sync::mpsc::Sender<String>,
    stop_flag: &Arc<AtomicBool>,
    c: char,
    key: crossterm::event::KeyEvent,
    ev: &Event,
) {
    let is_ctrl = key.modifiers.contains(KeyModifiers::CONTROL);
    if is_ctrl && (c == 'c' || c == 'C') {
        app.should_quit = true;
        stop_flag.store(true, std::sync::atomic::Ordering::Relaxed);
    } else if is_ctrl && (c == 'e' || c == 'E') {
        app.show_explorer = !app.show_explorer;
        app.rebuild_focus();
        if app.show_explorer {
            app.refresh_explorer();
            app.focus.focus(&app.explorer_focus);
            app.explorer_state.select(Some(0));
        } else if app.explorer_focus.get() {
            app.focus.focus(&app.input_buffer);
        }
    } else if is_ctrl && (c == 'p' || c == 'P') {
        app.show_command_palette = !app.show_command_palette;
        if app.show_command_palette {
            app.focus.focus(&app.command_palette_state);
            app.command_palette_state.set_active(true);
            app.command_palette_state.select(Some(0));
        } else {
            app.command_palette_state.set_active(false);
            if app.command_palette_state.is_focused() {
                app.focus.focus(&app.input_buffer);
            }
        }
    } else if is_ctrl && (c == 's' || c == 'S') {
        if let (Some((path, _)), Some(textarea)) = (&app.viewer_content, &app.viewer_editor) {
            let path = path.clone();
            let new_content = textarea.lines().join("\n");
            if std::fs::write(&path, &new_content).is_ok() {
                app.push_message(format!("💾 [SAVED]: {}", path));
                app.viewer_content = Some((path, new_content));
                app.rebuild_focus();
            }
        }
    } else if app.command_palette_state.is_focused() {
    } else if app.explorer_focus.get() {
        handle_explorer_char(app, user_tx, c).await;
    } else if app.viewer_focus.get() {
        if matches!(c, 'q' | 'Q' | 'x' | 'X') {
            app.viewer_content = None;
            app.rebuild_focus();
            app.viewer_editor = None;
            app.is_editing = false;
            if app.show_explorer {
                app.focus.focus(&app.explorer_focus);
            } else {
                app.focus.focus(&app.input_buffer);
            }
        } else if matches!(c, 'i' | 'I') {
            app.is_editing = true;
            app.push_message(
                "📝 [EDITOR]: Entered EDIT mode. Press Esc to exit, Ctrl+S to save.".to_string(),
            );
        }
    } else if app.input_buffer.is_focused() {
        use rat_event::HandleEvent;
        use rat_markdown::MarkDown;
        app.input_buffer.handle(ev, MarkDown::new(80));
    }
}

fn scroll_step(app: &mut App, delta: isize, include_secondary_lists: bool) {
    let apply = |cur: usize| -> usize {
        if delta < 0 {
            cur.saturating_sub(delta.unsigned_abs())
        } else {
            cur + delta as usize
        }
    };
    let apply_u16 = |cur: u16| -> u16 {
        let d = delta.unsigned_abs().min(u16::MAX as usize) as u16;
        if delta < 0 {
            cur.saturating_sub(d)
        } else {
            cur.saturating_add(d)
        }
    };

    if app.input_buffer.is_focused() {
        let cur = app.list_state.selected().unwrap_or(0);
        app.list_state.select(Some(apply(cur)));
        if delta < 0 {
            app.auto_scroll = false;
        }
    } else if include_secondary_lists && app.explorer_focus.get() {
        let cur = app.explorer_state.selected().unwrap_or(0);
        app.explorer_state.select(Some(apply(cur)));
    } else if include_secondary_lists && app.command_palette_state.is_focused() {
        let cur = app.command_palette_state.selected().unwrap_or(0);
        app.command_palette_state.select(Some(apply(cur)));
    } else if app.viewer_focus.get() {
        app.viewer_scroll = apply_u16(app.viewer_scroll);
    } else {
        app.reasoning_scroll = apply_u16(app.reasoning_scroll);
    }
}

pub(super) async fn handle_nav_key(
    app: &mut App,
    user_tx: &tokio::sync::mpsc::Sender<String>,
    stop_flag: &Arc<AtomicBool>,
    code: KeyCode,
    ev: &Event,
) {
    match code {
        KeyCode::Backspace => {
            if app.command_palette_state.is_focused() {
            } else if app.explorer_focus.get() {
                if !app.explorer_query.is_empty() {
                    app.explorer_query.pop();
                    app.refresh_explorer();
                } else {
                    app.current_explorer_dir.pop();
                    app.refresh_explorer();
                    app.explorer_state.select(Some(0));
                }
            } else if app.input_buffer.is_focused() {
                use rat_event::HandleEvent;
                use rat_markdown::MarkDown;
                app.input_buffer.handle(ev, MarkDown::new(80));
            }
        }
        KeyCode::Enter => {
            if app.command_palette_state.is_focused() {
                if let Some(idx) = app.command_palette_state.selected()
                    && let Some(option) = app.command_palette_options.get(idx).cloned()
                {
                    execute_command_palette_option(app, user_tx, &option).await;
                    app.show_command_palette = false;
                    app.rebuild_focus();
                    app.focus.focus(&app.input_buffer);
                }
            } else if app.explorer_focus.get() {
                if let Some(idx) = app.explorer_state.selected()
                    && let Some(entry) = app.explorer_files.get(idx).cloned()
                {
                    if entry.is_dir {
                        if entry.name == ".." {
                            app.current_explorer_dir.pop();
                        } else {
                            app.current_explorer_dir.push(entry.name);
                        }
                        app.refresh_explorer();
                        app.explorer_state.select(Some(0));
                    } else {
                        let full_path = app.current_explorer_dir.join(entry.name);
                        open_file_in_viewer(app, &full_path, false);
                    }
                }
            } else if app.input_buffer.is_focused() {
                submit_chat_input(app, user_tx, stop_flag).await;
            }
        }
        KeyCode::Up => scroll_step(app, -1, true),
        KeyCode::Down => scroll_step(app, 1, true),
        KeyCode::PageUp => scroll_step(app, -15, false),
        KeyCode::PageDown => scroll_step(app, 15, false),
        KeyCode::Home => {
            app.list_state.select(Some(0));
            app.auto_scroll = false;
        }
        KeyCode::End => app.auto_scroll = true,
        KeyCode::Esc => {
            if app.viewer_focus.get() {
                if app.is_editing {
                    app.is_editing = false;
                    app.push_message("📝 [EDITOR]: Exited EDIT mode.".to_string());
                } else {
                    app.viewer_content = None;
                    app.rebuild_focus();
                    app.viewer_editor = None;
                    app.focus.focus(&app.input_buffer);
                }
            } else if app.agent_mode == "PLANNING"
                || app.agent_mode == "EXECUTING"
                || app.thinking_msg.is_some()
            {
                stop_flag.store(true, std::sync::atomic::Ordering::Relaxed);
                app.push_message("⚠️ [INTERRUPTED]: Stopping agent...".to_string());
            } else {
                app.input_buffer.clear();
            }
        }
        _ => {}
    }
}
