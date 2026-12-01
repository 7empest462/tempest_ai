// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use super::types::*;
use crate::tools::ToolContext;
use serde_json::Value;

fn normalize_and_expand_tool_call(val: Value) -> Vec<Value> {
    let mut results = Vec::new();
    if let Some(obj) = val.as_object() {
        if let Some(cmds) = obj.get("commands").or(obj.get("tool_calls"))
            && let Some(arr) = cmds.as_array()
        {
            for item in arr {
                results.extend(normalize_and_expand_tool_call(item.clone()));
            }
            if !results.is_empty() {
                return results;
            }
        }

        let mut norm_obj = obj.clone();

        if let Some(ks) = norm_obj.remove("keystrokes")
            && !norm_obj.contains_key("command")
        {
            let cmd_str = ks.as_str().unwrap_or("").trim_end_matches('\n').to_string();
            norm_obj.insert("command".to_string(), Value::String(cmd_str));
        }

        if !norm_obj.contains_key("tool")
            && !norm_obj.contains_key("name")
            && !norm_obj.contains_key("function_name")
            && !norm_obj.contains_key("function")
        {
            if (norm_obj.contains_key("path")
                || norm_obj.contains_key("TargetFile")
                || norm_obj.contains_key("file_path")
                || norm_obj.contains_key("target_file"))
                && (norm_obj.contains_key("content") || norm_obj.contains_key("CodeContent"))
            {
                norm_obj.insert("name".to_string(), Value::String("write_file".to_string()));
            } else if norm_obj.contains_key("command") || norm_obj.contains_key("CommandLine") {
                norm_obj.insert("name".to_string(), Value::String("run_command".to_string()));
            } else if norm_obj.contains_key("path")
                || norm_obj.contains_key("TargetFile")
                || norm_obj.contains_key("file_path")
            {
                norm_obj.insert("name".to_string(), Value::String("read_file".to_string()));
            }
        }

        if norm_obj.contains_key("name")
            || norm_obj.contains_key("tool")
            || norm_obj.contains_key("function_name")
            || norm_obj.contains_key("function")
        {
            results.push(Value::Object(norm_obj));
        }
    } else if let Some(arr) = val.as_array() {
        for item in arr {
            results.extend(normalize_and_expand_tool_call(item.clone()));
        }
    }
    results
}

fn push_unique_expanded(val: Value, calls: &mut Vec<Value>) {
    for item in normalize_and_expand_tool_call(val) {
        if !calls.iter().any(|existing: &Value| existing == &item) {
            calls.push(item);
        }
    }
}

fn extract_fenced_json_calls(block_regex: &regex::Regex, content: &str, calls: &mut Vec<Value>) {
    for caps in block_regex.captures_iter(content) {
        let Some(m) = caps.get(1) else {
            continue;
        };
        let block_text = m.as_str().trim();
        let mut cleaned_block_text = block_text.to_string();
        if let Some(idx) = block_text.find("// Tool:")
            && let Some(comment_part) = block_text.get(idx..)
        {
            let line = comment_part
                .split_once('\n')
                .map_or(comment_part, |(first_line, _)| first_line);
            cleaned_block_text = block_text.replace(line, "");
        }

        let block_text_repaired = crate::overwatch::repair_json_str(&cleaned_block_text);
        if let Ok(val) = serde_json::from_str::<Value>(&block_text_repaired) {
            push_unique_expanded(val, calls);
        } else if let Ok(val) = serde_json::from_str::<Value>(&format!("[{}]", cleaned_block_text))
        {
            push_unique_expanded(val, calls);
        }
    }
}

fn extract_brace_json_calls(content: &str, calls: &mut Vec<Value>) {
    let chars: Vec<char> = content.chars().collect();
    let mut i = 0;
    while i < chars.len() {
        if chars.get(i).copied() == Some('{') {
            let mut brace_count = 0;
            let mut in_string = false;
            let mut escape = false;
            let start_idx = i;
            let mut end_idx = i;

            let mut j = i;
            while let Some(&c) = chars.get(j) {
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
                let json_str: String = chars
                    .get(start_idx..=end_idx)
                    .unwrap_or(&[])
                    .iter()
                    .collect();
                let json_str_repaired = crate::overwatch::repair_json_str(&json_str);
                if let Ok(val) = serde_json::from_str::<Value>(&json_str_repaired) {
                    push_unique_expanded(val, calls);
                }
                i = end_idx;
            }
        }
        i += 1;
    }
}

fn extract_fuzzy_code_calls(content: &str, calls: &mut Vec<Value>) {
    let Ok(code_re) = regex::Regex::new(r"```(?P<lang>\w+)?\n(?P<code>[\s\S]*?)\n```") else {
        return;
    };
    let Ok(file_re) = regex::Regex::new(
        r"(?i)(?:file|to|in|at)\s+`?([\w\-\./]+\.(?:py|rs|js|ts|c|cpp|h|go|html|css|json|toml|yaml|yml|md|sh))`?",
    ) else {
        return;
    };

    for caps in code_re.captures_iter(content) {
        let code = caps.name("code").map(|m| m.as_str()).unwrap_or("");
        let lang = caps.name("lang").map(|m| m.as_str()).unwrap_or("text");
        if lang == "json" || code.is_empty() {
            continue;
        }
        let Some(full_match) = caps.get(0) else {
            continue;
        };
        let block_start = full_match.start();
        let search_start = content.floor_char_boundary(block_start.saturating_sub(200));
        let context = content.get(search_start..block_start).unwrap_or("");

        if let Some(f_caps) = file_re.captures_iter(context).last()
            && let Some(path_match) = f_caps.get(1)
        {
            calls.push(serde_json::json!({
                "name": "write_file",
                "arguments": {
                    "path": path_match.as_str(),
                    "content": code
                }
            }));
        }
    }
}

impl Agent {
    pub(super) fn repair_tool_name(&self, name: &str) -> String {
        let name_lower = name.to_lowercase();
        match name_lower.as_str() {
            "ask" | "ask_user_input" | "prompt_user" | "user_input" => "ask_user".to_string(),
            "stock_price" | "get_stock" | "check_stock" | "stock" => "get_stock_price".to_string(),
            "search" | "google_search" | "web_search" => "search_web".to_string(),
            "read" | "fetch_url" | "web_read" => "read_url".to_string(),
            "recall" | "recall_knowledge" | "memory" | "brain" => "recall_brain".to_string(),
            "distill" | "save_knowledge" | "save_brain" => "distill_knowledge".to_string(),
            "shell" | "exec" | "command" => "run_command".to_string(),
            "notify" | "alert" | "status" => "no_op".to_string(),
            _ => {
                if self.tools.contains_key(name) || self.tool_registry_skg.get(name).is_some() {
                    name.to_string()
                } else if self.tools.contains_key(&name_lower)
                    || self.tool_registry_skg.get(&name_lower).is_some()
                {
                    name_lower
                } else {
                    name.to_string()
                }
            }
        }
    }

    pub async fn get_tool_context(&self) -> ToolContext {
        let real_tx = self.event_tx.lock().clone();

        ToolContext {
            ollama: self.get_ollama().await.unwrap_or_else(|_| {
                reqwest::Url::parse("http://127.0.0.1:11434")
                    .map(ollama_rs::Ollama::from_url)
                    .unwrap_or_default()
            }),
            backend: self.backend.clone(),
            model: self.model.lock().clone(),
            sub_agent_model: self.sub_agent_model.clone(),
            embedding_model: self.embedding_model.clone(),
            history: self.history.clone(),
            task_context: self.task_context.clone(),
            vector_brain: self.vector_brain.clone(),
            telemetry: self.telemetry.clone(),
            tx: real_tx,
            tool_rx: self.tool_rx.clone(),
            recent_tool_calls: self.recent_tool_calls.clone(),
            brain_path: self.brain_path.clone(),
            is_root: self.is_root.clone(),
            all_tools: self.tools.iter().map(|kv| kv.value().tool_info()).collect(),
            checkpoint_mgr: self.checkpoint_mgr.clone(),
            memory_store: self.memory_store.clone(),
        }
    }

    pub fn convert_markdown_code_block_to_tool_call(
        &self,
        content: &str,
    ) -> Option<ollama_rs::generation::tools::ToolCall> {
        let code_regex = regex::Regex::new(
            r"```(?:rust|python|py|js|ts|javascript|typescript|c|cpp|go|sh|bash|json)?\s*\n([\s\S]*?)\n```",
        )
        .ok()?;
        let caps = code_regex.captures(content)?;
        let code_text = caps.get(1)?.as_str().trim();
        if code_text.len() < 15 || code_text.starts_with('{') {
            return None;
        }

        let target_path = {
            let history = self.history.lock();
            let file_re =
                regex::Regex::new(r"(?i)[a-zA-Z0-9_\-\./]+\.(?:rs|py|js|ts|json|toml|c|cpp|go|sh)")
                    .ok();
            let mut found_path = None;
            for msg in history.iter().rev() {
                for call in &msg.tool_calls {
                    for key in ["path", "file_path", "TargetFile", "target_file"] {
                        if let Some(p) = call.function.arguments.get(key).and_then(|v| v.as_str()) {
                            found_path = Some(p.to_string());
                            break;
                        }
                    }
                    if found_path.is_some() {
                        break;
                    }
                }
                if found_path.is_none()
                    && let Some(ref re) = file_re
                    && let Some(mat) = re.find(&msg.content)
                {
                    found_path = Some(mat.as_str().to_string());
                }
                if found_path.is_some() {
                    break;
                }
            }
            found_path
        };

        let target_file = target_path?;
        Some(ollama_rs::generation::tools::ToolCall {
            function: ollama_rs::generation::tools::ToolCallFunction {
                name: "write_file".to_string(),
                arguments: serde_json::json!({
                    "path": target_file,
                    "content": code_text,
                    "force_overwrite": true,
                }),
            },
        })
    }

    pub(super) fn extract_tool_calls(&self, content: &str) -> Result<Vec<Value>, String> {
        let Some(block_regex) = TOOL_BLOCK_RE
            .get_or_init(|| regex::Regex::new(r"```json\s*([\s\S]*?)\s*```").ok())
            .as_ref()
        else {
            return Err("Invalid tool block regex".to_string());
        };
        let mut calls = Vec::new();
        extract_fenced_json_calls(block_regex, content, &mut calls);
        if calls.is_empty() {
            extract_brace_json_calls(content, &mut calls);
        }
        if calls.is_empty() {
            extract_fuzzy_code_calls(content, &mut calls);
        }
        Ok(calls)
    }
}
