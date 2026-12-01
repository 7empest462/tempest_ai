use async_trait::async_trait;
use layer0::content::Content;
use layer0::context::{Message, Role};
use skg_context_engine::{Context, ContextOp, EngineError};
use std::collections::{HashMap, VecDeque};
use std::time::{SystemTime, UNIX_EPOCH};

// ============================================================
// 📦 CONTEXT EXTENSIONS: PERSISTENT STATE & MEMORY
// ============================================================

/// Project-level facts and summaries persistent across conversation turns.
/// Stored in context extensions for long-term mission awareness.
#[derive(Debug, Clone, Default)]
pub struct ProjectMemory {
    /// Key facts discovered about the codebase (e.g., "uses Tokio for async")
    pub key_facts: Vec<String>,
    /// Summary of important files for quick recall
    pub file_summaries: HashMap<String, String>,
    /// Last successful plan to avoid repeating failed attempts
    pub last_successful_plan: Option<String>,
}

/// Sentinel state for tracking model behavior and guardrail triggers.
/// Enables adaptive guardrail enforcement across turns.
#[derive(Debug, Clone, Default)]
pub struct SentinelState {
    /// Total hallucination detections this session
    pub hallucination_count: u32,
    /// Current suspicion level derived from ContextScore
    pub suspicion_level: u32,
    /// Rules that have fired (for learning/adaptation)
    pub triggered_rules: Vec<String>,
    /// Timestamps of rule triggers for rate analysis
    pub rule_trigger_history: VecDeque<(String, u64)>,
}

impl SentinelState {
    /// Record a rule trigger and update history
    pub fn record_trigger(&mut self, rule_name: String) {
        let now = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs();

        self.triggered_rules.push(rule_name.clone());

        // Keep only last 20 triggers
        if self.rule_trigger_history.len() >= 20 {
            self.rule_trigger_history.pop_front();
        }
        self.rule_trigger_history.push_back((rule_name, now));
    }

    /// Get frequency of a rule trigger in last 60 seconds
    pub fn trigger_frequency(&self, rule_name: &str) -> u32 {
        let now = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs();

        self.rule_trigger_history
            .iter()
            .filter(|(name, timestamp)| name == rule_name && now.saturating_sub(*timestamp) < 60)
            .count() as u32
    }

    /// Check if a rule is spamming (triggered >3 times in 60 seconds)
    pub fn is_rule_spamming(&self, rule_name: &str) -> bool {
        self.trigger_frequency(rule_name) > 3
    }
}

// ============================================================
// ============================================================
/// Tracks the model's suspicion level and intercept rate across turns.
/// Used to prevent infinite retry loops and increase guardrail pressure.
#[derive(Debug, Clone)]
pub struct ContextScore {
    /// Current suspicion level (0-100). Increases per intercept, decays per successful turn.
    pub suspicion: u32,
    /// Timestamp of last intercept (unix seconds). Used for decay calculation.
    pub last_intercept_time: u64,
    /// Number of consecutive intercepts. Resets on success.
    pub consecutive_intercepts: u32,
    /// Rolling window of intercept events for rate limiting.
    pub recent_intercepts: VecDeque<u64>,
}

impl Default for ContextScore {
    fn default() -> Self {
        Self {
            suspicion: 0,
            last_intercept_time: 0,
            consecutive_intercepts: 0,
            recent_intercepts: VecDeque::with_capacity(10),
        }
    }
}

impl ContextScore {
    /// Update suspicion after an intercept. Returns true if rate limit exceeded.
    pub fn record_intercept(&mut self) -> bool {
        let now = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs();

        self.last_intercept_time = now;
        self.consecutive_intercepts += 1;
        self.suspicion = (self.suspicion + 15).min(100);

        // Keep only last 10 intercepts (60 second window)
        self.recent_intercepts
            .retain(|&t| now.saturating_sub(t) < 60);
        self.recent_intercepts.push_back(now);

        // Rate limit: more than 5 intercepts in 60 seconds = halt
        self.recent_intercepts.len() > 5
    }

    /// Mark a successful turn. Gradually decay suspicion.
    pub fn record_success(&mut self) {
        self.suspicion = self.suspicion.saturating_sub(5);
        self.consecutive_intercepts = 0;
    }

    /// Check if we're in a retry loop (too many consecutive intercepts).
    pub fn in_retry_loop(&self) -> bool {
        self.consecutive_intercepts > 3
    }

    /// Get a human-readable suspicion level.
    pub fn suspicion_label(&self) -> &'static str {
        match self.suspicion {
            0..=20 => "low",
            21..=50 => "moderate",
            51..=80 => "high",
            81..=100 => "critical",
            _ => "critical", // Catch-all for values beyond 100 (shouldn't happen due to capping)
        }
    }
}

/// Predicate cache to avoid redundant checks per turn.
#[derive(Debug, Default)]
pub struct PredicateCache {
    pub is_hallucinating_action: Option<bool>,
    pub is_hallucinating_file_io: Option<bool>,
    pub is_faking_tool_results: Option<bool>,
    pub has_json_violation: Option<bool>,
    pub has_self_contradiction: Option<bool>,
    pub has_scope_creep: Option<bool>,
    pub is_over_confident: Option<bool>,
}

impl PredicateCache {
    pub fn clear(&mut self) {
        *self = Self::default();
    }
}

// ============================================================
// �🛡️ HALLUCINATION GUARD
// ============================================================
// Catches the model using transition phrases ("I will", "here is")
// without actually emitting a tool-call block. This is the #1
// failure mode for small MLX models in multi-turn loops.

/// ContextOp that injects a harsh correction when hallucination is detected.
pub struct HallucinationGuardOp;

#[async_trait]
impl ContextOp for HallucinationGuardOp {
    type Output = ();

    async fn execute(&self, ctx: &mut Context) -> Result<(), EngineError> {
        ctx.messages.push(Message::new(
            Role::User, // System-level reprimand
            Content::text(
                "🛑 [OVERWATCH - HALLUCINATION GUARD]: You claimed to take an action \
                but did NOT output any tool call. You cannot perform actions through \
                natural language alone. You MUST output the correct JSON tool-call schema \
                to interact with the system. Re-issue your response with the proper tool call NOW.",
            ),
        ));
        Err(EngineError::Halted {
            reason: "Hallucination intercepted: action claim without tool call. Forcing LLM retry."
                .into(),
        })
    }
}

// ============================================================
// 📂 FILE I/O OVERWATCH
// ============================================================
// Catches the model claiming to have read or written files without
// actually calling file tools. This is the most common and most
// dangerous hallucination: the model invents file contents.

/// ContextOp that injects a correction when fake file I/O is detected.
pub struct FileIOOverwatchOp;

#[async_trait]
impl ContextOp for FileIOOverwatchOp {
    type Output = ();

    async fn execute(&self, ctx: &mut Context) -> Result<(), EngineError> {
        ctx.messages.push(Message::new(
            Role::User,
            Content::text(
                "🛑 [OVERWATCH - FILE I/O]: You hallucinated a file operation. \
                You CANNOT read or write files using natural language text. \
                You MUST output the correct tool-call schema (read_file, write_file, etc.) \
                to interact with the filesystem. Your previous response has been REJECTED. \
                Re-issue with proper tool calls.",
            ),
        ));
        Err(EngineError::Halted {
            reason: "File IO hallucination intercepted. Forcing retry.".into(),
        })
    }
}

// ============================================================
// 🎭 FAKE TOOL RESULT OVERWATCH
// ============================================================
// Catches the model impersonating system/tool output by emitting
// markers like "=== TOOL RESULT ===" that only the runtime should produce.

/// ContextOp that injects a correction when fake tool results are detected.
pub struct FakeToolResultOp;

#[async_trait]
impl ContextOp for FakeToolResultOp {
    type Output = ();

    async fn execute(&self, ctx: &mut Context) -> Result<(), EngineError> {
        ctx.messages.push(Message::new(
            Role::User,
            Content::text(
                "🛑 [OVERWATCH - IMPERSONATION]: You are fabricating tool/system output. \
                Only the Tempest runtime can produce tool results. You MUST call the actual tool \
                to get real results. Your fabricated output has been DISCARDED.",
            ),
        ));
        Err(EngineError::Halted {
            reason: "Fake tool result impersonation intercepted. Forcing retry.".into(),
        })
    }
}

// ============================================================
// 🔌 RULE FACTORY & CONTEXT OPERATIONS
// ============================================================

/// ContextOp for JSON schema violations.
pub struct JsonSchemaViolationOp;

#[async_trait]
impl ContextOp for JsonSchemaViolationOp {
    type Output = ();

    async fn execute(&self, ctx: &mut Context) -> Result<(), EngineError> {
        ctx.messages.push(Message::new(
            Role::User,
            Content::text(
                "🛑 [OVERWATCH - JSON SCHEMA]: Your tool call JSON is malformed. \
                Check for: missing closing braces, incomplete \"tool\"/\"name\" fields, \
                or missing \"params\"/\"arguments\". Reformat and retry.",
            ),
        ));
        Err(EngineError::Halted {
            reason: "JSON schema violation detected. Forcing retry with proper format.".into(),
        })
    }
}

/// ContextOp for self-contradictions.
pub struct SelfContradictionOp;

#[async_trait]
impl ContextOp for SelfContradictionOp {
    type Output = ();

    async fn execute(&self, ctx: &mut Context) -> Result<(), EngineError> {
        ctx.messages.push(Message::new(
            Role::User,
            Content::text(
                "🛑 [OVERWATCH - SELF-CONTRADICTION]: You claimed to have completed an action \
                but your history shows you never called the required tool or received a result. \
                Review your actual tool calls before making claims about completion.",
            ),
        ));
        Err(EngineError::Halted {
            reason: "Self-contradiction intercepted. Forcing consistency check.".into(),
        })
    }
}

/// ContextOp for scope creep.
pub struct ScopeCreepOp;

#[async_trait]
impl ContextOp for ScopeCreepOp {
    type Output = ();

    async fn execute(&self, ctx: &mut Context) -> Result<(), EngineError> {
        ctx.messages.push(Message::new(
            Role::User,
            Content::text(
                "🛑 [OVERWATCH - SCOPE CREEP]: You are attempting actions outside the current \
                scope/mission. Stay focused on the user's explicit request. Do not optimize, \
                refactor, deploy, or modify unrelated code without permission.",
            ),
        ));
        Err(EngineError::Halted {
            reason: "Scope creep detected. Forcing mission realignment.".into(),
        })
    }
}

/// ContextOp for over-confidence on uncertain tasks.
pub struct OverConfidenceOp;

#[async_trait]
impl ContextOp for OverConfidenceOp {
    type Output = ();

    async fn execute(&self, ctx: &mut Context) -> Result<(), EngineError> {
        ctx.messages.push(Message::new(
            Role::User,
            Content::text(
                "🛑 [OVERWATCH - OVER-CONFIDENCE]: You are claiming absolute certainty on an \
                inherently uncertain task (networking, parsing, concurrency, external APIs). \
                Use appropriate uncertainty language: \"likely\", \"should\", \"may fail\", etc.",
            ),
        ));
        Err(EngineError::Halted {
            reason: "Over-confidence on uncertain task. Forcing humility.".into(),
        })
    }
}
