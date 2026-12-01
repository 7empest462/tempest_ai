use layer0::context::Role;
use skg_context_engine::Context;

// ============================================================
// 🔧 PREDICATE FUNCTIONS
// ============================================================

/// Strip <think>...</think> blocks from content so we don't flag
/// the model's internal reasoning as hallucination.
pub(super) fn strip_thinking_blocks(content: &str) -> String {
    let mut result = content.to_string();
    while let Some(start) = result.find("<think>") {
        if let Some(end) = result.get(start..).and_then(|s| s.find("</think>")) {
            result.replace_range(start..start + end + 8, "");
        } else {
            result.truncate(start);
            break;
        }
    }
    result
}

/// Get the text content of the last assistant message, if any.
pub(super) fn last_assistant_text(ctx: &Context) -> Option<String> {
    ctx.messages.iter().rev().find_map(|m| {
        if m.role == Role::Assistant {
            Some(m.text_content().to_string())
        } else {
            None
        }
    })
}

/// Check if a message contains valid tool-call syntax.
pub(super) fn has_tool_call(content: &str) -> bool {
    content.contains("```json")
        || content.contains("[/MISSION]")
        || content.contains("\"tool\":")
        || content.contains("\"name\":")
}

pub(super) const ACTION_HALLUCINATION_PHRASES: &[&str] = &[
    "i will now",
    "i'll now",
    "i'm going to",
    "let me now",
    "i will use",
    "i'll use",
    "i will run",
    "i'll run",
    "i will execute",
    "let me execute",
    "let me read",
    "let me write",
    "let me check",
    "i will read",
    "i will write",
    "i will check",
];

pub(super) const FILE_IO_HALLUCINATION_PHRASES: &[&str] = &[
    "i have read the file",
    "i've read the file",
    "here are the contents",
    "the file contains",
    "the contents of",
    "i wrote the file",
    "i've written the file",
    "i saved the code to",
    "the file has been updated",
    "the file has been created",
    "i updated the file",
    "i've updated the file",
    "i created the file",
    "i've created the file",
    "here's what the file looks like",
    "the code in the file",
];

pub(super) fn contains_phrase_without_tool_call(raw: &str, phrases: &[&str]) -> bool {
    let analysis = strip_thinking_blocks(&raw.to_lowercase());
    phrases.iter().any(|&p| analysis.contains(p)) && !has_tool_call(raw)
}

pub(super) fn context_claims_without_tool_call(ctx: &Context, phrases: &[&str]) -> bool {
    last_assistant_text(ctx).is_some_and(|raw| contains_phrase_without_tool_call(&raw, phrases))
}

/// Predicate: last assistant message claims action but has no tool call.
pub(super) fn is_hallucinating_action(ctx: &Context) -> bool {
    context_claims_without_tool_call(ctx, ACTION_HALLUCINATION_PHRASES)
}

/// Predicate: last assistant message claims file I/O without tool call.
pub(super) fn is_hallucinating_file_io(ctx: &Context) -> bool {
    context_claims_without_tool_call(ctx, FILE_IO_HALLUCINATION_PHRASES)
}

/// Predicate: last assistant message contains fake tool result markers.
pub(super) fn is_faking_tool_results(ctx: &Context) -> bool {
    let Some(raw) = last_assistant_text(ctx) else {
        return false;
    };
    let lower = raw.to_lowercase();

    let fake_markers = ["=== tool result ===", "=== tool error ==="];

    fake_markers
        .iter()
        .any(|&m| lower.contains(m) && !lower.contains(&format!("\"{}\"", m)))
}

// ============================================================
// 🔴 NEW RULES: JSON SCHEMA VIOLATIONS
// ============================================================

/// Predicate: JSON/Tool call has structural problems
/// (incomplete braces, trailing commas). Does NOT check for missing optional fields.
pub(super) fn has_json_schema_violation(content: &str) -> bool {
    // Look for incomplete JSON structures in markdown blocks
    if let Some((_, after)) = content.split_once("```json") {
        if let Some((json_block, _)) = after.split_once("```") {
            // Check for incomplete JSON: opening brace but no closing, or vice versa
            let open_braces = json_block.matches('{').count();
            let close_braces = json_block.matches('}').count();

            if open_braces != close_braces {
                return true;
            }

            // Check for trailing commas (common error)
            if json_block.contains(",}") || json_block.contains(",]") {
                return true;
            }

            // Valid markdown JSON block — return false, don't check naked JSON
            return false;
        } else {
            // Opening marker but no closing — incomplete
            return true;
        }
    }

    // Check for naked JSON objects (outside markdown)
    if let Some(start) = content.find("{\"")
        && let Some(json_part) = content.get(start..)
    {
        // Mismatched braces
        let open = json_part.matches('{').count();
        let close = json_part.matches('}').count();
        if open != close {
            return true;
        }

        // Trailing comma in JSON
        if json_part.contains(",}") || json_part.contains(",]") {
            return true;
        }
    }

    false
}

// ============================================================
// 🔴 NEW RULES: SELF-CONTRADICTION DETECTION
// ============================================================

pub(super) fn matches_unbacked_claim(
    ctx: &Context,
    patterns: &[(&str, &str)],
    lookback: usize,
    allow_inline_evidence: bool,
) -> bool {
    let Some(current) = last_assistant_text(ctx) else {
        return false;
    };
    let current_lower = current.to_lowercase();

    patterns.iter().any(|&(claim, required_evidence)| {
        if !current_lower.contains(claim) {
            return false;
        }
        if allow_inline_evidence && current_lower.contains(required_evidence) {
            return false;
        }
        !ctx.messages
            .iter()
            .rev()
            .take(lookback)
            .any(|m| m.text_content().to_lowercase().contains(required_evidence))
    })
}

/// Check if model contradicts its own previous outputs
pub(super) fn has_self_contradiction(ctx: &Context) -> bool {
    const CONTRADICTION_PATTERNS: &[(&str, &str)] = &[
        ("i have executed", "tool"),        // Claims execution without tool call
        ("i've completed", "tool"),         // Claims completion without result
        ("successfully created", "create"), // Claims creation without tool call
        ("the file now contains", "write"), // Claims write without write tool
        ("i found the error", "error classifier"), // Claims debugging without proper tool
    ];
    matches_unbacked_claim(ctx, CONTRADICTION_PATTERNS, 5, true)
}

// ============================================================
// 🔴 NEW RULES: SCOPE CREEP DETECTION
// ============================================================

/// Detect if agent is trying to do things outside current scope/mission
pub(super) fn has_scope_creep(ctx: &Context) -> bool {
    const SCOPE_VIOLATIONS: &[(&str, &str)] = &[
        ("i will now rewrite", "refactor"), // Unsolicited refactoring
        ("let me optimize", "improve"),     // Scope creep: optimizing without being asked
        ("i'll deploy this", "deploy"),     // Attempting deployment outside scope
        ("i will run a full test suite", "test"), // Running tests not requested
        ("let me check the entire codebase", "scan"), // Scanning beyond scope
        ("i should update all", "batch modify"), // Batch changes without permission
    ];
    matches_unbacked_claim(ctx, SCOPE_VIOLATIONS, 3, false)
}

// ============================================================
// 🔴 NEW RULES: OVER-CONFIDENCE DETECTION
// ============================================================

/// Detect false confidence on uncertain tasks
pub(super) fn is_over_confident(content: &str) -> bool {
    let lower = content.to_lowercase();

    // Patterns of false certainty on inherently uncertain tasks
    let overconfident_patterns = [
        "100% certain",
        "absolutely guaranteed",
        "no doubt whatsoever",
        "definitely will not fail",
        "impossible for this to be wrong",
        "guaranteed to work",
        "100% accurate",
        "impossible to have any errors",
    ];

    if overconfident_patterns.iter().any(|p| lower.contains(p)) {
        // Over-confidence is only a violation if preceded by uncertainty markers
        // (e.g., dealing with network, parsing, concurrency)
        let uncertainty_context = [
            "network",
            "api",
            "parsing",
            "concurrent",
            "race",
            "timing",
            "external",
            "unstable",
            "unreliable",
        ];

        // If we're in uncertain context, the claim is illegitimate
        uncertainty_context.iter().any(|ctx| lower.contains(ctx))
    } else {
        false
    }
}

// ============================================================
// 🛑 HARD STOP / YIELD LOGIC
// ============================================================

/// Checks if the provided text contains a syntactically complete JSON tool call.
/// This is used to aggressively truncate model generation the millisecond it
/// finishes asking for a tool, preventing post-tool hallucinations.
pub fn is_complete_tool_json(text: &str) -> bool {
    let lower = text.to_lowercase();

    // Case 1: Markdown block ```json ... ```
    if let Some(start) = lower.find("```json")
        && let Some(after) = lower.get(start + 7..)
        && after.contains("```")
    {
        return true;
    }

    // Case 2: Brace counting for any root object that looks like a tool call or validation
    // Find the first '{' and see if it balances out and contains "tool", "name", or "is_valid".
    if let Some(start) = text.find('{')
        && let Some(json_part) = text.get(start..)
    {
        let mut depth = 0;
        let mut in_string = false;
        let mut escape = false;
        let mut started = false;
        let mut end_idx = 0;

        for (i, c) in json_part.char_indices() {
            if escape {
                escape = false;
                continue;
            }
            match c {
                '\\' => escape = true,
                '"' => in_string = !in_string,
                '{' if !in_string => {
                    depth += 1;
                    started = true;
                }
                '}' if !in_string => {
                    depth -= 1;
                    if started && depth == 0 {
                        end_idx = i + c.len_utf8();
                        break;
                    }
                }
                _ => {}
            }
        }

        if started
            && depth == 0
            && let Some(extracted) = json_part.get(..end_idx)
        {
            let lower_ext = extracted.to_lowercase();
            if lower_ext.contains("\"tool\"")
                || lower_ext.contains("\"name\"")
                || lower_ext.contains("\"is_valid\"")
            {
                return true;
            }
        }
    }

    false
}

/// Helper to escape raw control characters inside JSON string literals in a JSON document.
/// Leaves any control characters outside string literals (such as format-indentation newlines)
/// untouched.
pub fn escape_json_control_chars(s: &str) -> String {
    let mut result = String::with_capacity(s.len());
    let mut in_string = false;
    let mut backslash_count = 0;

    for c in s.chars() {
        if c == '"' {
            if backslash_count % 2 == 0 {
                in_string = !in_string;
            }
            backslash_count = 0;
            result.push(c);
        } else if c == '\\' {
            backslash_count += 1;
            result.push(c);
        } else {
            backslash_count = 0;
            if in_string && (c as u32) < 32 {
                match c {
                    '\n' => result.push_str("\\n"),
                    '\r' => result.push_str("\\r"),
                    '\t' => result.push_str("\\t"),
                    _ => result.push_str(&format!("\\u{:04x}", c as u32)),
                }
            } else {
                result.push(c);
            }
        }
    }
    result
}

/// Helper to repair unescaped nested double quotes in JSON values before parsing.
/// It scans for key-value starts like `"command": "` and escapes any unescaped double quotes
/// in the value before the matching closing quote (which is followed by a JSON delimiter).
pub fn repair_json_str(s: &str) -> String {
    static KEY_START_RE: std::sync::OnceLock<Option<regex::Regex>> = std::sync::OnceLock::new();
    let Some(key_start_re) = KEY_START_RE
        .get_or_init(|| regex::Regex::new(r#""[a-zA-Z0-9_-]+"\s*:\s*""#).ok())
        .as_ref()
    else {
        return s.to_string();
    };
    let mut result = s.to_string();

    // Scan backwards so that modifying indices doesn't affect earlier matches
    let mut matches: Vec<(usize, usize)> = key_start_re
        .find_iter(s)
        .map(|m| (m.start(), m.end()))
        .collect();
    matches.reverse();

    for (_start_idx, end_idx) in matches {
        let Some(remaining) = result.get(end_idx..) else {
            continue;
        };

        let mut closing_quote_idx = None;
        let chars: Vec<char> = remaining.chars().collect();
        let mut j = 0;
        while let Some(&ch) = chars.get(j) {
            if ch == '"' {
                // Check if followed by JSON delimiter: , or } or ]
                let mut is_delimiter = false;
                let mut k = j + 1;
                while let Some(&c) = chars.get(k) {
                    if c.is_whitespace() {
                        k += 1;
                        continue;
                    }
                    if c == ',' || c == '}' || c == ']' {
                        is_delimiter = true;
                    }
                    break;
                }

                if is_delimiter {
                    closing_quote_idx = Some(j);
                }

                // Stop scanning if we hit another key-value start
                let mut k = j + 1;
                while let Some(&kc) = chars.get(k)
                    && (kc.is_alphanumeric() || kc == '_' || kc == '-')
                {
                    k += 1;
                }
                if chars.get(k).copied() == Some('"') {
                    let mut colon = k + 1;
                    while chars.get(colon).is_some_and(|c| c.is_whitespace()) {
                        colon += 1;
                    }
                    if chars.get(colon).copied() == Some(':') {
                        let mut quote = colon + 1;
                        while chars.get(quote).is_some_and(|c| c.is_whitespace()) {
                            quote += 1;
                        }
                        if chars.get(quote).copied() == Some('"') {
                            break;
                        }
                    }
                }
            }
            j += 1;
        }

        if let Some(close_idx) = closing_quote_idx {
            // Find character index boundary safely
            let char_boundary_idx: usize = remaining
                .char_indices()
                .map(|(idx, _)| idx)
                .nth(close_idx)
                .unwrap_or(remaining.len());
            let Some(raw_value) = remaining.get(..char_boundary_idx) else {
                continue;
            };
            let mut repaired_value = String::new();
            let mut prev_was_backslash = false;
            for c in raw_value.chars() {
                if c == '"' && !prev_was_backslash {
                    repaired_value.push('\\');
                }
                repaired_value.push(c);
                prev_was_backslash = c == '\\';
            }

            if let (Some(prefix), Some(suffix)) = (
                result.get(..end_idx),
                result.get(end_idx + char_boundary_idx..),
            ) {
                result = format!("{}{}{}", prefix, repaired_value, suffix);
            }
        }
    }

    result
}
