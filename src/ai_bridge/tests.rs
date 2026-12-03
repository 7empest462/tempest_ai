use super::serialization::serialize_chat_messages;
use super::*;
use ollama_rs::generation::chat::{ChatMessage, MessageRole};
use ollama_rs::generation::tools::{ToolCall, ToolCallFunction};

#[test]
fn test_serialize_chat_messages_preserves_ids_and_aligns() {
    let raw_history = Arc::new(Mutex::new(Vec::new()));

    let mut messages = vec![
        ChatMessage::new(MessageRole::System, "Initial System Prompt".to_string()),
        ChatMessage::new(MessageRole::User, "Hello".to_string()),
    ];

    let serialized = serialize_chat_messages(&messages, &raw_history, true);
    assert_eq!(serialized.len(), 2);
    assert_eq!(serialized[0]["role"], "system");
    assert_eq!(serialized[0]["content"], "Initial System Prompt");
    assert_eq!(serialized[1]["role"], "user");
    assert_eq!(serialized[1]["content"], "Hello");

    let original_call_id = "gemini_call_abc123";
    {
        let mut raw_hist = raw_history.lock();
        raw_hist.push(serde_json::json!({
            "role": "assistant",
            "content": null,
            "tool_calls": [
                {
                    "id": original_call_id,
                    "type": "function",
                    "function": {
                        "name": "run_command",
                        "arguments": "{\"command\":\"ls\"}"
                    },
                    "extra_content": {
                        "google": {
                            "thought_signature": "cryptosig456"
                        }
                    }
                }
            ]
        }));
    }

    let mut assistant_msg = ChatMessage::new(MessageRole::Assistant, "".to_string());
    assistant_msg.tool_calls = vec![ToolCall {
        function: ToolCallFunction {
            name: "run_command".to_string(),
            arguments: serde_json::json!({"command":"ls"}),
        },
    }];
    messages.push(assistant_msg);

    let tool_obs = ChatMessage::new(
        MessageRole::System,
        "=== SYSTEM OBSERVATION ===\nTool: run_command\nOutput: file1.txt".to_string(),
    );
    messages.push(tool_obs);

    messages[0].content = "Updated System Prompt with Runway Report".to_string();

    let serialized = serialize_chat_messages(&messages, &raw_history, true);
    assert_eq!(serialized.len(), 4);

    assert_eq!(serialized[0]["role"], "system");
    assert_eq!(
        serialized[0]["content"],
        "Updated System Prompt with Runway Report"
    );
    assert_eq!(serialized[1]["role"], "user");
    assert_eq!(serialized[2]["role"], "assistant");
    assert_eq!(serialized[2]["tool_calls"][0]["id"], original_call_id);
    assert_eq!(
        serialized[2]["tool_calls"][0]["extra_content"]["google"]["thought_signature"],
        "cryptosig456"
    );
    assert_eq!(serialized[3]["role"], "tool");
    assert_eq!(serialized[3]["tool_call_id"], original_call_id);
    assert_eq!(serialized[3]["name"], "run_command");
    assert!(
        serialized[3]["content"]
            .as_str()
            .unwrap()
            .contains("file1.txt")
    );

    messages.remove(0);
    messages.remove(0);
    let compacted_serialized = serialize_chat_messages(&messages, &raw_history, true);

    assert_eq!(compacted_serialized.len(), 2);
    assert_eq!(compacted_serialized[0]["role"], "assistant");
    assert_eq!(
        compacted_serialized[0]["tool_calls"][0]["id"],
        original_call_id
    );
    assert_eq!(compacted_serialized[1]["role"], "tool");
    assert_eq!(compacted_serialized[1]["tool_call_id"], original_call_id);
}

#[test]
fn test_serialize_chat_messages_demangles_tool_names() {
    let raw_history = Arc::new(Mutex::new(Vec::new()));

    let messages = vec![
        ChatMessage::new(MessageRole::System, "System Prompt".to_string()),
        ChatMessage::new(MessageRole::User, "Hello".to_string()),
        {
            let mut assistant_msg = ChatMessage::new(MessageRole::Assistant, "".to_string());
            assistant_msg.tool_calls = vec![ToolCall {
                function: ToolCallFunction {
                    name: "__idx_0__read_file".to_string(),
                    arguments: serde_json::json!({"path":"foo.txt"}),
                },
            }];
            assistant_msg
        },
    ];

    let serialized = serialize_chat_messages(&messages, &raw_history, true);
    assert_eq!(serialized.len(), 3);
    assert_eq!(serialized[2]["role"], "assistant");
    assert_eq!(
        serialized[2]["tool_calls"][0]["function"]["name"],
        "read_file"
    );
}

#[test]
fn test_serialize_chat_messages_with_injected_contexts() {
    let raw_history = Arc::new(Mutex::new(Vec::new()));

    let messages_turn1 = vec![
        ChatMessage::new(MessageRole::System, "Initial System Prompt".to_string()),
        ChatMessage::new(
            MessageRole::System,
            "### [RETRIEVED HISTORICAL CONTEXT]\nSome memory".to_string(),
        ),
        ChatMessage::new(
            MessageRole::User,
            "### [EDITOR GROUND TRUTH] ###\ncode\n### [END EDITOR CONTEXT] ###\n\n [USER] Hello"
                .to_string(),
        ),
    ];

    let serialized_turn1 = serialize_chat_messages(&messages_turn1, &raw_history, true);
    assert_eq!(serialized_turn1.len(), 3);
    assert_eq!(serialized_turn1[1]["role"], "system");
    assert_eq!(serialized_turn1[2]["role"], "user");

    {
        let mut raw_hist = raw_history.lock();
        raw_hist.push(serde_json::json!({
            "role": "assistant",
            "content": "Hi there",
        }));
    }

    let messages_turn2 = vec![
        ChatMessage::new(MessageRole::System, "Initial System Prompt".to_string()),
        ChatMessage::new(MessageRole::User, "Hello".to_string()),
        ChatMessage::new(MessageRole::Assistant, "Hi there".to_string()),
        ChatMessage::new(MessageRole::User, "How are you?".to_string()),
    ];

    let serialized_turn2 = serialize_chat_messages(&messages_turn2, &raw_history, true);

    assert_eq!(serialized_turn2.len(), 5);
    assert_eq!(serialized_turn2[3]["role"], "assistant");
    assert_eq!(serialized_turn2[3]["content"], "Hi there");
    assert_eq!(serialized_turn2[4]["role"], "user");
    assert_eq!(serialized_turn2[4]["content"], "How are you?");
}

#[test]
fn test_mlx_provider_url() {
    let provider_default = ModelProvider::MLX { base_url: None };
    let bridge_default =
        TempestAiBridge::new(provider_default, vec!["mlx-model".to_string()]).unwrap();
    assert_eq!(bridge_default.base_url, "http://localhost:8000/v1");

    let provider_custom = ModelProvider::MLX {
        base_url: Some("http://127.0.0.1:8080/v1".to_string()),
    };
    let bridge_custom =
        TempestAiBridge::new(provider_custom, vec!["mlx-model".to_string()]).unwrap();
    assert_eq!(bridge_custom.base_url, "http://127.0.0.1:8080/v1");
}

#[test]
fn test_gemini_thought_signature_fallback_and_non_gemini_isolation() {
    let mut assistant_msg = ChatMessage::new(MessageRole::Assistant, "".to_string());
    assistant_msg.tool_calls = vec![ToolCall {
        function: ToolCallFunction {
            name: "run_command".to_string(),
            arguments: serde_json::json!({"command": "rust-doctor"}),
        },
    }];
    let messages = vec![
        ChatMessage::new(MessageRole::User, "run rust-doctor".to_string()),
        assistant_msg,
    ];

    // Gemini gets the official skip_thought_signature_validator sentinel
    let gemini_hist = Arc::new(Mutex::new(Vec::new()));
    let gemini_serialized = serialize_chat_messages(&messages, &gemini_hist, true);
    assert_eq!(
        gemini_serialized[1]["tool_calls"][0]["extra_content"]["google"]["thought_signature"],
        "skip_thought_signature_validator"
    );

    // Non-Gemini providers do not get Gemini-only extra_content injected
    let openai_hist = Arc::new(Mutex::new(Vec::new()));
    let openai_serialized = serialize_chat_messages(&messages, &openai_hist, false);
    assert!(openai_serialized[1]["tool_calls"][0].get("extra_content").is_none());
}

#[test]
fn test_mid_conversation_system_nudge_promoted_to_user_turn() {
    let raw_history = Arc::new(Mutex::new(Vec::new()));
    let messages = vec![
        ChatMessage::new(MessageRole::System, "System prompt".to_string()),
        ChatMessage::new(MessageRole::User, "Run rust-doctor".to_string()),
        ChatMessage::new(MessageRole::Assistant, "Score: 95/100".to_string()),
        ChatMessage::new(
            MessageRole::System,
            "⚠️ [SILENT FAILURE]: Finish the task.".to_string(),
        ),
    ];

    let serialized = serialize_chat_messages(&messages, &raw_history, true);
    assert_eq!(serialized[0]["role"], "system");
    assert_eq!(serialized[1]["role"], "user");
    assert_eq!(serialized[2]["role"], "assistant");
    // Mid-conversation system nudge must be promoted to user so Gemini/Anthropic
    // do not reject the request as ending with a model turn.
    assert_eq!(serialized[3]["role"], "user");
}
