use super::*;
use serde_json::json;
use skg_context_engine::OutputSchema;
use std::assert_matches;

// --- NEW TESTS: STRUCTURED OUTPUT VALIDATION ---

#[test]
fn output_schema_builder_creates_with_defaults() {
    let builder = OutputSchemaBuilder::new();
    assert!(!builder.require_tool_calls);
    assert!(!builder.require_reasoning);
    assert!(!builder.require_safety_check);
    assert_eq!(builder.max_retries, 3);
}

#[test]
fn output_schema_builder_with_tool_calls() {
    let builder = OutputSchemaBuilder::new().with_tool_calls();
    assert!(builder.require_tool_calls);
}

#[test]
fn output_schema_builder_with_reasoning() {
    let builder = OutputSchemaBuilder::new().with_reasoning();
    assert!(builder.require_reasoning);
}

#[test]
fn output_schema_builder_with_safety_check() {
    let builder = OutputSchemaBuilder::new().with_safety_check();
    assert!(builder.require_safety_check);
}

#[test]
fn output_schema_builder_fluent_chain() {
    let builder = OutputSchemaBuilder::new()
        .with_tool_calls()
        .with_reasoning()
        .with_safety_check()
        .max_retries(5);

    assert!(builder.require_tool_calls);
    assert!(builder.require_reasoning);
    assert!(builder.require_safety_check);
    assert_eq!(builder.max_retries, 5);
}

#[test]
fn output_schema_builder_builds_schema() {
    let schema = OutputSchemaBuilder::new()
        .with_tool_calls()
        .with_reasoning()
        .build();

    // Verify schema was created
    assert!(!schema.schema.is_null());
}

#[test]
fn output_schema_validates_valid_result() {
    let schema = OutputSchemaBuilder::new().build();

    let valid = json!({
        "result": "Task completed successfully"
    });

    let result = schema.validate(&valid);
    assert!(result.is_ok());
}

fn assert_default_schema_rejects_field(field: &str, value: &str, expected_err: &str) {
    let schema = OutputSchemaBuilder::new().build();
    let invalid = json!({ field: value });
    let result = schema.validate(&invalid);
    assert!(result.is_err());
    assert!(result.unwrap_err().contains(expected_err));
}

fn schema_with_flags(require_reasoning: bool, require_safety_check: bool) -> OutputSchema {
    let mut builder = OutputSchemaBuilder::new();
    if require_reasoning {
        builder = builder.with_reasoning();
    }
    if require_safety_check {
        builder = builder.with_safety_check();
    }
    builder.build()
}

#[test]
fn output_schema_rejects_missing_result() {
    assert_default_schema_rejects_field("other_field", "value", "result");
}

#[test]
fn output_schema_rejects_empty_result() {
    assert_default_schema_rejects_field("result", "", "empty");
}

#[test]
fn output_schema_validates_with_reasoning() {
    let schema = schema_with_flags(true, false);
    let valid = json!({
        "result": "Task completed",
        "reasoning": "Step 1: analyzed, Step 2: decided"
    });
    assert!(schema.validate(&valid).is_ok());
}

#[test]
fn output_schema_requires_reasoning_when_specified() {
    let schema = schema_with_flags(true, false);
    let invalid = json!({ "result": "Task completed" });
    let err = schema.validate(&invalid).unwrap_err();
    assert!(err.contains("reasoning"));
}

#[test]
fn output_schema_validates_with_safety_check() {
    let schema = schema_with_flags(false, true);
    let valid = json!({
        "result": "Task completed",
        "safety_check": {
            "is_safe": true,
            "concerns": []
        }
    });
    assert!(schema.validate(&valid).is_ok());
}

#[test]
fn output_schema_rejects_missing_safety_check() {
    let schema = schema_with_flags(false, true);
    let invalid = json!({ "result": "Task completed" });
    assert!(schema.validate(&invalid).is_err());
}

#[test]
fn tool_call_validator_creates_with_defaults() {
    let validator = ToolCallValidator::new();
    assert_eq!(validator.max_name_length, 256);
    assert_eq!(validator.max_args_length, 65536);
    assert!(!validator.blocked_patterns.is_empty());
}

fn validate_call_with_defaults(tool_name: &str, args: &str) -> bool {
    ToolCallValidator::new()
        .validate_tool_call(tool_name, args)
        .is_ok()
}

fn repeated_content_call_valid(len: usize) -> bool {
    let json_args = format!(r#"{{"content": "{}"}}"#, "x".repeat(len));
    validate_call_with_defaults("write_file", &json_args)
}

#[test]
fn tool_call_validator_accepts_valid_tool_call() {
    assert!(validate_call_with_defaults(
        "read_file",
        r#"{"path": "/tmp/test.txt"}"#
    ));
}

#[test]
fn tool_call_validator_rejects_long_tool_name() {
    let long_name = "a".repeat(300);
    assert!(!validate_call_with_defaults(
        &long_name,
        r#"{"path": "/tmp/test.txt"}"#
    ));
}

#[test]
fn tool_call_validator_rejects_invalid_json() {
    assert!(!validate_call_with_defaults(
        "read_file",
        r#"{"path": invalid json"#
    ));
}

#[test]
fn tool_call_validator_rejects_blocked_patterns() {
    assert!(!validate_call_with_defaults(
        "dangerous_op",
        r#"{"cmd": "rm -rf /"}"#
    ));
}

#[test]
fn tool_call_validator_accepts_large_but_valid_args() {
    assert!(repeated_content_call_valid(1000));
}

#[test]
fn tool_call_validator_rejects_oversized_args() {
    assert!(!repeated_content_call_valid(100000)); // 100KB
}

#[test]
fn output_schema_builder_default() {
    let builder = OutputSchemaBuilder::default();
    assert!(!builder.require_tool_calls);
    assert!(!builder.require_reasoning);
    assert!(!builder.require_safety_check);
}

#[test]
fn tool_call_validator_default() {
    let validator = ToolCallValidator::default();
    assert_eq!(validator.max_name_length, 256);
}

fn assert_single_effect_verdict(
    overwatch: &OverwatchEngine,
    effect: crate::effects::TempestEffect,
    user_intent: Option<&str>,
    expect_pass: bool,
) {
    let verdict = overwatch.validate_effects(&[effect], user_intent);
    if expect_pass {
        assert_matches!(verdict, OverwatchVerdict::Pass);
    } else {
        assert_matches!(verdict, OverwatchVerdict::Intercept { .. });
    }
}

#[test]
fn test_validate_effects_catches_dangerous_commands() {
    let overwatch = OverwatchEngine::new();
    assert_single_effect_verdict(
        &overwatch,
        crate::effects::TempestEffect::RunCommand {
            command: "cargo test".to_string(),
            cwd: ".".to_string(),
        },
        None,
        true,
    );
    assert_single_effect_verdict(
        &overwatch,
        crate::effects::TempestEffect::RunCommand {
            command: "rm -rf src/".to_string(),
            cwd: ".".to_string(),
        },
        None,
        false,
    );
}

#[test]
fn test_validate_effects_catches_suspicious_writes() {
    let overwatch = OverwatchEngine::new();
    for filename in ["Cargo.toml", "config.toml"] {
        let write = crate::effects::TempestEffect::WriteFile {
            path: filename.to_string(),
            content: "small content".to_string(),
            force_overwrite: false,
        };
        // Without user intent, it should be intercepted
        assert_single_effect_verdict(&overwatch, write.clone(), Some("hello"), false);
        // With user intent, it should pass
        let intent = format!("create {filename} hello world");
        assert_single_effect_verdict(&overwatch, write, Some(&intent), true);
    }
}

#[test]
fn test_repair_json_str() {
    let malformed =
        r#"{"tool":"run_command","arguments":{"command":"grep -rn "Initiate Meltdown" /path/"}}"#;
    let repaired = repair_json_str(malformed);
    assert_eq!(
        repaired,
        r#"{"tool":"run_command","arguments":{"command":"grep -rn \"Initiate Meltdown\" /path/"}}"#
    );
    assert!(serde_json::from_str::<serde_json::Value>(&repaired).is_ok());

    let already_escaped =
        r#"{"tool":"run_command","arguments":{"command":"grep -rn \"Initiate Meltdown\" /path/"}}"#;
    let repaired_escaped = repair_json_str(already_escaped);
    assert_eq!(repaired_escaped, already_escaped);
    assert!(serde_json::from_str::<serde_json::Value>(&repaired_escaped).is_ok());
}

#[test]
fn test_escape_json_control_chars() {
    // Raw newline in string value
    let input_raw_nl = "{\n  \"content\": \"line 1\nline 2\"\n}";
    let escaped = escape_json_control_chars(input_raw_nl);
    assert_eq!(escaped, "{\n  \"content\": \"line 1\\nline 2\"\n}");
    assert!(serde_json::from_str::<serde_json::Value>(&escaped).is_ok());

    // Already escaped newlines should not be doubled
    let input_escaped = "{\n  \"content\": \"line 1\\nline 2\"\n}";
    let escaped_escaped = escape_json_control_chars(input_escaped);
    assert_eq!(escaped_escaped, input_escaped);
    assert!(serde_json::from_str::<serde_json::Value>(&escaped_escaped).is_ok());

    // Mixed content
    let input_mixed = "{\n  \"content\": \"line 1\nline 2\\nline 3\"\n}";
    let escaped_mixed = escape_json_control_chars(input_mixed);
    assert_eq!(
        escaped_mixed,
        "{\n  \"content\": \"line 1\\nline 2\\nline 3\"\n}"
    );
    assert!(serde_json::from_str::<serde_json::Value>(&escaped_mixed).is_ok());
}
