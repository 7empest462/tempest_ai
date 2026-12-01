use rat_focus::HasFocus;
use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, Borders, List, ListItem, Paragraph},
};
use unicode_width::UnicodeWidthStr;

use super::app::App;
use super::events::ExplorerEntry;
use super::input::build_main_constraints;
use super::markdown::centered_rect;
use super::render_panes::{
    render_chat_zone, render_reasoning_pane, render_status_pane, render_viewer_pane,
};

fn explorer_entry_icon(entry: &ExplorerEntry) -> &'static str {
    if entry.is_dir {
        return if entry.name == ".." { "🔙 " } else { "📁 " };
    }
    let extension = std::path::Path::new(&entry.name)
        .extension()
        .and_then(|s| s.to_str())
        .unwrap_or("");
    match extension.to_lowercase().as_str() {
        "rs" => "🦀 ",
        "py" => "🐍 ",
        "js" | "ts" | "jsx" | "tsx" => "📦 ",
        "md" => "📝 ",
        "json" | "toml" | "yaml" | "yml" => "⚙️  ",
        "c" | "cpp" | "cc" => "🔧 ",
        "h" | "hpp" => "🛡️  ",
        "sh" | "zsh" | "bash" => "🐚 ",
        "lock" => "🔒 ",
        _ => {
            if entry.name.to_uppercase().contains("LICENSE") {
                "⚖️  "
            } else if entry.name.to_lowercase().contains("makefile")
                || entry.name.to_lowercase().contains("dockerfile")
            {
                "🔨 "
            } else {
                "📄 "
            }
        }
    }
}

fn render_explorer_pane(f: &mut Frame, app: &mut App, explorer_area: Rect) {
    let explorer_border_color = if app.explorer_focus.get() {
        Color::Yellow
    } else {
        Color::DarkGray
    };
    let explorer_title = format!(
        " 📂 EXPLORER: {} {} ",
        app.current_explorer_dir
            .file_name()
            .unwrap_or_default()
            .to_string_lossy(),
        if app.explorer_query.is_empty() {
            String::new()
        } else {
            format!("(🔍 {})", app.explorer_query)
        }
    );

    let mut items = Vec::new();
    for entry in &app.explorer_files {
        let icon = explorer_entry_icon(entry);
        let name_style = if entry.is_dir {
            Style::default()
                .fg(Color::Cyan)
                .add_modifier(Modifier::BOLD)
        } else {
            Style::default().fg(Color::White)
        };
        let mut line_spans = vec![
            Span::styled(icon, name_style),
            Span::styled(entry.name.clone(), name_style),
        ];

        if !entry.is_dir {
            let size_str = if entry.size < 1024 {
                format!(" {}B", entry.size)
            } else if entry.size < 1024 * 1024 {
                format!(" {:.1}K", entry.size as f64 / 1024.0)
            } else {
                format!(" {:.1}M", entry.size as f64 / (1024.0 * 1024.0))
            };
            line_spans.push(Span::styled(
                size_str,
                Style::default()
                    .fg(Color::DarkGray)
                    .add_modifier(Modifier::DIM),
            ));
        }
        if let Some(mod_time) = entry.modified {
            line_spans.push(Span::styled(
                format!(" [{}]", mod_time.format("%H:%M")),
                Style::default()
                    .fg(Color::DarkGray)
                    .add_modifier(Modifier::ITALIC)
                    .add_modifier(Modifier::DIM),
            ));
        }
        items.push(ListItem::new(Line::from(line_spans)));
    }

    let explorer = List::new(items)
        .block(
            Block::default()
                .borders(Borders::ALL)
                .title(Span::styled(
                    explorer_title,
                    Style::default()
                        .fg(explorer_border_color)
                        .add_modifier(Modifier::BOLD),
                ))
                .border_style(Style::default().fg(explorer_border_color)),
        )
        .highlight_style(
            Style::default()
                .bg(Color::Rgb(40, 50, 100))
                .add_modifier(Modifier::BOLD),
        )
        .highlight_symbol(">> ");

    f.render_stateful_widget(explorer, explorer_area, &mut app.explorer_state);

    if app.explorer_focus.get() {
        let help_area = Rect {
            x: explorer_area.x + 1,
            y: explorer_area.y + explorer_area.height.saturating_sub(2),
            width: explorer_area.width.saturating_sub(2),
            height: 1,
        };
        let help_text = Paragraph::new(" [h]:Up [l]:In [f]:Fix [r]:Ref ").style(
            Style::default()
                .fg(Color::DarkGray)
                .add_modifier(Modifier::ITALIC),
        );
        f.render_widget(help_text, help_area);
    }
}

fn render_header(f: &mut Frame, area: Rect) {
    let logo = vec![
        Line::from(Span::styled(
            "  _______ ______ __  __ _____  ______  _____ _______ ",
            Style::default().fg(Color::Cyan),
        )),
        Line::from(Span::styled(
            " |__   __|  ____|  \\/  |  __ \\|  ____|/ ____|__   __|",
            Style::default().fg(Color::Cyan),
        )),
        Line::from(Span::styled(
            "    | |  | |__  | \\  / | |__) | |__  | (___    | |   ",
            Style::default().fg(Color::Cyan),
        )),
        Line::from(Span::styled(
            "    | |  |  __| | |\\/| |  ___/|  __|  \\___ \\   | |   ",
            Style::default().fg(Color::Cyan),
        )),
        Line::from(Span::styled(
            "    | |  | |____| |  | | |    | |____ ____) |  | |   ",
            Style::default().fg(Color::Cyan),
        )),
        Line::from(Span::styled(
            "    |_|  |______|_|  |_|_|    |______|_____/   |_|   ",
            Style::default().fg(Color::Cyan),
        )),
        Line::from(Span::styled(
            " 🌪️    AUTONOMOUS SYSTEMS ENGINEERING    🌪️ ",
            Style::default()
                .fg(Color::Blue)
                .add_modifier(Modifier::BOLD),
        )),
    ];
    let header_block = Paragraph::new(logo)
        .alignment(ratatui::layout::Alignment::Center)
        .block(Block::default().borders(Borders::NONE));
    f.render_widget(header_block, area);
}

fn render_footer(f: &mut Frame, app: &mut App, footer_area: Rect) {
    if let Some((tool, question)) = &app.pending_input {
        let input_title = format!(" ⚠️  APPROVAL REQUIRED for {} ", tool);
        let input_text = format!("{} >> {}", question, app.input_response_buffer);
        let input = Paragraph::new(input_text.clone())
            .style(
                Style::default()
                    .fg(Color::Yellow)
                    .add_modifier(Modifier::BOLD),
            )
            .block(Block::default().borders(Borders::ALL).title(input_title));
        f.render_widget(input, footer_area);
        if app.input_buffer.is_focused() || app.explorer_focus.get() {
            f.set_cursor_position((
                footer_area.x + (UnicodeWidthStr::width(input_text.as_str()) as u16) + 1,
                footer_area.y + 1,
            ));
        }
    } else if let Some((rationale, _)) = &app.pending_privilege_request {
        let input_text = format!("Rationale: {} | Accept root? (y/n)", rationale);
        let input = Paragraph::new(input_text.clone())
            .style(Style::default().fg(Color::Red).add_modifier(Modifier::BOLD))
            .block(
                Block::default()
                    .borders(Borders::ALL)
                    .title(" 🔒 PRIVILEGE ESCALATION "),
            );
        f.render_widget(input, footer_area);
        if app.input_buffer.is_focused() || app.explorer_focus.get() {
            f.set_cursor_position((
                footer_area.x + (UnicodeWidthStr::width(input_text.as_str()) as u16) + 1,
                footer_area.y + 1,
            ));
        }
    } else {
        use rat_text::HasScreenCursor;
        use rat_text::text_area::TextArea;
        let (title, border_color) = if app.is_recording {
            let status = app.recording_status.as_deref().unwrap_or("🎙️ Recording...");
            (
                format!(" 🎙️ VOICE RECORDING ACTIVE: {} ", status),
                Color::Red,
            )
        } else if app.input_buffer.is_focused() {
            (
                " 🦾 MISSION CONTROL (Ctrl/Option/Shift+Enter to Submit) ".to_string(),
                Color::Yellow,
            )
        } else {
            (" 🗨️ MISSION CONTROL ".to_string(), Color::DarkGray)
        };
        let widget = TextArea::new().block(
            Block::default()
                .borders(Borders::ALL)
                .title(Span::styled(
                    title,
                    Style::default()
                        .fg(border_color)
                        .add_modifier(Modifier::BOLD),
                ))
                .border_style(Style::default().fg(border_color)),
        );
        f.render_stateful_widget(widget, footer_area, &mut app.input_buffer);
        if let Some(cursor) = app.input_buffer.screen_cursor() {
            f.set_cursor_position((cursor.0, cursor.1));
        }
    }
}

fn render_popup_menu(
    f: &mut Frame,
    pct_x: u16,
    pct_y: u16,
    title: &str,
    border_color: Color,
    options: &[String],
    state: &mut rat_menu::popup_menu::PopupMenuState,
) {
    use rat_menu::popup_menu::{PopupConstraint, PopupMenu};
    let area = centered_rect(pct_x, pct_y, f.area());
    f.render_widget(ratatui::widgets::Clear, area);
    let mut menu = PopupMenu::new();
    for opt in options {
        menu = menu.item_string(opt.clone());
    }
    let block = Block::default()
        .title(title)
        .borders(Borders::ALL)
        .border_style(
            Style::default()
                .fg(border_color)
                .add_modifier(Modifier::BOLD),
        );
    menu = menu
        .block(block)
        .constraint(PopupConstraint::None)
        .style(Style::default().bg(Color::DarkGray))
        .focus_style(
            Style::default()
                .bg(Color::DarkGray)
                .add_modifier(Modifier::BOLD),
        );
    f.render_stateful_widget(menu, area, state);
}

pub(super) fn ui(f: &mut Frame, app: &mut App) {
    let input_lines = if app.input_buffer.is_focused() {
        app.input_buffer.text().lines().count().clamp(1, 8) as u16
    } else {
        1
    };
    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints(
            [
                Constraint::Length(8),
                Constraint::Min(3),
                Constraint::Length(input_lines + 2),
            ]
            .as_ref(),
        )
        .split(f.area());

    let main_chunks = Layout::default()
        .direction(Direction::Horizontal)
        .constraints(build_main_constraints(app))
        .split(chunks.get(1).copied().unwrap_or_default());

    let mut pane_idx = 0;
    if app.show_explorer {
        render_explorer_pane(
            f,
            app,
            main_chunks.get(pane_idx).copied().unwrap_or_default(),
        );
        pane_idx += 1;
    }

    render_header(f, chunks.first().copied().unwrap_or_default());

    let chat_area = main_chunks.get(pane_idx).copied().unwrap_or_default();
    pane_idx += 1;
    let top_chunks = Layout::default()
        .direction(Direction::Horizontal)
        .constraints([Constraint::Percentage(70), Constraint::Percentage(30)].as_ref())
        .split(chat_area);

    render_chat_zone(f, app, top_chunks.first().copied().unwrap_or_default());
    render_status_pane(f, app, top_chunks.get(1).copied().unwrap_or_default());

    if app.show_reasoning {
        render_reasoning_pane(
            f,
            app,
            main_chunks.get(pane_idx).copied().unwrap_or_default(),
        );
        pane_idx += 1;
    }
    if app.viewer_content.is_some() {
        render_viewer_pane(
            f,
            app,
            main_chunks.get(pane_idx).copied().unwrap_or_default(),
        );
    }

    render_footer(f, app, chunks.get(2).copied().unwrap_or_default());

    if app.show_command_palette {
        let opts = app.command_palette_options.clone();
        render_popup_menu(
            f,
            60,
            40,
            " ⚡ Command Palette ",
            Color::Yellow,
            &opts,
            &mut app.command_palette_state,
        );
    }
    if app.show_context_menu {
        let opts = app.context_menu_options.clone();
        render_popup_menu(
            f,
            30,
            25,
            " 📂 Explorer Menu ",
            Color::Cyan,
            &opts,
            &mut app.context_menu_state,
        );
    }
}
