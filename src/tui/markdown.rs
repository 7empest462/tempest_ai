use ratatui::{
    layout::{Constraint, Direction, Layout},
    style::{Color, Style},
    text::{Line, Span},
};
use syntect::easy::HighlightLines;
use syntect::highlighting::ThemeSet;
use syntect::parsing::SyntaxSet;
use syntect::util::LinesWithEndings;
use unicode_width::UnicodeWidthStr;

pub(super) struct ChatBlock {
    pub(super) is_code: bool,
    pub(super) language: String,
    pub(super) content: String,
}

pub(super) fn split_markdown_and_code(text: &str) -> Vec<ChatBlock> {
    let mut blocks = Vec::new();
    let mut current_block = String::new();
    let mut in_code = false;
    let mut current_lang = String::new();

    for line in text.lines() {
        let trimmed = line.trim_start();
        if let Some(stripped) = trimmed.strip_prefix("```") {
            if in_code {
                blocks.push(ChatBlock {
                    is_code: true,
                    language: current_lang.clone(),
                    content: current_block,
                });
                current_block = String::new();
                in_code = false;
                current_lang.clear();
            } else {
                if !current_block.is_empty() {
                    blocks.push(ChatBlock {
                        is_code: false,
                        language: String::new(),
                        content: current_block,
                    });
                    current_block = String::new();
                }

                let lang_id = stripped.trim();
                current_lang = match lang_id {
                    "rust" | "rs" => "rs".to_string(),
                    "python" | "py" => "py".to_string(),
                    "json" => "json".to_string(),
                    "toml" => "toml".to_string(),
                    "bash" | "sh" => "sh".to_string(),
                    other => {
                        if other.is_empty() {
                            "rs".to_string()
                        } else {
                            other.to_string()
                        }
                    }
                };
                in_code = true;
            }
        } else {
            if !current_block.is_empty() {
                current_block.push('\n');
            }
            current_block.push_str(line);
        }
    }

    if !current_block.is_empty() {
        blocks.push(ChatBlock {
            is_code: in_code,
            language: current_lang,
            content: current_block,
        });
    }

    blocks
}

pub(super) fn make_span_static(span: Span<'_>) -> Span<'static> {
    Span {
        content: std::borrow::Cow::Owned(span.content.into_owned()),
        style: span.style,
    }
}

pub(super) fn make_line_static(line: Line<'_>) -> Line<'static> {
    Line {
        spans: line.spans.into_iter().map(make_span_static).collect(),
        alignment: line.alignment,
        style: line.style,
    }
}

pub(super) fn highlight_text(
    text: &str,
    extension: &str,
    syntax_set: &SyntaxSet,
    theme_set: &ThemeSet,
    theme_name: &str,
) -> Vec<Line<'static>> {
    let Some(syntax) = syntax_set
        .find_syntax_by_extension(extension)
        .or_else(|| syntax_set.find_syntax_by_extension("txt"))
    else {
        return LinesWithEndings::from(text)
            .map(|line| Line::from(line.to_string()))
            .collect();
    };

    let Some(theme) = theme_set
        .themes
        .get(theme_name)
        .or_else(|| theme_set.themes.get("base16-ocean.dark"))
        .or_else(|| theme_set.themes.values().next())
    else {
        return LinesWithEndings::from(text)
            .map(|line| Line::from(line.to_string()))
            .collect();
    };

    let mut h = HighlightLines::new(syntax, theme);
    let mut lines = Vec::new();

    for line in LinesWithEndings::from(text) {
        let Ok(ranges) = h.highlight_line(line, syntax_set) else {
            lines.push(Line::from(line.to_string()));
            continue;
        };
        let mut spans = Vec::new();
        for (style, content) in ranges {
            let color = Color::Rgb(style.foreground.r, style.foreground.g, style.foreground.b);
            spans.push(Span::styled(
                content.to_string(),
                Style::default().fg(color),
            ));
        }
        lines.push(Line::from(spans));
    }
    lines
}

pub(super) fn wrap_ratatui_line(line: Line<'static>, max_width: usize) -> Vec<Line<'static>> {
    if max_width == 0 {
        return vec![line];
    }

    let mut wrapped_lines = Vec::new();
    let mut current_spans = Vec::new();
    let mut current_width = 0;

    for span in line.spans {
        let content = span.content.as_ref();
        let style = span.style;
        let mut word_start = 0;

        for (i, c) in content.char_indices() {
            let c_width = UnicodeWidthStr::width(c.to_string().as_str());

            if current_width + c_width > max_width {
                if i > word_start
                    && let Some(slice) = content.get(word_start..i)
                {
                    current_spans.push(Span::styled(slice.to_string(), style));
                }
                wrapped_lines.push(Line::from(current_spans));
                current_spans = Vec::new();
                current_width = 0;
                word_start = i;
            }
            current_width += c_width;
        }

        if word_start < content.len()
            && let Some(slice) = content.get(word_start..)
        {
            current_spans.push(Span::styled(slice.to_string(), style));
        }
    }

    if !current_spans.is_empty() {
        wrapped_lines.push(Line::from(current_spans));
    } else if wrapped_lines.is_empty() {
        wrapped_lines.push(Line::default());
    }

    wrapped_lines
}

pub(super) fn centered_rect(
    percent_x: u16,
    percent_y: u16,
    r: ratatui::layout::Rect,
) -> ratatui::layout::Rect {
    let popup_layout = Layout::default()
        .direction(Direction::Vertical)
        .constraints(
            [
                Constraint::Percentage((100 - percent_y) / 2),
                Constraint::Percentage(percent_y),
                Constraint::Percentage((100 - percent_y) / 2),
            ]
            .as_ref(),
        )
        .split(r);

    Layout::default()
        .direction(Direction::Horizontal)
        .constraints(
            [
                Constraint::Percentage((100 - percent_x) / 2),
                Constraint::Percentage(percent_x),
                Constraint::Percentage((100 - percent_x) / 2),
            ]
            .as_ref(),
        )
        .split(popup_layout.get(1).copied().unwrap_or(r))
        .get(1)
        .copied()
        .unwrap_or(r)
}
