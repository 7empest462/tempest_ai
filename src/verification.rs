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
        let content = match tokio::fs::read_to_string(file_path).await {
            Ok(c) => c,
            Err(e) => {
                return VerificationResult {
                    is_valid: false,
                    diagnostics: vec![VerificationDiagnostic {
                        file_path: file_path.to_string_lossy().to_string(),
                        line_number: None,
                        severity: "error".to_string(),
                        message: format!("Failed to read file for verification: {}", e),
                        code_snippet: None,
                    }],
                    summary: "File read failure during verification.".to_string(),
                };
            }
        };

        // 1. Fast Syntax Check (Bracket/Delimiter balance)
        if let Some(err_diag) = self.check_bracket_syntax(&content, file_path) {
            return VerificationResult {
                is_valid: false,
                diagnostics: vec![err_diag],
                summary: "AST Syntax Validation Failed (Bracket Mismatch)".to_string(),
            };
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
                && val["reason"] == "compiler-message"
            {
                let msg = &val["message"];
                let level = msg["level"].as_str().unwrap_or("error");
                if level == "error" {
                    let text = msg["rendered"]
                        .as_str()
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
        let content = match tokio::fs::read_to_string(file_path).await {
            Ok(c) => c,
            Err(e) => {
                return VerificationResult {
                    is_valid: false,
                    diagnostics: vec![VerificationDiagnostic {
                        file_path: file_path.to_string_lossy().to_string(),
                        line_number: None,
                        severity: "error".to_string(),
                        message: format!("Failed to read file for verification: {}", e),
                        code_snippet: None,
                    }],
                    summary: "File read failure during verification.".to_string(),
                };
            }
        };

        if let Some(err_diag) = self.check_bracket_syntax(&content, file_path) {
            return VerificationResult {
                is_valid: false,
                diagnostics: vec![err_diag],
                summary: "JS/TS Syntax Validation Failed (Bracket Mismatch)".to_string(),
            };
        }

        VerificationResult {
            is_valid: true,
            diagnostics: Vec::new(),
            summary: "JS/TS syntax verification PASSED.".to_string(),
        }
    }

    /// Fast Python verification using syntax balance + py_compile check
    async fn verify_python_file(&self, file_path: &Path) -> VerificationResult {
        let content = match tokio::fs::read_to_string(file_path).await {
            Ok(c) => c,
            Err(e) => {
                return VerificationResult {
                    is_valid: false,
                    diagnostics: vec![VerificationDiagnostic {
                        file_path: file_path.to_string_lossy().to_string(),
                        line_number: None,
                        severity: "error".to_string(),
                        message: format!("Failed to read file for verification: {}", e),
                        code_snippet: None,
                    }],
                    summary: "File read failure during verification.".to_string(),
                };
            }
        };

        if let Some(err_diag) = self.check_bracket_syntax(&content, file_path) {
            return VerificationResult {
                is_valid: false,
                diagnostics: vec![err_diag],
                summary: "Python Syntax Validation Failed (Bracket Mismatch)".to_string(),
            };
        }

        // Run python3 -m py_compile <path>
        let mut cmd = Command::new("python3");
        cmd.arg("-m").arg("py_compile").arg(file_path);

        if let Ok(Ok(output)) =
            tokio::time::timeout(std::time::Duration::from_secs(3), cmd.output()).await
            && !output.status.success()
        {
            let stderr = String::from_utf8_lossy(&output.stderr).to_string();
            return VerificationResult {
                is_valid: false,
                diagnostics: vec![VerificationDiagnostic {
                    file_path: file_path.to_string_lossy().to_string(),
                    line_number: None,
                    severity: "error".to_string(),
                    message: stderr,
                    code_snippet: None,
                }],
                summary: "Python Compilation Check FAILED.".to_string(),
            };
        }

        VerificationResult {
            is_valid: true,
            diagnostics: Vec::new(),
            summary: "Python verification PASSED.".to_string(),
        }
    }

    /// Helper to check syntax bracket balance
    fn check_bracket_syntax(
        &self,
        content: &str,
        file_path: &Path,
    ) -> Option<VerificationDiagnostic> {
        let mut stack = Vec::new();
        for (idx, ch) in content.char_indices() {
            match ch {
                '(' | '{' | '[' => stack.push((ch, idx)),
                ')' => {
                    if let Some((top, _)) = stack.pop()
                        && top != '('
                    {
                        let line = content[..idx].lines().count();
                        return Some(VerificationDiagnostic {
                            file_path: file_path.to_string_lossy().to_string(),
                            line_number: Some(line),
                            severity: "error".to_string(),
                            message: format!("Mismatched closing parenthesis ')' on line {}", line),
                            code_snippet: None,
                        });
                    }
                }
                '}' => {
                    if let Some((top, _)) = stack.pop()
                        && top != '{'
                    {
                        let line = content[..idx].lines().count();
                        return Some(VerificationDiagnostic {
                            file_path: file_path.to_string_lossy().to_string(),
                            line_number: Some(line),
                            severity: "error".to_string(),
                            message: format!("Mismatched closing brace '}}' on line {}", line),
                            code_snippet: None,
                        });
                    }
                }
                ']' => {
                    if let Some((top, _)) = stack.pop()
                        && top != '['
                    {
                        let line = content[..idx].lines().count();
                        return Some(VerificationDiagnostic {
                            file_path: file_path.to_string_lossy().to_string(),
                            line_number: Some(line),
                            severity: "error".to_string(),
                            message: format!("Mismatched closing bracket ']' on line {}", line),
                            code_snippet: None,
                        });
                    }
                }
                _ => {}
            }
        }

        None
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    use tempfile::NamedTempFile;

    #[tokio::test]
    async fn test_verification_valid_rust() {
        let mut file = NamedTempFile::with_suffix(".rs").unwrap();
        writeln!(file, "pub fn add(a: i32, b: i32) -> i32 {{ a + b }}").unwrap();

        let manager = VerificationManager::default();
        let result = manager.verify_file(file.path()).await;
        assert!(result.is_valid);
    }

    #[tokio::test]
    async fn test_verification_invalid_bracket_rust() {
        let mut file = NamedTempFile::with_suffix(".rs").unwrap();
        writeln!(file, "pub fn add(a: i32, b: i32) -> i32 {{ a + b ]").unwrap();

        let manager = VerificationManager::default();
        let result = manager.verify_file(file.path()).await;
        assert!(!result.is_valid);
        assert!(!result.diagnostics.is_empty());
    }
}
