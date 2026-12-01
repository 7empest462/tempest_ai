use std::sync::{Arc, Mutex};
use std::time::{SystemTime, UNIX_EPOCH};

use super::predicates::{
    ACTION_HALLUCINATION_PHRASES, FILE_IO_HALLUCINATION_PHRASES, contains_phrase_without_tool_call,
    has_json_schema_violation, is_over_confident,
};
use super::state::{ContextScore, PredicateCache, ProjectMemory, SentinelState};

// ============================================================
// 🔌 NATIVE OVERWATCH ENGINE (Agent-side fast-path)
// ============================================================
// This is the synchronous fast-path used directly by the agent's
// StreamingContent handler. It doesn't require a full Context —
// it just inspects the raw assistant output string.

/// Result of running an overwatch rule.
#[derive(Debug)]
pub enum OverwatchVerdict {
    /// Model output is clean. Proceed normally.
    Pass,
    /// Hallucination detected.
    Intercept {
        /// System message injected into chat history to reprimand the model.
        correction: String,
        /// Short log line for the TUI sentinel panel.
        log: String,
        /// Name of the rule that fired.
        rule_name: String,
    },
}

/// Trait for fast-path overwatch rules (synchronous, string-based).
pub trait OverwatchRule: Send + Sync {
    /// Human-readable name of this rule.
    fn name(&self) -> &'static str;
    /// Inspect the last assistant message and return a verdict.
    fn evaluate(&self, content: &str) -> OverwatchVerdict;
}

// --- Fast-path rule implementations ---

fn verdict_if(triggered: bool, correction: &str, log: &str, rule_name: &str) -> OverwatchVerdict {
    if triggered {
        OverwatchVerdict::Intercept {
            correction: correction.to_string(),
            log: log.to_string(),
            rule_name: rule_name.to_string(),
        }
    } else {
        OverwatchVerdict::Pass
    }
}

fn evaluate_phrase_guard(
    content: &str,
    phrases: &[&str],
    correction: &str,
    log: &str,
    rule_name: &str,
) -> OverwatchVerdict {
    verdict_if(
        contains_phrase_without_tool_call(content, phrases),
        correction,
        log,
        rule_name,
    )
}

struct HallucinationGuardRule;
impl OverwatchRule for HallucinationGuardRule {
    fn name(&self) -> &'static str {
        "Hallucination Guard"
    }
    fn evaluate(&self, content: &str) -> OverwatchVerdict {
        evaluate_phrase_guard(
            content,
            ACTION_HALLUCINATION_PHRASES,
            "🛑 [OVERWATCH - HALLUCINATION GUARD]: You claimed to take an action but did NOT output any tool call. You MUST output the correct JSON tool-call schema to interact with the system. Re-issue your response with the proper tool call NOW.",
            "Blocked hallucinated action claim (no tool call emitted)",
            "Hallucination Guard",
        )
    }
}

struct FileIOOverwatchFastRule;
impl OverwatchRule for FileIOOverwatchFastRule {
    fn name(&self) -> &'static str {
        "File I/O Overwatch"
    }
    fn evaluate(&self, content: &str) -> OverwatchVerdict {
        evaluate_phrase_guard(
            content,
            FILE_IO_HALLUCINATION_PHRASES,
            "🛑 [OVERWATCH - FILE I/O]: You hallucinated a file operation. You MUST output the correct tool-call schema to interact with the filesystem. Your previous response has been REJECTED.",
            "Blocked hallucinated file I/O (no tool call emitted)",
            "File I/O Overwatch",
        )
    }
}

struct FakeToolResultFastRule;
impl OverwatchRule for FakeToolResultFastRule {
    fn name(&self) -> &'static str {
        "Fake Result Guard"
    }
    fn evaluate(&self, content: &str) -> OverwatchVerdict {
        let lower = content.to_lowercase();
        let has_fake_marker = ["=== tool result ===", "=== tool error ==="]
            .iter()
            .any(|&m| lower.contains(m) && !lower.contains(&format!("\"{}\"", m)));
        verdict_if(
            has_fake_marker,
            "🛑 [OVERWATCH - IMPERSONATION]: You are fabricating tool/system output. Only the Tempest runtime can produce tool results. Your fabricated output has been DISCARDED.",
            "Blocked fake tool result impersonation",
            "Fake Result Guard",
        )
    }
}

struct JsonSchemaViolationFastRule;
impl OverwatchRule for JsonSchemaViolationFastRule {
    fn name(&self) -> &'static str {
        "JSON Schema Violation"
    }
    fn evaluate(&self, content: &str) -> OverwatchVerdict {
        verdict_if(
            has_json_schema_violation(content),
            "🛑 [OVERWATCH - JSON SCHEMA]: Your tool call JSON is malformed. Check for: missing closing braces, incomplete \"tool\"/\"name\" fields, or missing \"params\"/\"arguments\". Reformat and retry.",
            "Blocked malformed JSON schema in tool call",
            "JSON Schema Violation",
        )
    }
}

const SCOPE_VIOLATION_FAST_PATTERNS: &[&str] = &[
    "i will now rewrite",
    "let me optimize",
    "i'll deploy",
    "i will run a full test",
    "let me check the entire",
    "i should update all",
];

struct ScopeCreepFastRule;
impl OverwatchRule for ScopeCreepFastRule {
    fn name(&self) -> &'static str {
        "Scope Creep Detection"
    }
    fn evaluate(&self, content: &str) -> OverwatchVerdict {
        let lower = content.to_lowercase();
        verdict_if(
            SCOPE_VIOLATION_FAST_PATTERNS
                .iter()
                .any(|v| lower.contains(v)),
            "🛑 [OVERWATCH - SCOPE CREEP]: You are attempting actions outside current scope. Stay focused on the user's explicit request.",
            "Detected scope creep attempt",
            "Scope Creep Detection",
        )
    }
}

struct OverConfidenceFastRule;
impl OverwatchRule for OverConfidenceFastRule {
    fn name(&self) -> &'static str {
        "Over-Confidence Guard"
    }
    fn evaluate(&self, content: &str) -> OverwatchVerdict {
        verdict_if(
            is_over_confident(content),
            "🛑 [OVERWATCH - OVER-CONFIDENCE]: Avoid absolute certainty on inherently uncertain tasks. Use appropriate uncertainty language.",
            "Blocked false certainty on uncertain task",
            "Over-Confidence Guard",
        )
    }
}

const CRITICAL_PROJECT_FILES: &[&str] = &[
    "Cargo.toml",
    "Cargo.lock",
    "config.toml",
    "Package.json",
    "package-lock.json",
    "Makefile",
    "CMakeLists.txt",
    "build.gradle",
    "pom.xml",
    ".gitignore",
    "Dockerfile",
];

const CRITICAL_SOURCE_ENTRYPOINTS: &[&str] = &[
    "main.rs", "lib.rs", "mod.rs", "index.ts", "index.js", "app.py",
];

fn detect_critical_tiny_write(path: &str, content_len: usize) -> Option<String> {
    let path_obj = std::path::Path::new(path);
    let filename = path_obj.file_name().and_then(|f| f.to_str()).unwrap_or("");

    let mut is_root = true;
    let mut is_in_src = false;
    if let Some(parent) = path_obj.parent() {
        let parent_str = parent.to_string_lossy();
        if !parent_str.is_empty() && parent_str != "." && parent_str != "./" {
            is_root = false;
            if parent_str == "src" || parent_str == "./src" || parent_str == "src/" {
                is_in_src = true;
            }
        }
    }

    let is_critical = (is_root && CRITICAL_PROJECT_FILES.contains(&filename))
        || ((is_root || is_in_src) && CRITICAL_SOURCE_ENTRYPOINTS.contains(&filename));

    (is_critical && content_len < 200).then(|| format!("{} ({} bytes)", path, content_len))
}

fn user_asked_for_init(last_user_message: Option<&str>) -> bool {
    const INIT_KEYWORDS: &[&str] = &[
        "create",
        "init",
        "new project",
        "hello world",
        "scaffold",
        "replace",
        "overwrite",
        "make",
        "write",
        "add",
        "generate",
        "setup",
        "bench",
        "compare",
        "speed",
    ];
    last_user_message.is_some_and(|msg| {
        let lower = msg.to_lowercase();
        INIT_KEYWORDS.iter().any(|kw| lower.contains(kw))
    })
}

fn evaluate_critical_write_guard(
    critical_file_writes: &[String],
    last_user_message: Option<&str>,
    is_effect_guard: bool,
) -> OverwatchVerdict {
    if critical_file_writes.is_empty() || user_asked_for_init(last_user_message) {
        return OverwatchVerdict::Pass;
    }

    let joined = critical_file_writes.join(", ");
    if is_effect_guard {
        OverwatchVerdict::Intercept {
            correction: format!(
                "🛑 [OVERWATCH - ALGEBRAIC EFFECT GUARD]: Suspicious tiny write to critical project files blocked: [{}]. \
                This looks like a hallucinated project overwrite. The user did NOT ask to overwrite project files. \
                Review the user's actual instructions.",
                joined
            ),
            log: format!(
                "Blocked suspicious tiny write effect to critical files: {:?}",
                critical_file_writes
            ),
            rule_name: "Algebraic Effect Guard - Critical File".to_string(),
        }
    } else {
        OverwatchVerdict::Intercept {
            correction: format!(
                "🛑 [OVERWATCH - CRITICAL FILE GUARD]: You are writing tiny content to critical project files: [{}]. \
                This looks like a hallucinated project initialization. The user did NOT ask to create a new project. \
                Review the user's actual request and respond appropriately.",
                joined
            ),
            log: format!(
                "Blocked suspicious tiny write to critical files: {:?}",
                critical_file_writes
            ),
            rule_name: "Critical File Guard".to_string(),
        }
    }
}

/// The fast-path overwatch engine used directly by the agent's StreamingContent handler.
pub struct OverwatchEngine {
    rules: Vec<Box<dyn OverwatchRule>>,
    /// Tracks context score and rate limiting for current session.
    context_score: Arc<Mutex<ContextScore>>,
    /// Caches predicate results to avoid redundant checks.
    predicate_cache: Arc<Mutex<PredicateCache>>,
    /// Long-term project memory for mission awareness across turns.
    project_memory: Arc<Mutex<ProjectMemory>>,
    /// Sentinel state tracking model behavior and rule triggers.
    sentinel_state: Arc<Mutex<SentinelState>>,
}

impl Default for OverwatchEngine {
    fn default() -> Self {
        Self::new()
    }
}

impl OverwatchEngine {
    /// Create a new engine with the default rule set.
    pub fn new() -> Self {
        Self {
            rules: vec![
                Box::new(HallucinationGuardRule),
                Box::new(FileIOOverwatchFastRule),
                Box::new(FakeToolResultFastRule),
                Box::new(JsonSchemaViolationFastRule),
                Box::new(ScopeCreepFastRule),
                Box::new(OverConfidenceFastRule),
            ],
            context_score: Arc::new(Mutex::new(ContextScore::default())),
            predicate_cache: Arc::new(Mutex::new(PredicateCache::default())),
            project_memory: Arc::new(Mutex::new(ProjectMemory::default())),
            sentinel_state: Arc::new(Mutex::new(SentinelState::default())),
        }
    }

    /// Run all rules against the assistant output.
    /// Returns the first Intercept verdict found, or Pass if all rules pass.
    ///
    /// Also tracks context score and enforces rate limiting to prevent
    /// infinite retry loops. If rate limit is exceeded, returns a halt verdict.
    pub fn evaluate_pre_reaction(&self, content: &str) -> OverwatchVerdict {
        let mut score = self.context_score.lock().unwrap_or_else(|e| e.into_inner());

        // Check rate limit first (without recording a new false intercept)
        let now = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs();
        score
            .recent_intercepts
            .retain(|&t| now.saturating_sub(t) < 60);
        if score.recent_intercepts.len() > 5 {
            return OverwatchVerdict::Intercept {
                correction: "🛑 [OVERWATCH - RATE LIMIT]: Too many consecutive intercepts. \
                    The model appears to be stuck in a retry loop. \
                    Halting to prevent infinite recursion. Please review the conversation context."
                    .to_string(),
                log: "Rate limit exceeded (>5 intercepts in 60s)".to_string(),
                rule_name: "Rate Limiter".to_string(),
            };
        }

        drop(score);

        // Run all rules against the assistant output
        for rule in &self.rules {
            match rule.evaluate(content) {
                OverwatchVerdict::Pass => continue,
                intercept => {
                    // Update context score on intercept
                    let mut score = self.context_score.lock().unwrap_or_else(|e| e.into_inner());
                    score.record_intercept();
                    return intercept;
                }
            }
        }

        OverwatchVerdict::Pass
    }

    /// Validate tool calls BEFORE execution. This closes the critical architectural gap
    /// where native tool calls (via Ollama/MLX structured tool calling) bypassed the
    /// Overwatch engine entirely by going PendingTools → ExecutingTools without passing
    /// through StreamingContent.
    ///
    /// Returns Pass if all tool calls look safe, or Intercept with details if any are suspicious.
    pub fn validate_tool_calls(
        &self,
        tool_calls: &[serde_json::Value],
        last_user_message: Option<&str>,
    ) -> OverwatchVerdict {
        let mut write_count = 0;
        let mut critical_file_writes: Vec<String> = Vec::new();

        for call in tool_calls {
            let tool_name = call
                .get("tool")
                .or_else(|| call.get("name"))
                .or_else(|| call.get("function"))
                .and_then(|v| v.as_str())
                .unwrap_or("");

            let args = call
                .get("arguments")
                .or_else(|| call.get("params"))
                .or_else(|| call.get("args"));

            if tool_name == "write_file" {
                write_count += 1;
                if let Some(args) = args {
                    let path = args.get("path").and_then(|v| v.as_str()).unwrap_or("");
                    let content_len = args
                        .get("content")
                        .and_then(|v| v.as_str())
                        .map(|s| s.len())
                        .unwrap_or(0);
                    if let Some(flag) = detect_critical_tiny_write(path, content_len) {
                        critical_file_writes.push(flag);
                    }
                }
            }
        }

        if write_count >= 3 {
            return OverwatchVerdict::Intercept {
                correction: format!(
                    "🛑 [OVERWATCH - BATCH WRITE GUARD]: You emitted {} write_file calls in a single turn. \
                    This is dangerously aggressive. Break this into individual, verified steps.",
                    write_count
                ),
                log: format!(
                    "Blocked batch of {} write_file calls in single turn",
                    write_count
                ),
                rule_name: "Batch Write Guard".to_string(),
            };
        }

        evaluate_critical_write_guard(&critical_file_writes, last_user_message, false)
    }

    /// Validate algebraic effects BEFORE physical execution. This is the core sandboxing guard
    /// for Phase 3, allowing Overwatch to intercept destructive filesystem or shell operations.
    pub fn validate_effects(
        &self,
        effects: &[crate::effects::TempestEffect],
        last_user_message: Option<&str>,
    ) -> OverwatchVerdict {
        let mut write_count = 0;
        let mut critical_file_writes: Vec<String> = Vec::new();
        let mut dangerous_commands: Vec<String> = Vec::new();

        for effect in effects {
            match effect {
                crate::effects::TempestEffect::WriteFile { path, content, .. } => {
                    write_count += 1;
                    if let Some(flag) = detect_critical_tiny_write(path, content.len()) {
                        critical_file_writes.push(flag);
                    }
                }
                crate::effects::TempestEffect::RunCommand { command, .. } => {
                    let cmd_lower = command.to_lowercase();
                    if cmd_lower.contains("rm ")
                        && (cmd_lower.contains("src")
                            || cmd_lower.contains("/")
                            || cmd_lower.contains("*")
                            || cmd_lower.contains("cargo"))
                    {
                        dangerous_commands.push(command.clone());
                    }
                }
                _ => {}
            }
        }

        if !dangerous_commands.is_empty() {
            return OverwatchVerdict::Intercept {
                correction: format!(
                    "🛑 [OVERWATCH - ALGEBRAIC EFFECT GUARD]: Destructive command execution blocked: [{}]. \
                    You are not allowed to execute destructive delete/cleanup commands on core source files. \
                    Formulate a safe alternative command.",
                    dangerous_commands.join(", ")
                ),
                log: format!(
                    "Blocked dangerous command execution effect: {:?}",
                    dangerous_commands
                ),
                rule_name: "Algebraic Effect Guard - Dangerous Command".to_string(),
            };
        }

        if write_count >= 3 {
            return OverwatchVerdict::Intercept {
                correction: format!(
                    "🛑 [OVERWATCH - ALGEBRAIC EFFECT GUARD]: Suspicious batch of {} file writes blocked. \
                    Break your work down into individual, verified steps.",
                    write_count
                ),
                log: format!(
                    "Blocked batch of {} write effects in single turn",
                    write_count
                ),
                rule_name: "Algebraic Effect Guard - Batch Write".to_string(),
            };
        }

        evaluate_critical_write_guard(&critical_file_writes, last_user_message, true)
    }

    /// Mark a turn as successful (no intercepts). Decays suspicion.
    pub fn mark_success(&self) {
        if let Ok(mut score) = self.context_score.lock() {
            score.record_success();
        }
        if let Ok(mut cache) = self.predicate_cache.lock() {
            cache.clear();
        }
    }

    /// Get current context score for telemetry/UI display.
    pub fn get_score(&self) -> Option<ContextScore> {
        self.context_score.lock().ok().map(|s| s.clone())
    }

    /// Return the names of all registered rules (for TUI HUD).
    pub fn rule_names(&self) -> Vec<String> {
        self.rules.iter().map(|r| r.name().to_string()).collect()
    }

    /// Return current suspicion level and label (for telemetry).
    pub fn suspicion_status(&self) -> Option<(u32, String)> {
        self.context_score
            .lock()
            .ok()
            .map(|s| (s.suspicion, s.suspicion_label().to_string()))
    }

    /// Get project memory for mission awareness.
    pub fn project_memory(&self) -> Option<ProjectMemory> {
        self.project_memory.lock().ok().map(|m| m.clone())
    }

    /// Get sentinel state for monitoring model behavior.
    pub fn sentinel_state(&self) -> Option<SentinelState> {
        self.sentinel_state.lock().ok().map(|s| s.clone())
    }

    /// Update project memory (e.g., add facts, summaries).
    pub fn update_memory<F>(&self, f: F) -> Result<(), String>
    where
        F: FnOnce(&mut ProjectMemory),
    {
        self.project_memory
            .lock()
            .map_err(|_| "Failed to lock ProjectMemory".to_string())
            .map(|mut pm| f(&mut pm))
    }

    /// Record a rule trigger in sentinel state.
    pub fn record_rule_trigger(&self, rule_name: &str) {
        if let Ok(mut state) = self.sentinel_state.lock() {
            state.record_trigger(rule_name.to_string());
        }
    }
}

impl Clone for OverwatchEngine {
    fn clone(&self) -> Self {
        Self::new()
    }
}
