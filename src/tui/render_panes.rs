use rat_focus::HasFocus;
use ratatui::{
    Frame,
    layout::{Constraint, Direction, Layout, Rect},
    style::{Color, Modifier, Style},
    text::{Line, Span},
    widgets::{Block, Borders, List, ListItem, Paragraph, Sparkline},
};
use ratatui_textarea::TextArea;
use unicode_width::UnicodeWidthStr;

use super::app::App;
use super::markdown::{
    highlight_text, make_line_static, split_markdown_and_code, wrap_ratatui_line,
};

fn detect_streaming_code_ext(text: &str) -> &'static str {
    if text.contains("```rust") || text.contains("```rs") {
        "rs"
    } else if text.contains("```python") || text.contains("```py") {
        "py"
    } else if text.contains("```json") {
        "json"
    } else if text.contains("```toml") {
        "toml"
    } else if text.contains("```bash") || text.contains("```sh") {
        "sh"
    } else {
        "rs"
    }
}

fn push_wrapped_chat_message(
    app: &App,
    text: &str,
    items: &mut Vec<ListItem<'static>>,
    chat_width: usize,
    is_user: bool,
    show_header: bool,
    is_streaming: bool,
) {
    if chat_width == 0 {
        return;
    }
    let (prefix, color) = if is_user {
        ("You: ", Color::Blue)
    } else {
        ("Tempest: ", Color::Cyan)
    };
    let has_prefix = text.starts_with(prefix);
    let content_to_wrap = text.strip_prefix(prefix).unwrap_or(text);

    if !is_user && !is_streaming {
        let mut first_line = true;
        for block in split_markdown_and_code(content_to_wrap) {
            let block_lines: Vec<Line<'static>> = if block.is_code {
                highlight_text(
                    &block.content,
                    &block.language,
                    &app.syntax_set,
                    &app.theme_set,
                    &app.current_theme,
                )
            } else {
                tui_markdown::from_str(&block.content)
                    .lines
                    .into_iter()
                    .map(make_line_static)
                    .collect()
            };
            for mut line in block_lines {
                if first_line && show_header && has_prefix {
                    line.spans.insert(
                        0,
                        Span::styled(
                            prefix,
                            Style::default().fg(color).add_modifier(Modifier::BOLD),
                        ),
                    );
                    first_line = false;
                }
                for wl in wrap_ratatui_line(line, chat_width) {
                    items.push(ListItem::new(wl));
                }
            }
        }
        return;
    }

    if !is_user && content_to_wrap.contains("```") {
        let highlighted = highlight_text(
            content_to_wrap,
            detect_streaming_code_ext(content_to_wrap),
            &app.syntax_set,
            &app.theme_set,
            &app.current_theme,
        );
        for line in highlighted {
            items.push(ListItem::new(line));
        }
        return;
    }

    let mut first_line = true;
    for line in content_to_wrap.split('\n') {
        let mut current = line;
        let mut first_chunk = true;
        if current.is_empty() && !first_line {
            items.push(ListItem::new(Line::from("")));
            continue;
        }
        while !current.is_empty() || (first_line && first_chunk) {
            let available_width = if first_line && first_chunk && show_header && has_prefix {
                chat_width.saturating_sub(UnicodeWidthStr::width(prefix))
            } else {
                chat_width
            };
            let mut width = 0;
            let mut split_idx = 0;
            for (i, c) in current.char_indices() {
                let c_width = UnicodeWidthStr::width(c.to_string().as_str());
                if width + c_width > available_width {
                    break;
                }
                width += c_width;
                split_idx = i + c.len_utf8();
            }
            if split_idx == 0
                && let Some(first_char) = current.chars().next()
            {
                split_idx = first_char.len_utf8();
            }
            let (chunk, rest) = current.split_at(split_idx);
            let line_content = if first_line && first_chunk && show_header && has_prefix {
                Line::from(vec![
                    Span::styled(
                        prefix,
                        Style::default().fg(color).add_modifier(Modifier::BOLD),
                    ),
                    Span::raw(chunk.to_string()),
                ])
            } else {
                Line::from(chunk.to_string())
            };
            items.push(ListItem::new(line_content));
            current = rest;
            first_chunk = false;
            if current.is_empty() {
                break;
            }
        }
        first_line = false;
    }
}

fn render_welcome_panel(f: &mut Frame, app: &App, area: Rect) {
    let block = Block::default()
        .borders(Borders::ALL)
        .title(if app.input_buffer.is_focused() {
            " 🦾 MISSION CONTROL [FOCUS] "
        } else {
            " 🦾 MISSION CONTROL "
        })
        .border_style(Style::default().fg(if app.input_buffer.is_focused() {
            Color::Yellow
        } else {
            Color::DarkGray
        }));

    let selected_file = app
        .explorer_state
        .selected()
        .and_then(|idx| app.explorer_files.get(idx))
        .map(|e| {
            app.current_explorer_dir
                .join(&e.name)
                .to_string_lossy()
                .into_owned()
        });

    let suggestions = match &selected_file {
        Some(file) => app.generate_file_suggestions(file),
        None => app.get_general_suggestions(),
    };

    let mut content = vec![
        Line::from(vec![
            Span::styled(
                "🌪️  TEMPEST AI ",
                Style::default()
                    .fg(Color::Cyan)
                    .add_modifier(Modifier::BOLD),
            ),
            Span::styled("v0.4.0", Style::default().fg(Color::DarkGray)),
        ]),
        Line::from(""),
        Line::from(vec![
            Span::raw("Status: "),
            Span::styled(
                "STANDBY",
                Style::default()
                    .fg(Color::Green)
                    .add_modifier(Modifier::BOLD),
            ),
        ]),
        Line::from(""),
        Line::from(vec![
            Span::styled(
                "SELECTED: ",
                Style::default()
                    .fg(Color::Yellow)
                    .add_modifier(Modifier::BOLD),
            ),
            Span::raw(selected_file.unwrap_or_else(|| "Project Root".to_string())),
        ]),
        Line::from(""),
        Line::from(Span::styled(
            "🎯 SUGGESTED ACTIONS (Press 1-5 in Explorer):",
            Style::default().add_modifier(Modifier::UNDERLINED),
        )),
        Line::from(""),
    ];

    for (i, suggestion) in suggestions.iter().enumerate() {
        content.push(Line::from(vec![
            Span::styled(
                format!(" [{}] ", i + 1),
                Style::default()
                    .fg(Color::Cyan)
                    .add_modifier(Modifier::BOLD),
            ),
            Span::raw(suggestion.clone()),
        ]));
    }
    content.push(Line::from(""));
    content.push(Line::from(Span::styled(
        "Type a command below to begin session...",
        Style::default()
            .fg(Color::DarkGray)
            .add_modifier(Modifier::ITALIC),
    )));

    let welcome = Paragraph::new(content)
        .block(block)
        .alignment(ratatui::layout::Alignment::Left)
        .wrap(ratatui::widgets::Wrap { trim: true });
    f.render_widget(welcome, area);
}

pub(super) fn render_chat_zone(f: &mut Frame, app: &mut App, area: Rect) {
    if app.messages.is_empty() {
        render_welcome_panel(f, app, area);
        return;
    }

    let mut list_items = Vec::new();
    let chat_width = area.width.saturating_sub(2) as usize;
    for msg in &app.messages {
        let is_user = msg.starts_with("You: ");
        push_wrapped_chat_message(app, msg, &mut list_items, chat_width, is_user, true, false);
    }
    if !app.current_stream.is_empty() {
        push_wrapped_chat_message(
            app,
            &format!("Tempest: {}", app.current_stream),
            &mut list_items,
            chat_width,
            false,
            true,
            true,
        );
    }

    let core_border_color = if app.input_buffer.is_focused() {
        Color::Yellow
    } else {
        Color::DarkGray
    };
    let core_title = if app.input_buffer.is_focused() {
        " 🦾 CORE SESSION [FOCUS] "
    } else {
        " 🦾 CORE SESSION "
    };

    let item_count = list_items.len();
    let list = List::new(list_items)
        .block(
            Block::default()
                .borders(Borders::ALL)
                .title(core_title)
                .border_style(Style::default().fg(core_border_color)),
        )
        .style(Style::default().fg(Color::White));

    if app.auto_scroll && item_count > 0 {
        app.list_state.select(Some(item_count.saturating_sub(1)));
    }
    f.render_stateful_widget(list, area, &mut app.list_state);
}

fn render_sparkline_metric(
    f: &mut Frame,
    title: &str,
    color: Color,
    history: &[u64],
    width: usize,
    max_val: u64,
    area: Rect,
) {
    let data = history
        .get(history.len().saturating_sub(width)..)
        .unwrap_or(history);
    let spark = Sparkline::default()
        .block(
            Block::default()
                .title(title)
                .style(Style::default().fg(color)),
        )
        .data(data)
        .max(max_val);
    f.render_widget(spark, area);
}

fn append_context_lines(app: &App, status_lines: &mut Vec<Line<'_>>) {
    if app.context_total == 0 {
        return;
    }
    status_lines.push(Line::from(""));
    status_lines.push(Line::from(Span::styled(
        "🧠 CONTEXT",
        Style::default()
            .fg(Color::Magenta)
            .add_modifier(Modifier::BOLD),
    )));
    let pct = (app.context_used as f64 / app.context_total as f64).min(1.0);
    let bar_width = 12;
    let filled = (pct * bar_width as f64) as usize;
    let bar_color = if pct > 0.9 {
        Color::Red
    } else if pct > 0.75 {
        Color::Yellow
    } else {
        Color::Green
    };
    status_lines.push(Line::from(vec![
        Span::styled("[", Style::default().fg(Color::Gray)),
        Span::styled("|".repeat(filled), Style::default().fg(bar_color)),
        Span::styled(
            ".".repeat(bar_width - filled),
            Style::default().fg(Color::DarkGray),
        ),
        Span::styled("]", Style::default().fg(Color::Gray)),
        Span::raw(format!(
            " {}k / {}k",
            app.context_used / 1024,
            app.context_total / 1024
        )),
    ]));
    if let Some(hit) = app.kv_cache_hit_pct {
        status_lines.push(Line::from(vec![
            Span::raw("⚡ KV Hit: "),
            Span::styled(
                format!("{:.1}%", hit),
                Style::default()
                    .fg(Color::Cyan)
                    .add_modifier(Modifier::BOLD),
            ),
        ]));
    }
}

pub(super) fn render_status_pane(f: &mut Frame, app: &App, area: Rect) {
    let status_title = format!(" ⚙️ STATUS [{}] ", app.agent_mode);
    let mut status_lines = Vec::new();

    if let Some(status) = &app.engine_status {
        status_lines.push(Line::from(vec![
            Span::styled(
                "🤖 ENGINE STATUS: ",
                Style::default()
                    .fg(Color::Yellow)
                    .add_modifier(Modifier::BOLD),
            ),
            Span::styled(status, Style::default().fg(Color::Green)),
        ]));
        status_lines.push(Line::from(""));
    }

    let spinner = if app.thinking_msg.is_some() {
        let frames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
        frames
            .get((app.animation_tick as usize) % frames.len())
            .copied()
            .unwrap_or(" ")
    } else {
        " "
    };

    for line_text in app.telemetry_text.split('\n') {
        if line_text.trim().is_empty() {
            continue;
        }
        let mut spans = Vec::new();
        if let Some((label, value)) = line_text.split_once(':') {
            spans.push(Span::styled(
                format!("{}:", label),
                Style::default()
                    .fg(Color::Cyan)
                    .add_modifier(Modifier::BOLD),
            ));
            spans.push(Span::styled(
                value.to_string(),
                Style::default().fg(Color::Green),
            ));
        } else {
            spans.push(Span::raw(line_text.to_string()));
        }
        status_lines.push(Line::from(spans));
    }

    if let Some(tool) = &app.active_tool {
        status_lines.push(Line::from(vec![
            Span::raw("🔧 Executing: "),
            Span::styled(
                tool,
                Style::default()
                    .fg(Color::Yellow)
                    .add_modifier(Modifier::BOLD),
            ),
        ]));
    }
    if let Some(thinking) = &app.thinking_msg {
        status_lines.push(Line::from(vec![
            Span::styled(format!("{} ", spinner), Style::default().fg(Color::Yellow)),
            Span::styled(
                thinking,
                Style::default()
                    .fg(Color::Magenta)
                    .add_modifier(Modifier::ITALIC),
            ),
        ]));
    }

    status_lines.push(Line::from(""));
    if !app.active_sentinels.is_empty() {
        let mut spans = vec![Span::styled(
            "🛡️ FLEET: ",
            Style::default()
                .fg(Color::Blue)
                .add_modifier(Modifier::BOLD),
        )];
        for s in &app.active_sentinels {
            spans.push(Span::styled(
                format!("{} ", s.chars().next().unwrap_or('S')),
                Style::default().fg(Color::Cyan),
            ));
        }
        status_lines.push(Line::from(spans));
    }
    for log in &app.sentinel_log {
        status_lines.push(Line::from(vec![
            Span::styled(" ⤷ ", Style::default().fg(Color::DarkGray)),
            Span::styled(
                log,
                Style::default()
                    .fg(Color::Red)
                    .add_modifier(Modifier::ITALIC),
            ),
        ]));
    }

    append_context_lines(app, &mut status_lines);

    let status_chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([Constraint::Min(1), Constraint::Length(14)])
        .split(area);
    let status_block = Paragraph::new(status_lines)
        .block(Block::default().borders(Borders::ALL).title(status_title))
        .style(Style::default().fg(Color::Gray))
        .wrap(ratatui::widgets::Wrap { trim: true });
    f.render_widget(
        status_block,
        status_chunks.first().copied().unwrap_or_default(),
    );

    let pulse_area = status_chunks.get(1).copied().unwrap_or_default();
    render_telemetry_pulse(f, app, pulse_area);
}

fn render_telemetry_pulse(f: &mut Frame, app: &App, pulse_area: Rect) {
    let pulse_block = Block::default()
        .title(Span::styled(
            " 📊 TELEMETRY PULSE ",
            Style::default()
                .fg(Color::Cyan)
                .add_modifier(Modifier::BOLD),
        ))
        .borders(Borders::ALL)
        .border_style(Style::default().fg(Color::DarkGray));
    let pulse_inner = pulse_block.inner(pulse_area);
    f.render_widget(pulse_block, pulse_area);

    let pulse_chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Ratio(1, 4),
            Constraint::Ratio(1, 4),
            Constraint::Ratio(1, 4),
            Constraint::Ratio(1, 4),
        ])
        .split(pulse_inner);
    let width = pulse_chunks
        .first()
        .copied()
        .unwrap_or_default()
        .width
        .saturating_sub(2) as usize;
    let metrics: [(&str, Color, &[u64], u64); 4] = [
        (" CPU ", Color::Green, &app.cpu_history, 10000),
        (" GPU ", Color::Blue, &app.gpu_history, 10000),
        (" RAM ", Color::Yellow, &app.ram_history, 100),
        (" TPS ", Color::Magenta, &app.tps_history, 100),
    ];
    for (idx, (title, color, data, max_val)) in metrics.into_iter().enumerate() {
        let chunk_area = pulse_chunks.get(idx).copied().unwrap_or_default();
        render_sparkline_metric(f, title, color, data, width, max_val, chunk_area);
    }
}

pub(super) fn render_reasoning_pane(f: &mut Frame, app: &App, reasoning_area: Rect) {
    let border_color = if app.reasoning_focus.get() {
        Color::Yellow
    } else {
        Color::Magenta
    };
    let title = if app.reasoning_focus.get() {
        " 🧠 REASONING [FOCUS] "
    } else {
        " 🧠 REASONING "
    };
    let highlighted = highlight_text(
        &app.reasoning_buffer,
        "md",
        &app.syntax_set,
        &app.theme_set,
        &app.current_theme,
    );
    let para = Paragraph::new(highlighted)
        .block(
            Block::default()
                .title(Span::styled(
                    title,
                    Style::default()
                        .fg(border_color)
                        .add_modifier(Modifier::BOLD),
                ))
                .borders(Borders::ALL)
                .border_style(Style::default().fg(border_color)),
        )
        .wrap(ratatui::widgets::Wrap { trim: false })
        .scroll((app.reasoning_scroll, 0));
    f.render_widget(para, reasoning_area);
}

pub(super) fn render_viewer_pane(f: &mut Frame, app: &mut App, viewer_area: Rect) {
    let Some((path, content)) = app.viewer_content.clone() else {
        return;
    };
    let viewer_border_color = if app.viewer_focus.get() {
        Color::Yellow
    } else {
        Color::Green
    };
    let extension = std::path::Path::new(&path)
        .extension()
        .and_then(|s| s.to_str())
        .unwrap_or("rs");

    if app.is_editing {
        let textarea = app
            .viewer_editor
            .get_or_insert_with(|| TextArea::from(content.lines().map(String::from)));
        let cursor = textarea.cursor();
        textarea.set_cursor_style(
            Style::default()
                .bg(Color::Cyan)
                .fg(Color::Black)
                .add_modifier(Modifier::REVERSED),
        );
        textarea.set_cursor_line_style(Style::default().add_modifier(Modifier::UNDERLINED));

        let block = Block::default()
            .title(Span::styled(
                format!(
                    " 📝 EDITING: {} [L:{}, C:{}] ",
                    path,
                    cursor.0 + 1,
                    cursor.1 + 1
                ),
                Style::default()
                    .fg(Color::Yellow)
                    .add_modifier(Modifier::BOLD),
            ))
            .borders(Borders::ALL)
            .border_style(Style::default().fg(Color::Yellow));

        let text_content = textarea.lines().join("\n");
        let highlighted = highlight_text(
            &text_content,
            extension,
            &app.syntax_set,
            &app.theme_set,
            &app.current_theme,
        );
        let scroll_y = if cursor.0 >= viewer_area.height as usize / 2 {
            (cursor.0 - viewer_area.height as usize / 2) as u16
        } else {
            0
        };
        let para = Paragraph::new(highlighted)
            .block(block)
            .wrap(ratatui::widgets::Wrap { trim: false })
            .scroll((scroll_y, 0));
        f.render_widget(para, viewer_area);

        if app.viewer_focus.get() {
            let display_cursor_y = cursor.0.saturating_sub(scroll_y as usize);
            if display_cursor_y < viewer_area.height as usize {
                f.set_cursor_position((
                    viewer_area.x + 1 + cursor.1 as u16,
                    viewer_area.y + 1 + display_cursor_y as u16,
                ));
            }
        }
    } else {
        let title = format!(
            " 📄 VIEWER: {} {} ",
            path,
            if app.viewer_focus.get() {
                "[FOCUS] - Press 'i' to Edit"
            } else {
                ""
            }
        );
        let highlighted = highlight_text(
            &content,
            extension,
            &app.syntax_set,
            &app.theme_set,
            &app.current_theme,
        );
        let para = Paragraph::new(highlighted)
            .block(
                Block::default()
                    .title(Span::styled(
                        title,
                        Style::default()
                            .fg(viewer_border_color)
                            .add_modifier(Modifier::BOLD),
                    ))
                    .borders(Borders::ALL)
                    .border_style(Style::default().fg(viewer_border_color)),
            )
            .wrap(ratatui::widgets::Wrap { trim: false })
            .scroll((app.viewer_scroll, 0));
        f.render_widget(para, viewer_area);
    }
}
