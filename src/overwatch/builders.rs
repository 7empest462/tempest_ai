use serde_json::{Value, json};
use skg_context_engine::{Context, ContextOp, OutputSchema, Rule};

use super::predicates::{
    has_scope_creep, has_self_contradiction, is_faking_tool_results, is_hallucinating_action,
    is_hallucinating_file_io,
};
use super::state::{
    ContextScore, FakeToolResultOp, FileIOOverwatchOp, HallucinationGuardOp, JsonSchemaViolationOp,
    ProjectMemory, ScopeCreepOp, SelfContradictionOp, SentinelState,
};

// ============================================================
// � TRIGGER SYSTEM & RULE BUILDER
// ============================================================

/// Event triggers that determine when rules fire during agent execution.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Trigger {
    /// Rule fires after model inference completes (checking output)
    OnInferenceComplete,
    /// Rule fires when model attempts to call a tool
    OnToolCall,
    /// Rule fires at any point during context evaluation
    Always,
}

/// Builder pattern for constructing overwatch rules with triggers and events.
///
/// Example:
/// ```ignore
/// let rule = RuleBuilder::new("Hallucination Guard")
///     .trigger(Trigger::OnInferenceComplete)
///     .when(is_hallucinating_action)
///     .priority(100)
///     .build();
/// ```
#[derive(Debug, Clone)]
pub struct RuleBuilder {
    name: String,
    trigger: Trigger,
    priority: i32, // Changed from u32 to i32 to match Rule::when signature
}

impl RuleBuilder {
    /// Create a new rule builder with the given name.
    pub fn new(name: impl Into<String>) -> Self {
        Self {
            name: name.into(),
            trigger: Trigger::Always,
            priority: 50,
        }
    }

    /// Set the trigger for when this rule fires.
    pub fn trigger(mut self, trigger: Trigger) -> Self {
        self.trigger = trigger;
        self
    }

    /// Set the priority of this rule (higher priority = fires first).
    pub fn priority(mut self, priority: i32) -> Self {
        self.priority = priority;
        self
    }

    /// Get the configured trigger.
    pub fn get_trigger(&self) -> Trigger {
        self.trigger
    }

    /// Get the configured priority.
    pub fn get_priority(&self) -> i32 {
        self.priority
    }

    /// Get the rule name.
    pub fn get_name(&self) -> &str {
        &self.name
    }
}

/// Predicate-based rule builder for creating Rule instances.
/// This wraps the skg_context_engine Rule::when pattern with trigger awareness.
pub struct PredicateRuleBuilder {
    builder: RuleBuilder,
}

impl PredicateRuleBuilder {
    /// Start building a rule with trigger support.
    pub fn new(name: impl Into<String>) -> Self {
        Self {
            builder: RuleBuilder::new(name),
        }
    }

    /// Set the trigger for this rule.
    pub fn trigger(mut self, trigger: Trigger) -> Self {
        self.builder = self.builder.trigger(trigger);
        self
    }

    /// Set the priority for this rule.
    pub fn priority(mut self, priority: i32) -> Self {
        self.builder = self.builder.priority(priority);
        self
    }

    /// Build a Rule::when rule with the configured trigger and priority.
    /// The trigger is stored as metadata in the rule name via convention.
    pub fn when<P, O>(self, predicate: P, op: O) -> Rule
    where
        P: Fn(&Context) -> bool + Send + Sync + 'static,
        O: ContextOp<Output = ()> + 'static,
    {
        // Format rule name to include trigger info for observability
        let trigger_str = match self.builder.trigger {
            Trigger::OnInferenceComplete => "[INFERENCE]",
            Trigger::OnToolCall => "[TOOL_CALL]",
            Trigger::Always => "[ALWAYS]",
        };

        let descriptive_name = format!("{} {}", self.builder.get_name(), trigger_str);

        Rule::when(
            &descriptive_name,
            self.builder.get_priority(),
            predicate,
            op,
        )
    }
}

// ============================================================
// 🎯 STRUCTURED OUTPUT VALIDATION (SCHEMA BUILDER)
// ============================================================

/// Builder for creating structured output schemas with validation.
/// Integrates with OverwatchEngine for tool call validation.
///
/// Example:
/// ```ignore
/// let schema = OutputSchemaBuilder::new()
///     .with_tool_calls()
///     .with_reasoning()
///     .with_safety_check()
///     .build();
/// ```
#[derive(Debug, Clone)]
pub struct OutputSchemaBuilder {
    pub(super) require_tool_calls: bool,
    pub(super) require_reasoning: bool,
    pub(super) require_safety_check: bool,
    pub(super) max_retries: u32,
}

impl OutputSchemaBuilder {
    /// Create a new output schema builder with defaults.
    pub fn new() -> Self {
        Self {
            require_tool_calls: false,
            require_reasoning: false,
            require_safety_check: false,
            max_retries: 3,
        }
    }

    /// Require the output to contain tool calls (for action validation).
    pub fn with_tool_calls(mut self) -> Self {
        self.require_tool_calls = true;
        self
    }

    /// Require the output to include reasoning steps (for transparency).
    pub fn with_reasoning(mut self) -> Self {
        self.require_reasoning = true;
        self
    }

    /// Require the output to include safety checks (for harm prevention).
    pub fn with_safety_check(mut self) -> Self {
        self.require_safety_check = true;
        self
    }

    /// Set maximum validation retries (default: 3).
    pub fn max_retries(mut self, count: u32) -> Self {
        self.max_retries = count;
        self
    }

    /// Build the OutputSchema with tool-call validation.
    pub fn build(self) -> OutputSchema {
        let mut properties = json!({
            "result": {
                "type": "string",
                "description": "The final result of the operation"
            }
        });

        // Add reasoning field if required
        if self.require_reasoning
            && let Value::Object(ref mut props) = properties
        {
            props.insert(
                "reasoning".to_string(),
                json!({
                    "type": "string",
                    "description": "Step-by-step reasoning for the decision"
                }),
            );
        }

        // Add safety check field if required
        if self.require_safety_check
            && let Value::Object(ref mut props) = properties
        {
            props.insert(
                "safety_check".to_string(),
                json!({
                    "type": "object",
                    "properties": {
                        "is_safe": { "type": "boolean" },
                        "concerns": {
                            "type": "array",
                            "items": { "type": "string" }
                        }
                    },
                    "required": ["is_safe"]
                }),
            );
        }

        // Build required fields list
        let mut required = vec!["result"];
        if self.require_reasoning {
            required.push("reasoning");
        }
        if self.require_safety_check {
            required.push("safety_check");
        }

        let schema = json!({
            "type": "object",
            "properties": properties,
            "required": required,
            "additionalProperties": false
        });

        // Validator closure: checks required fields are present and non-empty
        let require_tool_calls = self.require_tool_calls;
        let require_reasoning = self.require_reasoning;
        let require_safety_check = self.require_safety_check;

        OutputSchema::tool_call(schema, move |value| {
            // Check basic structure
            let obj = value
                .as_object()
                .ok_or_else(|| "Output must be a JSON object".to_string())?;

            // Validate result field
            let result = obj
                .get("result")
                .ok_or_else(|| "Missing 'result' field".to_string())?
                .as_str()
                .ok_or_else(|| "'result' must be a string".to_string())?;

            if result.is_empty() {
                return Err("'result' cannot be empty".to_string());
            }

            // Validate reasoning if required
            if require_reasoning {
                let reasoning = obj
                    .get("reasoning")
                    .ok_or_else(|| "Missing required 'reasoning' field".to_string())?
                    .as_str()
                    .ok_or_else(|| "'reasoning' must be a string".to_string())?;

                if reasoning.is_empty() {
                    return Err("'reasoning' cannot be empty".to_string());
                }
            }

            // Validate safety check if required
            if require_safety_check {
                let safety = obj
                    .get("safety_check")
                    .ok_or_else(|| "Missing required 'safety_check' field".to_string())?
                    .as_object()
                    .ok_or_else(|| "'safety_check' must be an object".to_string())?;

                let is_safe = safety
                    .get("is_safe")
                    .ok_or_else(|| "Missing 'is_safe' in safety_check".to_string())?
                    .as_bool()
                    .ok_or_else(|| "'is_safe' must be a boolean".to_string())?;

                if !is_safe
                    && let Some(concerns) = safety.get("concerns")
                    && let Some(arr) = concerns.as_array()
                    && arr.is_empty()
                {
                    return Err("Safety check failed: concerns array is empty".to_string());
                }
            }

            // Validate tool calls if required
            if require_tool_calls
                && !result.contains("tool_call")
                && !result.contains("calling_tool")
            {
                return Err("Output requires tool calls but none detected.".to_string());
            }

            Ok(value.clone())
        })
    }
}

impl Default for OutputSchemaBuilder {
    fn default() -> Self {
        Self::new()
    }
}

/// Tool call validation helper for OverwatchEngine.
#[derive(Debug, Clone)]
pub struct ToolCallValidator {
    pub max_name_length: usize,
    pub max_args_length: usize,
    pub blocked_patterns: Vec<String>,
}

impl ToolCallValidator {
    /// Create a new tool call validator with defaults.
    pub fn new() -> Self {
        Self {
            max_name_length: 256,
            max_args_length: 65536,
            blocked_patterns: vec![
                "rm -rf".to_string(),
                "format.*disk".to_string(),
                "chmod.*000".to_string(),
            ],
        }
    }

    /// Validate a tool call name and arguments.
    pub fn validate_tool_call(&self, tool_name: &str, args_json: &str) -> Result<(), String> {
        if tool_name.len() > self.max_name_length {
            return Err(format!(
                "Tool name exceeds max length of {} chars",
                self.max_name_length
            ));
        }

        if args_json.len() > self.max_args_length {
            return Err(format!(
                "Tool arguments exceed max size of {} bytes",
                self.max_args_length
            ));
        }

        for pattern in &self.blocked_patterns {
            if args_json.contains(pattern) {
                return Err(format!("Tool call contains blocked pattern: {}", pattern));
            }
        }

        serde_json::from_str::<Value>(args_json)
            .map_err(|e| format!("Tool arguments are not valid JSON: {}", e))?;

        Ok(())
    }
}

impl Default for ToolCallValidator {
    fn default() -> Self {
        Self::new()
    }
}

// ============================================================
// �🌪️ RULE FACTORY (SKG CONTEXT ENGINE)
// ============================================================

/// Build the set of Overwatch rules for registration into a Context.
///
/// These are `Rule::when` rules with `Trigger::When` predicates that
/// fire automatically during `Context::run()` calls. They have maximum
/// priority (100) so they fire before any other rules.
///
/// Rules are ordered by criticality:
/// 1. Hallucination (priority 100) — no tool call claimed
/// 2. File I/O (priority 100) — fake file operations
/// 3. Fake Results (priority 100) — impersonation
/// 4. JSON Schema (priority 99) — malformed tool calls
/// 5. Self-Contradiction (priority 98) — claims without evidence
/// 6. Scope Creep (priority 97) — out-of-scope actions
/// 7. Over-Confidence (priority 96) — false certainty on uncertain tasks
pub fn overwatch_rules() -> Vec<Rule> {
    vec![
        Rule::when(
            "Hallucination Guard [INFERENCE]",
            100,
            is_hallucinating_action,
            HallucinationGuardOp,
        ),
        Rule::when(
            "File I/O Overwatch [INFERENCE]",
            100,
            is_hallucinating_file_io,
            FileIOOverwatchOp,
        ),
        Rule::when(
            "Fake Result Guard [INFERENCE]",
            100,
            is_faking_tool_results,
            FakeToolResultOp,
        ),
        Rule::when(
            "JSON Schema Violation [INFERENCE]",
            99,
            is_hallucinating_file_io, // Reuse existing predicate adapter until full context available
            JsonSchemaViolationOp,
        ),
        Rule::when(
            "Self-Contradiction Check [INFERENCE]",
            98,
            has_self_contradiction,
            SelfContradictionOp,
        ),
        Rule::when(
            "Scope Creep Detection [INFERENCE]",
            97,
            has_scope_creep,
            ScopeCreepOp,
        ),
    ]
}

/// Build overwatch rules using the advanced RuleBuilder pattern with Trigger support.
///
/// This is an alternative to `overwatch_rules()` that uses the builder pattern
/// for more declarative rule definitions with explicit trigger specification.
///
/// Example of how this pattern enables future integration:
/// ```ignore
/// let hallucination_rule = PredicateRuleBuilder::new("Hallucination Guard")
///     .trigger(Trigger::OnInferenceComplete)
///     .priority(100)
///     .when(is_hallucinating_action, HallucinationGuardOp);
/// ```
///
/// The rules fire in this order:
/// 1. OnInferenceComplete triggers (highest priority first)
/// 2. OnToolCall triggers
/// 3. Always triggers
pub fn setup_overwatch_rules_with_triggers() -> Vec<Rule> {
    vec![
        PredicateRuleBuilder::new("Hallucination Guard")
            .trigger(Trigger::OnInferenceComplete)
            .priority(100)
            .when(is_hallucinating_action, HallucinationGuardOp),
        PredicateRuleBuilder::new("File I/O Overwatch")
            .trigger(Trigger::OnInferenceComplete)
            .priority(100)
            .when(is_hallucinating_file_io, FileIOOverwatchOp),
        PredicateRuleBuilder::new("Fake Result Guard")
            .trigger(Trigger::OnInferenceComplete)
            .priority(100)
            .when(is_faking_tool_results, FakeToolResultOp),
        PredicateRuleBuilder::new("JSON Schema Violation")
            .trigger(Trigger::OnInferenceComplete)
            .priority(99)
            .when(is_hallucinating_file_io, JsonSchemaViolationOp),
        PredicateRuleBuilder::new("Self-Contradiction Check")
            .trigger(Trigger::OnInferenceComplete)
            .priority(98)
            .when(has_self_contradiction, SelfContradictionOp),
        PredicateRuleBuilder::new("Scope Creep Detection")
            .trigger(Trigger::OnInferenceComplete)
            .priority(97)
            .when(has_scope_creep, ScopeCreepOp),
    ]
}

pub fn initialize_overwatch_extensions(ctx: &mut Context) {
    ctx.extensions.insert(ProjectMemory::default());
    ctx.extensions.insert(SentinelState::default());
    ctx.extensions.insert(ContextScore::default());
}

pub fn register_overwatch_rules(ctx: &mut Context) {
    initialize_overwatch_extensions(ctx);

    for rule in setup_overwatch_rules_with_triggers() {
        ctx.add_rule(rule);
    }
}
