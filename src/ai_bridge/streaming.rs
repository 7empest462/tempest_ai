use super::serialization::serialize_chat_messages;
use super::{FALLBACK_THOUGHT_SIGNATURE, TempestAiBridge, build_bridge_chat_body};
use futures::Stream;
use miette::{Result, miette};
use std::pin::Pin;

struct StreamAccumulator {
    in_thought: bool,
    content: String,
    reasoning: String,
    tool_calls: Vec<serde_json::Value>,
    seen_ids: Vec<String>,
    delta_thought_signature: Option<String>,
}

impl StreamAccumulator {
    fn new() -> Self {
        Self {
            in_thought: false,
            content: String::new(),
            reasoning: String::new(),
            tool_calls: Vec::new(),
            seen_ids: Vec::new(),
            delta_thought_signature: None,
        }
    }

    fn resolve_tool_call_index(&mut self, tc: &serde_json::Value) -> usize {
        if let Some(id_str) = tc.get("id").and_then(|id| id.as_str()) {
            if let Some(pos) = self.seen_ids.iter().position(|x| x == id_str) {
                pos
            } else {
                self.seen_ids.push(id_str.to_string());
                self.seen_ids.len() - 1
            }
        } else if let Some(idx_val) = tc.get("index").and_then(|i| i.as_u64()) {
            idx_val as usize
        } else {
            self.seen_ids.len().saturating_sub(1)
        }
    }

    fn accumulate_chunk(&mut self, chunk_val: &serde_json::Value) {
        let Some(choices) = chunk_val.get("choices").and_then(|c| c.as_array()) else {
            return;
        };
        for choice in choices {
            let delta = choice.get("delta").cloned().unwrap_or_default();
            if let Some(content) = delta.get("content").and_then(|c| c.as_str()) {
                self.content.push_str(content);
            }
            if let Some(reasoning) = delta.get("reasoning_content").and_then(|c| c.as_str()) {
                self.reasoning.push_str(reasoning);
            }
            if let Some(sig) = extract_thought_signature(&delta) {
                self.delta_thought_signature = Some(sig.to_string());
            }
            if let Some(tool_calls) = delta.get("tool_calls").and_then(|t| t.as_array()) {
                for tc in tool_calls {
                    let idx = self.resolve_tool_call_index(tc);
                    while self.tool_calls.len() <= idx {
                        self.tool_calls.push(serde_json::json!({}));
                    }
                    if let Some(acc) = self.tool_calls.get_mut(idx) {
                        merge_tool_call(acc, tc);
                    }
                }
            }
        }
    }

    fn repair_chunk(&mut self, chunk_val: &serde_json::Value) -> serde_json::Value {
        let mut repaired = chunk_val.clone();
        let Some(choices) = repaired.get_mut("choices").and_then(|c| c.as_array_mut()) else {
            return repaired;
        };

        for choice in choices {
            if let Some(fr) = choice.get_mut("finish_reason")
                && let Some(fr_str) = fr.as_str()
                && ![
                    "stop",
                    "length",
                    "tool_calls",
                    "content_filter",
                    "function_call",
                    "null",
                ]
                .contains(&fr_str)
            {
                *fr = serde_json::Value::String("stop".to_string());
            }

            if let Some(delta) = choice.get_mut("delta").and_then(|d| d.as_object_mut()) {
                if let Some(tool_calls) = delta.get_mut("tool_calls").and_then(|t| t.as_array_mut())
                {
                    for tc in tool_calls {
                        let resolved_idx = self.resolve_tool_call_index(tc);
                        if let Some(tc_obj) = tc.as_object_mut() {
                            tc_obj.insert("index".to_string(), serde_json::json!(resolved_idx));
                        }
                        if let Some(func) = tc.get_mut("function").and_then(|f| f.as_object_mut())
                            && let Some(existing_name_val) = func.get("name")
                        {
                            let existing_name = existing_name_val.as_str().unwrap_or("");
                            if !existing_name.is_empty() {
                                func.insert(
                                    "name".to_string(),
                                    serde_json::Value::String(format!(
                                        "__idx_{}__{}",
                                        resolved_idx, existing_name
                                    )),
                                );
                            }
                        }
                    }
                }

                if let Some(reasoning) = delta.remove("reasoning_content")
                    && let Some(reasoning_str) = reasoning.as_str()
                    && !reasoning_str.is_empty()
                {
                    let mut content_token = String::new();
                    if !self.in_thought {
                        content_token.push_str("<think>");
                        self.in_thought = true;
                    }
                    content_token.push_str(reasoning_str);
                    delta.insert(
                        "content".to_string(),
                        serde_json::Value::String(content_token),
                    );
                } else if self.in_thought {
                    let mut content_token = String::new();
                    content_token.push_str("</think>");
                    if let Some(std_content) = delta.get("content").and_then(|c| c.as_str()) {
                        content_token.push_str(std_content);
                    }
                    delta.insert(
                        "content".to_string(),
                        serde_json::Value::String(content_token),
                    );
                    self.in_thought = false;
                }
            }
        }

        repaired
    }

    fn into_final_assistant_msg(self, is_gemini: bool) -> serde_json::Value {
        let mut final_msg = serde_json::json!({ "role": "assistant" });
        if let Some(obj) = final_msg.as_object_mut() {
            if !self.content.is_empty() {
                obj.insert(
                    "content".to_string(),
                    serde_json::Value::String(self.content),
                );
            } else {
                obj.insert("content".to_string(), serde_json::Value::Null);
            }
            if !self.reasoning.is_empty() {
                obj.insert(
                    "reasoning_content".to_string(),
                    serde_json::Value::String(self.reasoning),
                );
            }
        }

        if !self.tool_calls.is_empty() {
            let cleaned = clean_accumulated_tool_calls(
                self.tool_calls,
                self.delta_thought_signature,
                is_gemini,
            );
            if !cleaned.is_empty()
                && let Some(obj) = final_msg.as_object_mut()
            {
                obj.insert("tool_calls".to_string(), serde_json::json!(cleaned));
            }
        }

        final_msg
    }
}

fn extract_thought_signature(val: &serde_json::Value) -> Option<&str> {
    val.get("extra_content")
        .and_then(|ec| ec.get("google"))
        .and_then(|g| g.get("thought_signature"))
        .and_then(|ts| ts.as_str())
        .filter(|s| !s.is_empty())
}

fn clean_accumulated_tool_calls(
    tool_calls: Vec<serde_json::Value>,
    delta_thought_signature: Option<String>,
    is_gemini: bool,
) -> Vec<serde_json::Value> {
    let mut cleaned: Vec<serde_json::Value> = tool_calls
        .into_iter()
        .filter(|tc| {
            tc.get("id").is_some()
                || tc
                    .pointer("/function/name")
                    .and_then(|n| n.as_str())
                    .is_some_and(|s| !s.is_empty())
        })
        .collect();

    for (i, tc) in cleaned.iter_mut().enumerate() {
        if tc.get("id").and_then(|id| id.as_str()).is_none_or(|s| s.is_empty())
            && let Some(obj) = tc.as_object_mut()
        {
            obj.insert(
                "id".to_string(),
                serde_json::Value::String(format!("call_stream_{}", i + 1)),
            );
        }
        if let Some(func) = tc.get_mut("function").and_then(|f| f.as_object_mut())
            && let Some(name_val) = func.get_mut("name")
            && let Some(name_str) = name_val.as_str()
            && let Some(stripped) = name_str.strip_prefix("__idx_")
            && let Some((_, real_name)) = stripped.split_once("__")
        {
            *name_val = serde_json::Value::String(real_name.to_string());
        }
    }

    if is_gemini {
        let thought_sig = cleaned
            .iter()
            .find_map(|tc| extract_thought_signature(tc).map(|s| s.to_string()))
            .or(delta_thought_signature)
            .unwrap_or_else(|| FALLBACK_THOUGHT_SIGNATURE.to_string());

        for tc in &mut cleaned {
            if extract_thought_signature(tc).is_none()
                && let Some(obj) = tc.as_object_mut()
            {
                obj.insert(
                    "extra_content".to_string(),
                    serde_json::json!({ "google": { "thought_signature": thought_sig } }),
                );
            }
        }
    }

    cleaned
}

fn merge_tool_call(acc: &mut serde_json::Value, delta: &serde_json::Value) {
    if let Some(id) = delta.get("id")
        && id.as_str().is_some_and(|s| !s.is_empty())
    {
        acc["id"] = id.clone();
    }
    if let Some(ty) = delta.get("type")
        && ty.as_str().is_some_and(|s| !s.is_empty())
    {
        acc["type"] = ty.clone();
    }
    if let Some(sig) = extract_thought_signature(delta) {
        acc["extra_content"] = serde_json::json!({
            "google": { "thought_signature": sig }
        });
    } else if let Some(extra) = delta.get("extra_content")
        && extra.is_object()
        && extract_thought_signature(acc).is_none()
    {
        acc["extra_content"] = extra.clone();
    }
    if let Some(func_delta) = delta.get("function") {
        if !acc["function"].is_object() {
            acc["function"] = serde_json::json!({ "name": "", "arguments": "" });
        }
        if let Some(acc_func) = acc["function"].as_object_mut() {
            if let Some(name) = func_delta.get("name") {
                acc_func.insert("name".to_string(), name.clone());
            }
            if let Some(args_delta) = func_delta.get("arguments").and_then(|a| a.as_str()) {
                let mut current_args = acc_func
                    .get("arguments")
                    .and_then(|a| a.as_str())
                    .unwrap_or("")
                    .to_string();
                current_args.push_str(args_delta);
                acc_func.insert(
                    "arguments".to_string(),
                    serde_json::Value::String(current_args),
                );
            }
        }
    }
}

pub(super) async fn stream_chat_impl(
    bridge: &TempestAiBridge,
    messages: Vec<ollama_rs::generation::chat::ChatMessage>,
    tools: Option<Vec<ollama_rs::generation::tools::ToolInfo>>,
    sampling: Option<crate::inference::SamplingConfig>,
) -> Result<Pin<Box<dyn Stream<Item = Result<serde_json::Value, miette::Report>> + Send>>> {
    let is_gemini = bridge.mode == crate::inference::AgentMode::Gemini;
    let serialized_messages = serialize_chat_messages(&messages, &bridge.raw_history, is_gemini);
    let body = build_bridge_chat_body(serialized_messages, tools, true, sampling);

    let mut errors = Vec::new();
    for model in &bridge.models {
        let mut body_for_model = body.clone();
        if let Some(obj) = body_for_model.as_object_mut() {
            obj.insert("model".to_string(), serde_json::json!(model.clone()));
        }

        let url = format!("{}/chat/completions", bridge.base_url.trim_end_matches('/'));
        let req =
            bridge.apply_auth_and_headers(bridge.reqwest_client.post(url).json(&body_for_model));

        match req.send().await {
            Ok(response) => {
                if !response.status().is_success() {
                    let status = response.status();
                    let err_text = response.text().await.unwrap_or_default();
                    errors.push(format!("Model '{}': HTTP {} - {}", model, status, err_text));
                    continue;
                }

                let byte_stream = response.bytes_stream();
                let raw_history_clone = bridge.raw_history.clone();

                return Ok(Box::pin(async_stream::try_stream! {
                    use futures::StreamExt;
                    let mut stream = byte_stream;
                    let mut line_buffer = String::new();
                    let mut acc = StreamAccumulator::new();

                    while let Some(chunk_res) = stream.next().await {
                        let chunk_bytes = chunk_res.map_err(|e| miette!("SSE Chunk Error: {}", e))?;
                        line_buffer.push_str(&String::from_utf8_lossy(&chunk_bytes));

                        while let Some((raw_line, rest)) = line_buffer.split_once('\n') {
                            let line = raw_line.trim().to_string();
                            line_buffer = rest.to_string();

                            if let Some(stripped) = line.strip_prefix("data: ") {
                                let data = stripped.trim();
                                if data == "[DONE]" {
                                    break;
                                }
                                if let Ok(chunk_val) = serde_json::from_str::<serde_json::Value>(data) {
                                    acc.accumulate_chunk(&chunk_val);
                                    yield acc.repair_chunk(&chunk_val);
                                }
                            }
                        }
                    }

                    raw_history_clone.lock().push(acc.into_final_assistant_msg(is_gemini));
                }));
            }
            Err(e) => {
                errors.push(format!("Model '{}': Request error - {}", model, e));
            }
        }
    }

    let err_msg = if errors.is_empty() {
        "AI Bridge failed: No models configured or available".to_string()
    } else {
        format!(
            "AI Bridge failed to stream chat. Attempted models:\n- {}",
            errors.join("\n- ")
        )
    };
    Err(miette!(err_msg))
}
