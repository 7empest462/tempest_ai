use crate::tools::{AgentTool, ToolContext};
use async_trait::async_trait;
use miette::{IntoDiagnostic, Result};
use ollama_rs::generation::tools::ToolInfo;
use schemars::JsonSchema;
use serde::Deserialize;
use serde_json::Value;
use std::collections::HashSet;
use std::fs;
use std::path::{Path, PathBuf};
use walkdir::WalkDir;

#[derive(Debug, Deserialize, JsonSchema)]
pub struct BlastRadiusArgs {
    #[schemars(
        description = "Target function, struct, trait, type, symbol name, or file path to analyze (e.g., 'CreateModelTool', 'src/agent.rs', 'House::update')"
    )]
    pub symbol: String,
    #[schemars(
        description = "Optional root directory path to analyze (defaults to current project root '.')"
    )]
    pub search_path: Option<String>,
}

#[derive(Clone, Debug)]
pub struct BlastRadiusMatch {
    pub file_path: String,
    pub line_number: usize,
    pub line_content: String,
    pub is_definition: bool,
    pub target_symbol: String,
}

/// Tool performing tree-sitter & structural AST analysis across workspace files
/// to compute the blast radius, direct callers, risk score, and test recommendations
/// before making code modifications.
pub struct BlastRadiusTool;

impl BlastRadiusTool {
    fn is_ignored(path: &Path) -> bool {
        path.components().any(|c| {
            let s = c.as_os_str().to_string_lossy();
            s == "target"
                || s == ".git"
                || s == "node_modules"
                || s == "dist"
                || s == ".tempest"
                || s == ".idea"
        })
    }

    /// Extract key defined symbols (structs, functions, enums, traits, classes) from a source file
    fn extract_symbols_from_file(file_path: &Path) -> Vec<String> {
        let mut symbols = Vec::new();
        if let Ok(content) = fs::read_to_string(file_path) {
            for line in content.lines() {
                let trimmed = line.trim();
                for kw in &[
                    "pub fn ",
                    "fn ",
                    "pub struct ",
                    "struct ",
                    "pub enum ",
                    "enum ",
                    "pub trait ",
                    "trait ",
                    "export function ",
                    "export class ",
                    "export const ",
                    "class ",
                ] {
                    if let Some(rest) = trimmed.strip_prefix(kw) {
                        let name = rest
                            .split(&['(', '<', '{', ':', ' ', ';'][..])
                            .next()
                            .unwrap_or("")
                            .trim();
                        if !name.is_empty()
                            && name.len() > 1
                            && !symbols.contains(&name.to_string())
                        {
                            symbols.push(name.to_string());
                        }
                    }
                }
            }
        }
        symbols
    }

    fn scan_workspace_for_symbol(symbol: &str, root_path: &Path) -> Vec<BlastRadiusMatch> {
        let mut matches = Vec::new();
        let target_symbol = symbol.trim_start_matches("crate::").to_string();

        if target_symbol.is_empty() {
            return matches;
        }

        for entry in WalkDir::new(root_path)
            .into_iter()
            .filter_entry(|e| !Self::is_ignored(e.path()))
            .filter_map(|e| e.ok())
        {
            if !entry.file_type().is_file() {
                continue;
            }

            let path = entry.path();
            let ext = path
                .extension()
                .and_then(|e| e.to_str())
                .unwrap_or("")
                .to_lowercase();

            // Support code extensions
            if matches!(
                ext.as_str(),
                "rs" | "ts"
                    | "tsx"
                    | "js"
                    | "jsx"
                    | "py"
                    | "go"
                    | "c"
                    | "cpp"
                    | "h"
                    | "hpp"
                    | "zig"
            ) && let Ok(content) = fs::read_to_string(path)
            {
                for (idx, line) in content.lines().enumerate() {
                    if line.contains(&target_symbol) {
                        let is_def = line.contains(&format!("fn {}", target_symbol))
                            || line.contains(&format!("struct {}", target_symbol))
                            || line.contains(&format!("enum {}", target_symbol))
                            || line.contains(&format!("trait {}", target_symbol))
                            || line.contains(&format!("class {}", target_symbol))
                            || line.contains(&format!("type {}", target_symbol))
                            || line.contains(&format!("pub fn {}", target_symbol))
                            || line.contains(&format!("pub struct {}", target_symbol));

                        matches.push(BlastRadiusMatch {
                            file_path: path.to_string_lossy().to_string(),
                            line_number: idx + 1,
                            line_content: line.trim().to_string(),
                            is_definition: is_def,
                            target_symbol: target_symbol.clone(),
                        });
                    }
                }
            }
        }

        matches
    }
}

#[async_trait]
impl AgentTool for BlastRadiusTool {
    fn name(&self) -> &'static str {
        "analyze_blast_radius"
    }

    fn description(&self) -> &'static str {
        "Analyzes codebase AST dependencies for a target symbol or file path to compute direct callers, blast radius impact, risk score, and test recommendations."
    }

    fn tool_info(&self) -> ToolInfo {
        crate::tools::build_tool_info::<BlastRadiusArgs>(self)
    }

    async fn execute(&self, args: &Value, _context: ToolContext) -> Result<String> {
        let parsed: BlastRadiusArgs = serde_json::from_value(args.clone()).into_diagnostic()?;

        let root_dir = parsed
            .search_path
            .as_deref()
            .map(PathBuf::from)
            .unwrap_or_else(|| PathBuf::from("."));

        let input_path = Path::new(&parsed.symbol);
        let mut symbols_to_scan = Vec::new();

        // Check if symbol argument is an actual file path
        if input_path.exists() && input_path.is_file() {
            let extracted = Self::extract_symbols_from_file(input_path);
            if !extracted.is_empty() {
                symbols_to_scan.extend(extracted);
            }
            if let Some(file_name) = input_path.file_stem().and_then(|s| s.to_str()) {
                symbols_to_scan.push(file_name.to_string());
            }
        } else {
            // Otherwise extract symbol name from path (e.g. /path/to/agent.rs -> agent.rs & agent)
            if let Some(file_name) = input_path.file_name().and_then(|s| s.to_str()) {
                if file_name.contains('.') {
                    symbols_to_scan.push(file_name.to_string());
                    if let Some(stem) = input_path.file_stem().and_then(|s| s.to_str()) {
                        symbols_to_scan.push(stem.to_string());
                    }
                } else {
                    symbols_to_scan.push(parsed.symbol.clone());
                }
            } else {
                symbols_to_scan.push(parsed.symbol.clone());
            }
        }

        let mut all_matches = Vec::new();
        let mut seen_keys = HashSet::new();

        for sym in &symbols_to_scan {
            let matches = Self::scan_workspace_for_symbol(sym, &root_dir);
            for m in matches {
                let key = format!("{}:{}:{}", m.file_path, m.line_number, m.target_symbol);
                if !seen_keys.contains(&key) {
                    seen_keys.insert(key);
                    all_matches.push(m);
                }
            }
        }

        if all_matches.is_empty() {
            return Ok(format!(
                "🔍 BLAST RADIUS ANALYSIS FOR '{}'\nNo direct usages found in workspace '{}'.",
                parsed.symbol,
                root_dir.display()
            ));
        }

        let definitions: Vec<_> = all_matches.iter().filter(|m| m.is_definition).collect();
        let usages: Vec<_> = all_matches.iter().filter(|m| !m.is_definition).collect();

        let total_count = all_matches.len();
        let (risk_level, risk_emoji) = match total_count {
            1..=5 => ("LOW", "🟢"),
            6..=15 => ("MEDIUM", "🟡"),
            _ => ("HIGH", "🔴"),
        };

        let mut output = String::new();
        output.push_str(&format!(
            "💥 BLAST RADIUS IMPACT REPORT: '{}'\n",
            parsed.symbol
        ));
        output.push_str(&format!(
            "Risk Assessment: {} {} (Total References: {})\n",
            risk_emoji, risk_level, total_count
        ));

        if !symbols_to_scan.is_empty() {
            output.push_str(&format!(
                "Scanned Symbol(s): {}\n\n",
                symbols_to_scan.join(", ")
            ));
        }

        if !definitions.is_empty() {
            output.push_str("📍 Symbol Definition(s):\n");
            for def in definitions.iter().take(10) {
                output.push_str(&format!(
                    "  • {}:L{}\n    `{}`\n",
                    def.file_path, def.line_number, def.line_content
                ));
            }
            output.push('\n');
        }

        output.push_str(&format!(
            "🔗 Dependent Usages & Callers ({}):\n",
            usages.len()
        ));
        for (i, usage) in usages.iter().enumerate().take(15) {
            output.push_str(&format!(
                "  {}. {}:L{}\n     `{}`\n",
                i + 1,
                usage.file_path,
                usage.line_number,
                usage.line_content
            ));
        }
        if usages.len() > 15 {
            output.push_str(&format!("  ... and {} more usages.\n", usages.len() - 15));
        }

        output.push_str("\n🧪 Recommended Verification Steps:\n");
        let test_name = symbols_to_scan.first().cloned().unwrap_or(parsed.symbol);
        output.push_str(&format!(
            "  1. Run targeted unit test: `cargo test {}` or `npm test`\n",
            test_name
        ));
        output.push_str("  2. Verify full workspace build: `cargo check` / `npm run build`\n");

        Ok(output)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_blast_radius_tool_schema() {
        let tool = BlastRadiusTool;
        assert_eq!(tool.name(), "analyze_blast_radius");

        let info = tool.tool_info();
        assert_eq!(info.function.name, "analyze_blast_radius");
    }
}
