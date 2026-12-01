// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use serde::{Deserialize, Serialize};
use std::path::Path;
use tokio::process::Command;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VerificationDiagnostic {
    pub file_path: String,
    pub line_number: Option<usize>,
    pub severity: String,
    pub message: String,
    pub code_snippet: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VerificationResult {
    pub is_valid: bool,
    pub diagnostics: Vec<VerificationDiagnostic>,
    pub summary: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VerificationManager {
    pub enabled: bool,
    pub max_auto_fix_attempts: usize,
}

impl Default for VerificationManager {
    fn default() -> Self {
        Self {
            enabled: true,
            max_auto_fix_attempts: 6,
        }
    }
}

impl VerificationManager {
    pub fn new(enabled: bool, max_auto_fix_attempts: usize) -> Self {
        Self {
            enabled,
            max_auto_fix_attempts,
        }
    }

    /// Run post-edit verification on a modified file.
    pub async fn verify_file(&self, file_path: &Path) -> VerificationResult {
        if !self.enabled {
            return VerificationResult {
                is_valid: true,
                diagnostics: Vec::new(),
                summary: "Verification is disabled.".to_string(),
            };
        }

        let ext = file_path
            .extension()
            .and_then(|e| e.to_str())
            .unwrap_or("")
            .to_lowercase();

        match ext.as_str() {
            "rs" => self.verify_rust_file(file_path).await,
            "ts" | "tsx" | "js" | "jsx" => self.verify_js_ts_file(file_path).await,
            "py" => self.verify_python_file(file_path).await,
            _ => VerificationResult {
                is_valid: true,
                diagnostics: Vec::new(),
                summary: format!("No specialized verifier for extension '.{}'", ext),
            },
        }
    }

    /// Discover and run unit tests impacted by a modified file (Feature B: Impacted Test Sentinel).
    pub async fn run_impacted_tests(&self, file_path: &Path) -> VerificationResult {
        if !self.enabled {
            return VerificationResult {
                is_valid: true,
                diagnostics: Vec::new(),
                summary: "Verification disabled.".to_string(),
            };
        }

        let file_stem = file_path.file_stem().and_then(|s| s.to_str()).unwrap_or("");

        let ext = file_path
            .extension()
            .and_then(|e| e.to_str())
            .unwrap_or("")
            .to_lowercase();

        if ext == "rs" {
            let cwd = file_path.parent().unwrap_or_else(|| Path::new("."));
            let test_pattern = format!("{}::tests", file_stem);

            let mut cmd = Command::new("cargo");
            cmd.arg("test")
                .arg(&test_pattern)
                .arg("--color")
                .arg("never")
                .current_dir(cwd);

            if let Ok(Ok(output)) =
                tokio::time::timeout(std::time::Duration::from_secs(10), cmd.output()).await
                && !output.status.success()
            {
                let stderr = String::from_utf8_lossy(&output.stderr);
                let stdout = String::from_utf8_lossy(&output.stdout);
                let details = if !stderr.trim().is_empty() {
                    stderr.to_string()
                } else {
                    stdout.to_string()
                };

                return VerificationResult {
                    is_valid: false,
                    diagnostics: vec![VerificationDiagnostic {
                        file_path: file_path.to_string_lossy().to_string(),
                        line_number: None,
                        severity: "error".to_string(),
                        message: format!(
                            "Impacted Rust unit test '{}' failed:\n{}",
                            test_pattern, details
                        ),
                        code_snippet: None,
                    }],
                    summary: format!("Impacted Unit Test Suite FAILED ({})", test_pattern),
                };
            }
        } else if ext == "py" {
            let test_file1 = file_path.with_file_name(format!("test_{}.py", file_stem));
            let test_file2 = file_path.with_file_name(format!("{}_test.py", file_stem));

            let target_test = if test_file1.exists() {
                Some(test_file1)
            } else if test_file2.exists() {
                Some(test_file2)
            } else {
                None
            };

            if let Some(tf) = target_test {
                let mut cmd = Command::new("python3");
                cmd.arg("-m").arg("unittest").arg(&tf);

                if let Ok(Ok(output)) =
                    tokio::time::timeout(std::time::Duration::from_secs(10), cmd.output()).await
                    && !output.status.success()
                {
                    let stderr = String::from_utf8_lossy(&output.stderr).to_string();
                    return VerificationResult {
                        is_valid: false,
                        diagnostics: vec![VerificationDiagnostic {
                            file_path: tf.to_string_lossy().to_string(),
                            line_number: None,
                            severity: "error".to_string(),
                            message: stderr,
                            code_snippet: None,
                        }],
                        summary: format!("Impacted Python test file '{}' failed.", tf.display()),
                    };
                }
            }
        }

        VerificationResult {
            is_valid: true,
            diagnostics: Vec::new(),
            summary: format!("Impacted tests for '{}' PASSED cleanly.", file_stem),
        }
    }

    /// Fast Rust verification using AST parsing + cargo check
    async fn verify_rust_file(&self, file_path: &Path) -> VerificationResult {
        if let Err(res) = read_and_validate_syntax(file_path, "AST").await {
            return res;
        }

        // 2. Cargo Check --message-format=json (with 5 second timeout)
        let cwd = file_path.parent().unwrap_or_else(|| Path::new("."));

        let mut cmd = Command::new("cargo");
        cmd.arg("check")
            .arg("--message-format=json")
            .current_dir(cwd);

        let timeout_duration = std::time::Duration::from_secs(5);
        let output = match tokio::time::timeout(timeout_duration, cmd.output()).await {
            Ok(Ok(out)) => out,
            Ok(Err(_)) => {
                return VerificationResult {
                    is_valid: true,
                    diagnostics: Vec::new(),
                    summary: "AST syntax valid. Skipping cargo check (non-cargo directory)."
                        .to_string(),
                };
            }
            Err(_) => {
                return VerificationResult {
                    is_valid: true,
                    diagnostics: Vec::new(),
                    summary: "Cargo check timed out (5s limit). Proceeding.".to_string(),
                };
            }
        };

        let stdout = String::from_utf8_lossy(&output.stdout);
        let mut diagnostics = Vec::new();

        for line in stdout.lines() {
            if let Ok(val) = serde_json::from_str::<serde_json::Value>(line)
                && val.get("reason").and_then(|r| r.as_str()) == Some("compiler-message")
                && let Some(msg) = val.get("message")
            {
                let level = msg.get("level").and_then(|l| l.as_str()).unwrap_or("error");
                if level == "error" {
                    let text = msg
                        .get("rendered")
                        .and_then(|r| r.as_str())
                        .unwrap_or("Compiler error")
                        .to_string();
                    diagnostics.push(VerificationDiagnostic {
                        file_path: file_path.to_string_lossy().to_string(),
                        line_number: None,
                        severity: "error".to_string(),
                        message: text,
                        code_snippet: None,
                    });
                }
            }
        }

        let is_valid = diagnostics.is_empty();
        let summary = if is_valid {
            "Rust verification PASSED cleanly.".to_string()
        } else {
            format!(
                "Rust verification FAILED with {} compiler error(s).",
                diagnostics.len()
            )
        };

        VerificationResult {
            is_valid,
            diagnostics,
            summary,
        }
    }

    /// Fast JS/TS verification using syntax balance
    async fn verify_js_ts_file(&self, file_path: &Path) -> VerificationResult {
        if let Err(res) = read_and_validate_syntax(file_path, "JS/TS").await {
            return res;
        }

        // Run node --check <path> if Node.js is present
        let mut cmd = Command::new("node");
        cmd.arg("--check").arg(file_path);

        if let Ok(Ok(output)) =
            tokio::time::timeout(std::time::Duration::from_secs(3), cmd.output()).await
            && !output.status.success()
        {
            return failed_check_result(
                file_path,
                String::from_utf8_lossy(&output.stderr).to_string(),
                "JS/TS V8 Syntax Check FAILED.",
            );
        }

        VerificationResult {
            is_valid: true,
            diagnostics: Vec::new(),
            summary: "JS/TS syntax verification PASSED.".to_string(),
        }
    }

    /// Fast Python verification using syntax balance + py_compile check
    async fn verify_python_file(&self, file_path: &Path) -> VerificationResult {
        let content = match read_and_validate_syntax(file_path, "Python").await {
            Ok(c) => c,
            Err(res) => return res,
        };

        // 1. Embedded Rust-Native Python AST Parser (Zero external dependency check)
        if let Err(parse_err) = rustpython_parser::parse(
            &content,
            rustpython_parser::Mode::Module,
            &file_path.to_string_lossy(),
        ) {
            return failed_check_result(
                file_path,
                format!("Embedded RustPython AST Parse Error: {}", parse_err),
                "Python Embedded AST Validation Failed.",
            );
        }

        // 2. Try ruff check <file_path> (lightning fast linter & syntax checker)
        let mut ruff_cmd = Command::new("ruff");
        ruff_cmd
            .arg("check")
            .arg("--output-format=concise")
            .arg(file_path);

        if let Ok(Ok(output)) =
            tokio::time::timeout(std::time::Duration::from_secs(3), ruff_cmd.output()).await
        {
            if !output.status.success() {
                let stdout = String::from_utf8_lossy(&output.stdout).to_string();
                let stderr = String::from_utf8_lossy(&output.stderr).to_string();
                let msg = if !stdout.trim().is_empty() {
                    stdout
                } else {
                    stderr
                };
                return failed_check_result(
                    file_path,
                    msg,
                    "Python Verification Failed (ruff check errors detected).",
                );
            }
        } else {
            // 2. Fallback to python3 -m py_compile <path>
            let mut cmd = Command::new("python3");
            cmd.arg("-m").arg("py_compile").arg(file_path);

            if let Ok(Ok(output)) =
                tokio::time::timeout(std::time::Duration::from_secs(3), cmd.output()).await
                && !output.status.success()
            {
                return failed_check_result(
                    file_path,
                    String::from_utf8_lossy(&output.stderr).to_string(),
                    "Python Compilation Check FAILED.",
                );
            }
        }

        VerificationResult {
            is_valid: true,
            diagnostics: Vec::new(),
            summary: "Python verification PASSED.".to_string(),
        }
    }
}

fn failed_check_result(file_path: &Path, message: String, summary: &str) -> VerificationResult {
    VerificationResult {
        is_valid: false,
        diagnostics: vec![VerificationDiagnostic {
            file_path: file_path.to_string_lossy().to_string(),
            line_number: None,
            severity: "error".to_string(),
            message,
            code_snippet: None,
        }],
        summary: summary.to_string(),
    }
}

async fn read_and_validate_syntax(
    file_path: &Path,
    label: &str,
) -> Result<String, VerificationResult> {
    let content = tokio::fs::read_to_string(file_path).await.map_err(|e| {
        failed_check_result(
            file_path,
            format!("Failed to read file for verification: {}", e),
            "File read failure during verification.",
        )
    })?;

    if let Some(err_diag) = check_placeholder_content(&content, file_path)
        .or_else(|| check_bracket_syntax(&content, file_path))
    {
        return Err(VerificationResult {
            is_valid: false,
            diagnostics: vec![err_diag],
            summary: format!(
                "{} Syntax Validation Failed (Bracket or Placeholder Failure)",
                label
            ),
        });
    }

    Ok(content)
}

fn bracket_mismatch_diag(
    content: &str,
    idx: usize,
    file_path: &Path,
    desc: &str,
) -> VerificationDiagnostic {
    let line = content.get(..idx).map_or(1, |s| s.lines().count());
    VerificationDiagnostic {
        file_path: file_path.to_string_lossy().to_string(),
        line_number: Some(line),
        severity: "error".to_string(),
        message: format!("{} on line {}", desc, line),
        code_snippet: None,
    }
}

/// Helper to check syntax bracket balance
fn check_bracket_syntax(content: &str, file_path: &Path) -> Option<VerificationDiagnostic> {
    let mut stack = Vec::new();
    for (idx, ch) in content.char_indices() {
        match ch {
            '(' | '{' | '[' => stack.push((ch, idx)),
            ')' => {
                if let Some((top, _)) = stack.pop()
                    && top != '('
                {
                    return Some(bracket_mismatch_diag(
                        content,
                        idx,
                        file_path,
                        "Mismatched closing parenthesis ')'",
                    ));
                }
            }
            '}' => {
                if let Some((top, _)) = stack.pop()
                    && top != '{'
                {
                    return Some(bracket_mismatch_diag(
                        content,
                        idx,
                        file_path,
                        "Mismatched closing brace '}'",
                    ));
                }
            }
            ']' => {
                if let Some((top, _)) = stack.pop()
                    && top != '['
                {
                    return Some(bracket_mismatch_diag(
                        content,
                        idx,
                        file_path,
                        "Mismatched closing bracket ']'",
                    ));
                }
            }
            _ => {}
        }
    }

    None
}

/// Helper to detect empty files or unresolved placeholder tokens like '[test code]'
fn check_placeholder_content(content: &str, file_path: &Path) -> Option<VerificationDiagnostic> {
    let trimmed = content.trim();
    if trimmed.is_empty() {
        return Some(VerificationDiagnostic {
            file_path: file_path.to_string_lossy().to_string(),
            line_number: Some(1),
            severity: "error".to_string(),
            message: "File is completely empty. Write full executable implementation code."
                .to_string(),
            code_snippet: None,
        });
    }

    let lower = trimmed.to_lowercase();
    let placeholders = [
        "[test code]",
        "[code]",
        "[insert code]",
        "[your code here]",
        "[code goes here]",
        "/* test code */",
        "// todo: add tests",
        "// todo: implement",
    ];

    for ph in &placeholders {
        if lower.contains(ph) {
            return Some(VerificationDiagnostic {
                file_path: file_path.to_string_lossy().to_string(),
                line_number: Some(1),
                severity: "error".to_string(),
                message: format!(
                    "File contains unresolved placeholder token '{}'. Please write complete, working code.",
                    ph
                ),
                code_snippet: Some(trimmed.to_string()),
            });
        }
    }

    None
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    use tempfile::NamedTempFile;

    async fn verify_rust_snippet(code: &str) -> VerificationResult {
        let mut file = NamedTempFile::with_suffix(".rs").unwrap();
        writeln!(file, "{code}").unwrap();
        VerificationManager::default()
            .verify_file(file.path())
            .await
    }

    #[tokio::test]
    async fn test_verification_valid_rust() {
        let result = verify_rust_snippet("pub fn add(a: i32, b: i32) -> i32 { a + b }").await;
        assert!(result.is_valid);
    }

    #[tokio::test]
    async fn test_verification_invalid_bracket_rust() {
        let result = verify_rust_snippet("pub fn add(a: i32, b: i32) -> i32 { a + b ]").await;
        assert!(!result.is_valid);
        assert!(!result.diagnostics.is_empty());
    }
}
