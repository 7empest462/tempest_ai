use ollama_rs::generation::chat::{ChatMessage, MessageRole};

use super::types::{WebChatMessage, WebToolCallResult};

fn push_assistant_chunk(
    idx: usize,
    msg: &ChatMessage,
    current_ai_msg: &mut Option<WebChatMessage>,
) {
    let mut content = msg.content.clone();
    let mut reasoning = msg.thinking.clone();

    if reasoning.is_none()
        && let Some(start) = content.find("<think>")
        && let Some(after_open) = content.get(start + 7..)
        && let Some((raw_reasoning, rest)) = after_open.split_once("</think>")
    {
        reasoning = Some(raw_reasoning.trim().to_string());
        let before = content.get(..start).unwrap_or("");
        content = format!("{}{}", before, rest).trim().to_string();
    }

    let tools: Vec<WebToolCallResult> = msg
        .tool_calls
        .iter()
        .map(|tc| WebToolCallResult {
            name: tc.function.name.clone(),
            args: Some(tc.function.arguments.to_string()),
            output: None,
            success: true,
        })
        .collect();

    if let Some(ai_msg) = current_ai_msg {
        if !content.is_empty() {
            if !ai_msg.content.is_empty() {
                ai_msg.content.push('\n');
            }
            ai_msg.content.push_str(&content);
        }
        if let Some(r) = reasoning {
            match ai_msg.reasoning {
                Some(ref mut existing_r) => {
                    existing_r.push('\n');
                    existing_r.push_str(&r);
                }
                None => ai_msg.reasoning = Some(r),
            }
        }
        if !tools.is_empty() {
            ai_msg.tools.get_or_insert_with(Vec::new).extend(tools);
        }
    } else {
        *current_ai_msg = Some(WebChatMessage {
            id: format!("ai-{}", idx),
            role: "ai".to_string(),
            content,
            reasoning,
            tools: (!tools.is_empty()).then_some(tools),
        });
    }
}

fn parse_observation_fields(content: &str) -> (String, String, bool) {
    let is_success = content.starts_with("=== SYSTEM OBSERVATION ===");
    let lines: Vec<&str> = content.lines().collect();
    let mut tool_name = String::new();
    let mut tool_output = String::new();

    if let [_, line1, rest @ ..] = lines.as_slice()
        && !rest.is_empty()
    {
        if let Some(stripped) = line1.strip_prefix("Tool: ") {
            tool_name = stripped.trim().to_string();
        }
        let mut in_result = false;
        for line in rest {
            if let Some(stripped) = line.strip_prefix("Result: ") {
                tool_output.push_str(stripped);
                in_result = true;
            } else if let Some(stripped) = line.strip_prefix("Error: ") {
                tool_output.push_str(stripped);
                in_result = true;
            } else if in_result {
                let trimmed = line.trim();
                if trimmed == "(Verify this data against your plan and proceed to the next step.)"
                    || trimmed.starts_with("Please analyze this error carefully")
                {
                    break;
                }
                tool_output.push('\n');
                tool_output.push_str(line);
            }
        }
    }

    (tool_name, tool_output.trim().to_string(), is_success)
}

fn push_system_or_tool_message(
    idx: usize,
    content: &str,
    current_ai_msg: &mut Option<WebChatMessage>,
    web_msgs: &mut Vec<WebChatMessage>,
) {
    let is_observation = content.starts_with("=== SYSTEM OBSERVATION ===")
        || content.starts_with("=== SYSTEM ERROR ===");

    if !is_observation {
        if let Some(ai_msg) = current_ai_msg.take() {
            web_msgs.push(ai_msg);
        }
        web_msgs.push(WebChatMessage {
            id: format!("system-{}", idx),
            role: "system".to_string(),
            content: content.to_string(),
            reasoning: None,
            tools: None,
        });
        return;
    }

    let (tool_name, output, is_success) = parse_observation_fields(content);
    let Some(ai_msg) = current_ai_msg.as_mut() else {
        return;
    };

    if let Some(tools) = ai_msg.tools.as_mut() {
        if let Some(existing) = tools
            .iter_mut()
            .find(|t| t.name == tool_name && t.output.is_none())
        {
            existing.output = Some(output);
            existing.success = is_success;
        } else {
            tools.push(WebToolCallResult {
                name: tool_name,
                args: None,
                output: Some(output),
                success: is_success,
            });
        }
    } else {
        ai_msg.tools = Some(vec![WebToolCallResult {
            name: tool_name,
            args: None,
            output: Some(output),
            success: is_success,
        }]);
    }
}

pub fn reconstruct_web_history(history: &[ChatMessage]) -> Vec<WebChatMessage> {
    let mut web_msgs = Vec::new();
    let mut current_ai_msg: Option<WebChatMessage> = None;

    for (idx, msg) in history.iter().enumerate() {
        match msg.role {
            MessageRole::User => {
                if let Some(ai_msg) = current_ai_msg.take() {
                    web_msgs.push(ai_msg);
                }
                web_msgs.push(WebChatMessage {
                    id: format!("user-{}", idx),
                    role: "user".to_string(),
                    content: msg.content.clone(),
                    reasoning: None,
                    tools: None,
                });
            }
            MessageRole::Assistant => push_assistant_chunk(idx, msg, &mut current_ai_msg),
            MessageRole::System | MessageRole::Tool => {
                push_system_or_tool_message(idx, &msg.content, &mut current_ai_msg, &mut web_msgs);
            }
        }
    }

    if let Some(ai_msg) = current_ai_msg {
        web_msgs.push(ai_msg);
    }

    web_msgs
}
