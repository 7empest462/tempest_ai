// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use super::*;
use parking_lot::Mutex;
use std::sync::Arc;

#[tokio::test]
async fn test_agent_new() {
    let memory_store = Arc::new(Mutex::new(
        crate::memory::MemoryStore::new("test-passphrase".to_string()).unwrap(),
    ));
    let agent = Agent::new(
        crate::inference::AgentMode::Ollama,
        "test-model".to_string(),
        "Q4_K_M".to_string(),
        "test-prompt".to_string(),
        "/tmp/tempest_test_history.json".to_string(),
        "test-session-id".to_string(),
        memory_store,
        "test-sub-model".to_string(),
        "test-embedding-model".to_string(),
        Arc::new(Mutex::new(None)),
        AgentConfig {
            planner_model: None,
            executor_model: None,
            verifier_model: None,
            mlx_presets: std::collections::HashMap::new(),
            temp_planning: 0.05,
            temp_execution: 0.25,
            top_p_planning: 0.95,
            top_p_execution: 0.92,
            repeat_penalty_planning: 1.18,
            repeat_penalty_execution: 1.12,
            ctx_planning: 16384,
            ctx_execution: 32768,
            mlx_temp_planning: None,
            mlx_temp_execution: None,
            mlx_top_p_planning: None,
            mlx_top_p_execution: None,
            mlx_repeat_penalty_planning: None,
            mlx_repeat_penalty_execution: None,
            paged_attn: false,
            planning_enabled: true,
            lmstudio_url: None,
            pa_memory_mb: None,
            vram_time_sharing: false,
            ollama_remote: None,
            tool_engine: "legacy".to_string(),
            ..Default::default()
        },
    )
    .await;
    assert!(agent.is_ok());
    let agent = agent.unwrap();
    assert_eq!(agent.sub_agent_model, "test-sub-model");
    assert!(agent.tool_registry.is_empty());
    assert!(!agent.tools.is_empty());
    assert!(!agent.tool_rag_index.read().await.all_tools().is_empty());
}

#[tokio::test]
async fn test_vram_time_sharing_and_prompts() {
    let memory_store = Arc::new(Mutex::new(
        crate::memory::MemoryStore::new("test-passphrase".to_string()).unwrap(),
    ));
    let agent = Agent::new(
        crate::inference::AgentMode::Ollama,
        "qwen2.5-coder:7b".to_string(),
        "Q4_K_M".to_string(),
        "test-prompt".to_string(),
        "/tmp/tempest_test_history_sharing.json".to_string(),
        "test-session-id-2".to_string(),
        memory_store,
        "test-sub-model".to_string(),
        "test-embedding-model".to_string(),
        Arc::new(Mutex::new(None)),
        AgentConfig {
            planner_model: Some("deepseek-r1:8b".to_string()),
            executor_model: Some("qwen2.5-coder:7b".to_string()),
            verifier_model: Some("deepseek-r1:8b".to_string()),
            mlx_presets: std::collections::HashMap::new(),
            temp_planning: 0.05,
            temp_execution: 0.25,
            top_p_planning: 0.95,
            top_p_execution: 0.92,
            repeat_penalty_planning: 1.18,
            repeat_penalty_execution: 1.12,
            ctx_planning: 16384,
            ctx_execution: 32768,
            mlx_temp_planning: None,
            mlx_temp_execution: None,
            mlx_top_p_planning: None,
            mlx_top_p_execution: None,
            mlx_repeat_penalty_planning: None,
            mlx_repeat_penalty_execution: None,
            paged_attn: false,
            planning_enabled: true,
            lmstudio_url: None,
            pa_memory_mb: None,
            vram_time_sharing: true,
            ollama_remote: None,
            tool_engine: "legacy".to_string(),
            ..Default::default()
        },
    )
    .await
    .unwrap();

    assert!(agent.vram_time_sharing);

    let planning_prompt = agent.build_system_prompt(AgentPhase::Planning, "qwen2.5-coder:7b");
    assert!(planning_prompt.contains("CURRENT OPERATIONAL PHASE: PLANNING"));

    let execution_prompt = agent.build_system_prompt(AgentPhase::Execution, "qwen2.5-coder:7b");
    assert!(execution_prompt.contains("CURRENT OPERATIONAL PHASE: EXECUTION"));

    let testing_prompt = agent.build_system_prompt(AgentPhase::Testing, "qwen2.5-coder:7b");
    assert!(testing_prompt.contains("CURRENT OPERATIONAL PHASE: TESTING"));
}

#[tokio::test]
async fn test_extract_tool_calls_with_comments() {
    let memory_store = Arc::new(Mutex::new(
        crate::memory::MemoryStore::new("test-passphrase".to_string()).unwrap(),
    ));
    let agent = Agent::new(
        crate::inference::AgentMode::Ollama,
        "test-model".to_string(),
        "Q4_K_M".to_string(),
        "test-prompt".to_string(),
        "/tmp/tempest_test_extract_comments.json".to_string(),
        "test-session-id-3".to_string(),
        memory_store,
        "test-sub-model".to_string(),
        "test-embedding-model".to_string(),
        Arc::new(Mutex::new(None)),
        AgentConfig {
            planner_model: None,
            executor_model: None,
            verifier_model: None,
            mlx_presets: std::collections::HashMap::new(),
            temp_planning: 0.05,
            temp_execution: 0.25,
            top_p_planning: 0.95,
            top_p_execution: 0.92,
            repeat_penalty_planning: 1.18,
            repeat_penalty_execution: 1.12,
            ctx_planning: 16384,
            ctx_execution: 32768,
            mlx_temp_planning: None,
            mlx_temp_execution: None,
            mlx_top_p_planning: None,
            mlx_top_p_execution: None,
            mlx_repeat_penalty_planning: None,
            mlx_repeat_penalty_execution: None,
            paged_attn: false,
            planning_enabled: true,
            lmstudio_url: None,
            pa_memory_mb: None,
            vram_time_sharing: false,
            ollama_remote: None,
            tool_engine: "legacy".to_string(),
            ..Default::default()
        },
    )
    .await
    .unwrap();

    // 1. Raw text comment-based tool call (Brace-counting fallback)
    let raw_content = "Please run this:\n// Tool: read_file\n{\"path\": \"src/main.rs\"}";
    let calls = agent.extract_tool_calls(raw_content).unwrap();
    assert_eq!(calls.len(), 1);
    assert_eq!(
        calls[0].get("name").and_then(|v| v.as_str()),
        Some("read_file")
    );
    assert_eq!(
        calls[0].get("path").and_then(|v| v.as_str()),
        Some("src/main.rs")
    );

    // 2. Markdown code block comment-based tool call
    let md_content =
        "Here is the block:\n```json\n// Tool: run_command\n{\"command\": \"ls\"}\n```";
    let calls_md = agent.extract_tool_calls(md_content).unwrap();
    assert_eq!(calls_md.len(), 1);
    assert_eq!(
        calls_md[0].get("name").and_then(|v| v.as_str()),
        Some("run_command")
    );
    assert_eq!(
        calls_md[0].get("command").and_then(|v| v.as_str()),
        Some("ls")
    );

    // 3. Raw JSON tool call without comments (Direct tool key)
    let raw_json_content = "Let me use ast_outline to get an overview.\n{\"tool\": \"ast_outline\", \"arguments\": {\"path\": \"src/main.rs\"}}";
    let calls_raw = agent.extract_tool_calls(raw_json_content).unwrap();
    assert_eq!(calls_raw.len(), 1);
    assert_eq!(
        calls_raw[0].get("tool").and_then(|v| v.as_str()),
        Some("ast_outline")
    );
}

#[tokio::test]
async fn test_tool_and_arg_repair() {
    let memory_store = Arc::new(Mutex::new(
        crate::memory::MemoryStore::new("test-passphrase".to_string()).unwrap(),
    ));
    let agent = Agent::new(
        crate::inference::AgentMode::Ollama,
        "test-model".to_string(),
        "Q4_K_M".to_string(),
        "test-prompt".to_string(),
        "/tmp/tempest_test_history_repair.json".to_string(),
        "test-session-id-repair".to_string(),
        memory_store,
        "test-sub-model".to_string(),
        "test-embedding-model".to_string(),
        Arc::new(Mutex::new(None)),
        AgentConfig {
            planner_model: None,
            executor_model: None,
            verifier_model: None,
            mlx_presets: std::collections::HashMap::new(),
            temp_planning: 0.05,
            temp_execution: 0.25,
            top_p_planning: 0.95,
            top_p_execution: 0.92,
            repeat_penalty_planning: 1.18,
            repeat_penalty_execution: 1.12,
            ctx_planning: 16384,
            ctx_execution: 32768,
            mlx_temp_planning: None,
            mlx_temp_execution: None,
            mlx_top_p_planning: None,
            mlx_top_p_execution: None,
            mlx_repeat_penalty_planning: None,
            mlx_repeat_penalty_execution: None,
            paged_attn: false,
            planning_enabled: true,
            lmstudio_url: None,
            pa_memory_mb: None,
            vram_time_sharing: false,
            ollama_remote: None,
            tool_engine: "legacy".to_string(),
            ..Default::default()
        },
    )
    .await
    .unwrap();

    // Test tool name casing repair
    assert_eq!(agent.repair_tool_name("RECALL_MEMORY"), "recall_memory");
    assert_eq!(agent.repair_tool_name("recall_memory"), "recall_memory");
    assert_eq!(agent.repair_tool_name("SEARCH_WEB"), "search_web"); // via match lowercase alias
    assert_eq!(agent.repair_tool_name("Recall_Brain"), "recall_brain");

    // Test argument field repairs in process_single_tool_call
    let call = ollama_rs::generation::tools::ToolCall {
        function: ollama_rs::generation::tools::ToolCallFunction {
            name: "RECALL_MEMORY".to_string(),
            arguments: serde_json::json!({
                "keyword": "important system facts"
            }),
        },
    };

    let (name, out, success) = agent.process_single_tool_call(call, true).await;
    assert_eq!(name, "recall_memory");
    assert!(success, "Tool execution failed: {}", out);
    assert!(out.contains("No matching memories found.") || out.contains("memories"));
}

#[test]
fn test_json_extraction() {
    let content = r#"The user is asking me to list the contents of the `./src/` directory. This is a straightforward request to examine the files in the source directory. I should use the `list_dir` tool to retrieve this information. Since the user hasn't specified any particular file, I'll assume they want a general overview of the directory structure. I'll explain my action and then call the tool.
I'll list the contents of the `./src/` directory to show what files are present.
{"tool":"list_dir","arguments":{"path":"./src"}}<｜begin of sentence｜>
The user is asking me to list the contents of the `./src/` directory."#;

    let mut calls = Vec::new();
    let chars: Vec<char> = content.chars().collect();
    let mut i = 0;
    while i < chars.len() {
        if chars[i] == '{' {
            let mut brace_count = 0;
            let mut in_string = false;
            let mut escape = false;
            let start_idx = i;
            let mut end_idx = i;

            let mut j = i;
            while j < chars.len() {
                let c = chars[j];
                if !escape && c == '"' {
                    in_string = !in_string;
                }
                if !in_string && !escape {
                    if c == '{' {
                        brace_count += 1;
                    } else if c == '}' {
                        brace_count -= 1;
                    }
                }

                if c == '\\' {
                    escape = !escape;
                } else {
                    escape = false;
                }

                if brace_count == 0 {
                    end_idx = j;
                    break;
                }
                j += 1;
            }

            if brace_count == 0 {
                let json_str: String = chars[start_idx..=end_idx].iter().collect();
                if let Ok(val) = serde_json::from_str::<serde_json::Value>(&json_str)
                    && let Some(obj) = val.as_object()
                    && (obj.contains_key("tool")
                        || obj.contains_key("name")
                        || obj.contains_key("function_name")
                        || obj.contains_key("function")
                        || obj.contains_key("action"))
                {
                    calls.push(val);
                }
                i = end_idx;
            }
        }
        i += 1;
    }

    assert_eq!(calls.len(), 1);
}

#[tokio::test]
async fn test_agent_overrides() {
    let memory_store = Arc::new(Mutex::new(
        crate::memory::MemoryStore::new("test-passphrase".to_string()).unwrap(),
    ));
    let agent = Agent::new(
        crate::inference::AgentMode::Ollama,
        "test-model".to_string(),
        "Q4_K_M".to_string(),
        "test-prompt".to_string(),
        "/tmp/tempest_test_history_overrides.json".to_string(),
        "test-session-id-overrides".to_string(),
        memory_store,
        "test-sub-model".to_string(),
        "test-embedding-model".to_string(),
        Arc::new(Mutex::new(None)),
        AgentConfig {
            planner_model: None,
            executor_model: None,
            verifier_model: None,
            mlx_presets: std::collections::HashMap::new(),
            temp_planning: 0.05,
            temp_execution: 0.25,
            top_p_planning: 0.95,
            top_p_execution: 0.92,
            repeat_penalty_planning: 1.18,
            repeat_penalty_execution: 1.12,
            ctx_planning: 16384,
            ctx_execution: 32768,
            mlx_temp_planning: None,
            mlx_temp_execution: None,
            mlx_top_p_planning: None,
            mlx_top_p_execution: None,
            mlx_repeat_penalty_planning: None,
            mlx_repeat_penalty_execution: None,
            paged_attn: false,
            planning_enabled: true,
            lmstudio_url: None,
            pa_memory_mb: None,
            vram_time_sharing: false,
            ollama_remote: None,
            tool_engine: "legacy".to_string(),
            ..Default::default()
        },
    )
    .await
    .unwrap();

    // 1. Verify defaults are None
    assert!(agent.temp_override.lock().is_none());
    assert!(agent.ctx_override.lock().is_none());
    assert!(agent.role_override.lock().is_none());

    // 2. Set overrides
    *agent.temp_override.lock() = Some(0.85);
    *agent.ctx_override.lock() = Some(8192);
    *agent.role_override.lock() = Some("security-auditor".to_string());

    // Verify values
    assert_eq!(*agent.temp_override.lock(), Some(0.85));
    assert_eq!(*agent.ctx_override.lock(), Some(8192));
    assert_eq!(
        agent.role_override.lock().as_deref(),
        Some("security-auditor")
    );

    // 3. Test that system prompt includes role information
    let system_prompt = agent.build_system_prompt(AgentPhase::Execution, "test-model");
    assert!(system_prompt.contains("ROLE: Security Auditor"));
}
