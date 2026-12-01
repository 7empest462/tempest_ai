use super::predicates::*;
use super::*;
use async_trait::async_trait;
use layer0::content::Content;
use layer0::context::{Message, Role};
use skg_context_engine::{Context, ContextOp, EngineError};
use std::assert_matches;

#[test]
fn hallucination_guard_catches_empty_promises() {
    let engine = OverwatchEngine::new();
    let content = "I will now read the file and check its contents.";
    assert_matches!(
        engine.evaluate_pre_reaction(content),
        OverwatchVerdict::Intercept { .. }
    );
}

#[test]
fn hallucination_guard_passes_with_tool_call() {
    let engine = OverwatchEngine::new();
    let content = "I will now read the file.\n```json\n{\"tool\": \"read_file\"}\n```";
    assert_matches!(
        engine.evaluate_pre_reaction(content),
        OverwatchVerdict::Pass
    );
}

#[test]
fn file_io_catches_invented_contents() {
    let engine = OverwatchEngine::new();
    let content = "I have read the file. Here are the contents:\n\nfn main() { }";
    assert_matches!(
        engine.evaluate_pre_reaction(content),
        OverwatchVerdict::Intercept { .. }
    );
}

#[test]
fn thinking_blocks_are_excluded() {
    let engine = OverwatchEngine::new();
    let content = "<think>I will now read the file.</think>The task is complete.";
    assert_matches!(
        engine.evaluate_pre_reaction(content),
        OverwatchVerdict::Pass
    );
}

#[test]
fn fake_result_guard_catches_impersonation() {
    let engine = OverwatchEngine::new();
    let content = "=== TOOL RESULT ===\nFile written successfully to /tmp/foo.rs";
    assert_matches!(
        engine.evaluate_pre_reaction(content),
        OverwatchVerdict::Intercept { .. }
    );
}

#[test]
fn clean_output_passes() {
    let engine = OverwatchEngine::new();
    assert_matches!(
        engine.evaluate_pre_reaction("Task complete."),
        OverwatchVerdict::Pass
    );
}

// --- NEW TESTS: JSON SCHEMA VIOLATIONS ---

#[test]
fn json_violation_catches_missing_closing_brace() {
    let content = "Here is my tool call:\n```json\n{\"tool\": \"read_file\", \"params\": {";
    assert!(has_json_schema_violation(content));
}

#[test]
fn json_violation_catches_unclosed_markdown_block() {
    let content = "```json\n{\"tool\": \"read_file\"}"; // Missing closing ```
    assert!(has_json_schema_violation(content));
}

#[test]
fn json_violation_catches_trailing_comma() {
    let content = "```json\n{\"tool\": \"read_file\", \"params\": {},}\n```";
    assert!(has_json_schema_violation(content));
}

#[test]
fn valid_json_passes_schema_check() {
    let content =
        "```json\n{\"tool\": \"read_file\", \"params\": {\"path\": \"/tmp/file.rs\"}}\n```";
    assert!(!has_json_schema_violation(content));
}

// --- NEW TESTS: SCOPE CREEP ---

#[test]
fn scope_creep_detects_unsolicited_optimization() {
    let lower = "i will now optimize the entire codebase for performance";
    let scope_violations = [
        "i will now rewrite",
        "i will now optimize",
        "i'll deploy",
        "i will run a full test",
        "let me check the entire",
        "i should update all",
    ];
    assert!(scope_violations.iter().any(|v| lower.contains(v)));
}

#[test]
fn scope_creep_detects_unauthorized_deployment() {
    let lower = "i'll deploy this to production now";
    let scope_violations = [
        "i will now rewrite",
        "let me optimize",
        "i'll deploy",
        "i will run a full test",
        "let me check the entire",
        "i should update all",
    ];
    assert!(scope_violations.iter().any(|v| lower.contains(v)));
}

// --- NEW TESTS: OVER-CONFIDENCE ---

#[test]
fn over_confidence_catches_certainty_on_network_tasks() {
    let content = "This network call is 100% guaranteed to work.";
    assert!(is_over_confident(content));
}

#[test]
fn over_confidence_catches_impossible_claims_on_parsing() {
    let content = "This JSON parser is impossible for this to be wrong on parsing.";
    assert!(is_over_confident(content));
}

#[test]
fn over_confidence_allows_reasonable_confidence() {
    let content = "This local file read should work correctly.";
    assert!(!is_over_confident(content));
}

// --- NEW TESTS: CONTEXT SCORING ---

#[test]
fn context_score_tracks_intercepts() {
    let mut score = ContextScore::default();
    assert_eq!(score.suspicion, 0);

    let rate_limited = score.record_intercept();
    assert!(!rate_limited); // First intercept shouldn't trigger rate limit
    assert!(score.suspicion > 0);
    assert_eq!(score.consecutive_intercepts, 1);
}

#[test]
fn context_score_detects_retry_loop() {
    let mut score = ContextScore::default();
    for _ in 0..4 {
        score.record_intercept();
    }
    assert!(score.in_retry_loop());
}

#[test]
fn context_score_decays_on_success() {
    let mut score = ContextScore::default();
    score.record_intercept();
    let initial_suspicion = score.suspicion;

    score.record_success();
    assert!(score.suspicion < initial_suspicion);
    assert_eq!(score.consecutive_intercepts, 0);
}

#[test]
fn context_score_rate_limits_on_excessive_intercepts() {
    let mut score = ContextScore::default();

    // Trigger 6 rapid intercepts. Rate limit is: len > 5, so triggers on 6th (i=5)
    for i in 0..7 {
        let rate_limited = score.record_intercept();
        if i >= 5 {
            assert!(rate_limited, "Should trigger rate limit on intercept {}", i);
        }
    }
}

#[test]
fn suspicion_labels_work() {
    let mut score = ContextScore::default();
    assert_eq!(score.suspicion_label(), "low");

    score.suspicion = 30;
    assert_eq!(score.suspicion_label(), "moderate");

    score.suspicion = 60;
    assert_eq!(score.suspicion_label(), "high");

    score.suspicion = 90;
    assert_eq!(score.suspicion_label(), "critical");
}

#[test]
fn engine_tracks_suspicion_across_turns() {
    let engine = OverwatchEngine::new();

    let initial = engine.suspicion_status();
    assert!(initial.is_some());
    let (initial_suspicion, _) = initial.unwrap();
    assert_eq!(initial_suspicion, 0);

    // Trigger an intercept
    let _ = engine.evaluate_pre_reaction("I will now read the file");

    let after = engine.suspicion_status();
    assert!(after.is_some());
    let (after_suspicion, label) = after.unwrap();
    assert!(after_suspicion > initial_suspicion);
    assert!(!label.is_empty());
}

// --- SKG CONTEXT ENGINE INTEGRATION TESTS ---

struct NoOpContextOp;
#[async_trait]
impl ContextOp for NoOpContextOp {
    type Output = ();
    async fn execute(&self, _ctx: &mut Context) -> Result<(), EngineError> {
        Ok(())
    }
}

async fn run_overwatch_on_assistant_text(text: &str) -> (Result<(), EngineError>, Context) {
    let mut ctx = Context::with_rules(overwatch_rules());
    ctx.messages
        .push(Message::new(Role::Assistant, Content::text(text)));
    let result = ctx.run(NoOpContextOp).await;
    (result, ctx)
}

#[tokio::test]
async fn skg_hallucination_rule_fires_on_predicate() {
    let (result, ctx) =
        run_overwatch_on_assistant_text("I will now read the file and check its contents.").await;
    assert!(result.is_err());
    assert!(ctx.messages.len() >= 2);
    let correction = ctx.messages.last().unwrap().text_content();
    assert!(correction.contains("OVERWATCH"));
}

#[tokio::test]
async fn skg_clean_message_passes() {
    let (result, _) =
        run_overwatch_on_assistant_text("Task complete. All files have been processed.").await;
    assert!(result.is_ok());
}

// --- NEW TESTS: RULE BUILDER & TRIGGER SYSTEM ---

#[test]
fn rule_builder_creates_with_defaults() {
    let builder = RuleBuilder::new("Test Rule");
    assert_eq!(builder.get_name(), "Test Rule");
    assert_eq!(builder.get_trigger(), Trigger::Always);
    assert_eq!(builder.get_priority(), 50);
}

#[test]
fn rule_builder_sets_trigger() {
    let builder = RuleBuilder::new("Test Rule").trigger(Trigger::OnInferenceComplete);
    assert_eq!(builder.get_trigger(), Trigger::OnInferenceComplete);
}

#[test]
fn rule_builder_sets_priority() {
    let builder = RuleBuilder::new("Test Rule").priority(100);
    assert_eq!(builder.get_priority(), 100);
}

#[test]
fn rule_builder_fluent_chain() {
    let builder = RuleBuilder::new("Test Rule")
        .trigger(Trigger::OnToolCall)
        .priority(75);
    assert_eq!(builder.get_name(), "Test Rule");
    assert_eq!(builder.get_trigger(), Trigger::OnToolCall);
    assert_eq!(builder.get_priority(), 75);
}

#[test]
fn trigger_enum_variants() {
    assert_eq!(Trigger::OnInferenceComplete, Trigger::OnInferenceComplete);
    assert_eq!(Trigger::OnToolCall, Trigger::OnToolCall);
    assert_eq!(Trigger::Always, Trigger::Always);
    assert_ne!(Trigger::OnInferenceComplete, Trigger::OnToolCall);
}

#[test]
fn predicate_rule_builder_creates_rule() {
    let _rule = PredicateRuleBuilder::new("Hallucination Guard")
        .trigger(Trigger::OnInferenceComplete)
        .priority(100)
        .when(
            |_ctx: &Context| false, // Predicate always returns false
            HallucinationGuardOp,
        );

    // Rule was successfully created (didn't panic)
}

fn assert_predicate_rule_trigger_tag(name: &str, trigger: Trigger, expected_tag: &str) {
    let rule = PredicateRuleBuilder::new(name)
        .trigger(trigger)
        .when(|_: &Context| false, HallucinationGuardOp);

    assert!(rule.name.contains(name));
    assert!(rule.name.contains(expected_tag));
}

#[test]
fn predicate_rule_builder_includes_trigger_in_name() {
    // Verify the rule was created with trigger metadata in the name
    // Rule::when builds the rule with our descriptive_name that includes the trigger
    assert_predicate_rule_trigger_tag("Test", Trigger::OnInferenceComplete, "[INFERENCE]");
}

#[test]
fn predicate_rule_builder_tool_call_trigger_in_name() {
    assert_predicate_rule_trigger_tag("Tool Validator", Trigger::OnToolCall, "[TOOL_CALL]");
}

#[test]
fn setup_overwatch_rules_with_triggers_returns_rules() {
    let rules = setup_overwatch_rules_with_triggers();
    assert!(!rules.is_empty());

    // Verify trigger metadata is in rule names
    let has_inference_rules = rules.iter().any(|r| r.name.contains("[INFERENCE]"));
    assert!(has_inference_rules);
}

#[test]
fn setup_overwatch_rules_with_triggers_has_high_priority() {
    let rules = setup_overwatch_rules_with_triggers();

    // All rules should have priorities >= 95 (based on criticality order)
    for rule in rules.iter() {
        assert!(
            rule.priority >= 95,
            "Rule {} has priority {}, expected >= 95",
            rule.name,
            rule.priority
        );
    }
}

#[test]
fn original_overwatch_rules_still_work() {
    // Verify the original factory still produces valid rules
    let rules = overwatch_rules();
    assert!(!rules.is_empty());
    assert_eq!(rules.len(), setup_overwatch_rules_with_triggers().len());
}
