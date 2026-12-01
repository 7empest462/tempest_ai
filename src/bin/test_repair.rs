use regex::Regex;
use std::io::Write;

fn repair_json_str(s: &str) -> String {
    // 1. Find all key-value pairs where the value starts with a quote.
    // We can use a regex to find: "key"\s*:\s*"
    // But since regex in Rust doesn't support arbitrary lookahead or overlap easily,
    // let's scan the characters manually or use a regex to find matches of key-value starts.
    let Ok(key_start_re) = Regex::new(r#""[a-zA-Z0-9_-]+"\s*:\s*""#) else {
        return s.to_string();
    };
    let mut result = s.to_string();

    // We iterate backwards so that modifying the string (which changes indices) doesn't invalidate upcoming matches.
    let mut matches: Vec<(usize, usize)> = key_start_re
        .find_iter(s)
        .map(|m| (m.start(), m.end()))
        .collect();
    matches.reverse();

    for (_start_idx, end_idx) in matches {
        // end_idx is the index right after the opening quote of the value.
        // We scan forward from end_idx to find the closing quote of the value.
        // We must stop if we see another key-value start like `"another_key"\s*:\s*"`
        let Some(remaining) = result.get(end_idx..) else {
            continue;
        };

        // Find candidates for closing quote
        let mut closing_quote_idx = None;
        let chars: Vec<char> = remaining.chars().collect();
        let mut j = 0;
        while let Some(&ch) = chars.get(j) {
            if ch == '"' {
                // Check if this quote is followed by a JSON delimiter: , or } or ] (possibly with whitespace)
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

                // Check if we hit another key-value start.
                // E.g., if we see `"key": "`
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
                            // Hit another key-value start! Stop scanning.
                            break;
                        }
                    }
                }
            }
            j += 1;
        }

        if let Some(close_idx) = closing_quote_idx {
            // The value content is in remaining[0..close_idx]
            // We need to escape any unescaped double quotes in this content.
            let char_boundary_idx = remaining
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

            // Reconstruct the result string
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

fn main() {
    let s = r#"{"tool":"run_command","arguments":{"command":"grep -rn "Initiate Meltdown" /Volumes/Corsair_Lab/Home/Projects/pbh-containment-sim/src/"}}"#;
    let repaired = repair_json_str(s);
    let mut out = std::io::stdout();
    let _ = writeln!(out, "Original: {}", s);
    let _ = writeln!(out, "Repaired: {}", repaired);
    match serde_json::from_str::<serde_json::Value>(&repaired) {
        Ok(v) => {
            let _ = writeln!(out, "Success: {:?}", v);
        }
        Err(e) => {
            let _ = writeln!(out, "Failed: {}", e);
        }
    }

    let s2 =
        r#"{"tool":"run_command","arguments":{"command":"grep -rn \"Already Escaped\" /src/"}}"#;
    let repaired2 = repair_json_str(s2);
    let _ = writeln!(out, "Original 2: {}", s2);
    let _ = writeln!(out, "Repaired 2: {}", repaired2);
    match serde_json::from_str::<serde_json::Value>(&repaired2) {
        Ok(v) => {
            let _ = writeln!(out, "Success 2: {:?}", v);
        }
        Err(e) => {
            let _ = writeln!(out, "Failed 2: {}", e);
        }
    }
}
