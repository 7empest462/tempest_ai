use futures::Stream;
use miette::{Result, miette};
use parking_lot::Mutex;
use std::pin::Pin;
use std::sync::Arc;

mod serialization;
mod streaming;

#[cfg(test)]
mod tests;

pub(super) const FALLBACK_THOUGHT_SIGNATURE: &str = "EpIHCo8HAQw51sdknWnAK89Pxs4oLikSCAktcG09aUUkvYIDgh0WL+39AO9+YNckevcRnabXMKrue6P2NWkUojkEvpoJ97MpCwICfzZJQ79YaTQWN+syB/ycovPPp/xARYA0d7hmOtLVggf1HadAjJ9fy3RpEEmt2QxZotpGUtn46i+UAfuq2Oc/AUHmq9zDH0paELcSSbuPzTLkuUNXy6r03SRLs+QGh3MlzxCyvfDmvzIqNRszhjNFNumncV7ZgL/gmfxzHQ2AoaOamtWiqIEI1b3ULeVlG3OcGrCx2LFhqS0ve6Txh3jU1XgM9RkQlr4E+jSw8yZpoox0s8YJ1Iw8JZ2uLEANJxRbOyI7AF7MG+oyfQgGw3JiP7riplpgMCmR6xCU5YKfozXHr+STzQueCPZk1DyV6A2wZztYndOPOgjdwHhfbpM4cYppv6WNwnS3uG3359m1334cRph173p7+TeNb/r5R1xyEeT9bQVVJnXvSV2WvMF25DwWUYJsvSr87KZ2fzzA36mcnL5RcSCvoGciesdY83Yt0mZcjUtHrJhvWnaa2qy5TO+ty06HDbdPwJxPO3Oe/vjMbQ+kwYzLByBqqRZ/1bnjctP+mepsn/XR/vOedOdd8lNRff9Qyf+5Toxtwo8mx1fqxEK1qiv35g6F+Trr/2tk2VZw+3H5cazIIGediL+oJVENmzyuaKxgaB3g0+ZtctDnsLZMi/70oCH034YuMV74mrSyFQRJnu0DUw4ahEYxfwGTIRbMqmGP/AboM8Ih0SHSJ6aRV+AznQuPEfux5AVICCkjaSjm4iWVmyPsWESCYeO5lhRsYgE8rP27Mn6+AtjA1uqk6SC9C0uXpjppQiiw7lsuYzZBhgCbkS61EtN6KITRP6pSDUAUXtJseWhCQT/Kc7PvQSgvVQqhUtL/y+xyCs2ljFwSPfYz8LveB2TMnSDNQfpZtRtvXMyoKLg5pDxBbTDN7Csf8pFFVyP8iAB678QaKJgGgYEFFcql6n9IIfSfjB+DApNGIdi+VurJb93rVixjKrOOBattJfV1WkbryEDf6osQLjOUAje7sqiO1kS8LGXw5aVu52FmbqMnYVmtpQDi8P4VOlkfal6NOiSZtLMaer+aLdigQQ91TZh/OxzJCAwulklzRZpqBVCZJTeuLi/3A/5hn4h7P/RJSaihaB2ebbzKwfGwNnVOPIM29IzwzF5tdg/XT7zRbsEgQyYPQwQALM=";

pub enum ModelProvider {
    Ollama {
        base_url: String,
    },
    OpenAI {
        api_key: String,
        base_url: Option<String>,
    },
    Gemini {
        api_key: String,
    },
    Anthropic {
        api_key: String,
        workspace_id: Option<String>,
    },
    OpenRouter {
        api_key: String,
    },
    MLX {
        base_url: Option<String>,
    },
}

#[derive(Clone)]
pub struct TempestAiBridge {
    pub mode: crate::inference::AgentMode,
    pub reqwest_client: reqwest::Client,
    pub models: Vec<String>,
    pub base_url: String,
    pub auth_token: Option<String>,
    pub extra_headers: Vec<(String, String)>,
    pub embedding_model: Option<String>,
    pub raw_history: Arc<Mutex<Vec<serde_json::Value>>>,
}

impl TempestAiBridge {
    pub fn new(provider: ModelProvider, models: Vec<String>) -> Result<Self> {
        let inferred_mode = match &provider {
            ModelProvider::Gemini { .. } => crate::inference::AgentMode::Gemini,
            ModelProvider::Anthropic { .. } => crate::inference::AgentMode::Anthropic,
            ModelProvider::OpenRouter { .. } => crate::inference::AgentMode::OpenRouter,
            ModelProvider::OpenAI { base_url, .. } => {
                if base_url.is_some() {
                    crate::inference::AgentMode::LMStudio
                } else {
                    crate::inference::AgentMode::OpenAI
                }
            }
            ModelProvider::Ollama { .. } | ModelProvider::MLX { .. } => {
                crate::inference::AgentMode::Bridge
            }
        };
        Self::with_mode(inferred_mode, provider, models, None)
    }

    pub fn with_mode(
        mode: crate::inference::AgentMode,
        provider: ModelProvider,
        models: Vec<String>,
        embedding_model: Option<String>,
    ) -> Result<Self> {
        let mut auth_token = None;
        let mut extra_headers = Vec::new();
        let default_embed = match &provider {
            ModelProvider::Gemini { .. } => Some("text-embedding-004".to_string()),
            ModelProvider::OpenAI { base_url, .. } if base_url.is_none() => {
                Some("text-embedding-3-small".to_string())
            }
            _ => None,
        };
        let base_url_str = match &provider {
            ModelProvider::Ollama { base_url } => base_url.clone(),
            ModelProvider::OpenAI { api_key, base_url } => {
                auth_token = Some(api_key.clone());
                base_url
                    .clone()
                    .unwrap_or_else(|| "https://api.openai.com/v1".to_string())
            }
            ModelProvider::Gemini { api_key } => {
                auth_token = Some(api_key.clone());
                "https://generativelanguage.googleapis.com/v1beta/openai/".to_string()
            }
            ModelProvider::Anthropic {
                api_key,
                workspace_id,
            } => {
                auth_token = Some(api_key.clone());
                if let Some(ws_id) = workspace_id.as_ref().filter(|s| !s.trim().is_empty()) {
                    extra_headers.push(("anthropic-workspace-id".to_string(), ws_id.clone()));
                }
                "https://api.anthropic.com/v1".to_string()
            }
            ModelProvider::OpenRouter { api_key } => {
                auth_token = Some(api_key.clone());
                extra_headers.push((
                    "HTTP-Referer".to_string(),
                    "https://github.com/7empest462/tempest_ai".to_string(),
                ));
                extra_headers.push(("X-Title".to_string(), "Tempest AI".to_string()));
                "https://openrouter.ai/api/v1".to_string()
            }
            ModelProvider::MLX { base_url } => base_url
                .clone()
                .unwrap_or_else(|| "http://localhost:8000/v1".to_string()),
        };

        Ok(Self {
            mode,
            reqwest_client: reqwest::Client::new(),
            models,
            base_url: base_url_str,
            auth_token,
            extra_headers,
            embedding_model: embedding_model.or(default_embed),
            raw_history: Arc::new(Mutex::new(Vec::new())),
        })
    }

    pub(super) fn apply_auth_and_headers(
        &self,
        mut req: reqwest::RequestBuilder,
    ) -> reqwest::RequestBuilder {
        if let Some(token) = &self.auth_token {
            req = req.bearer_auth(token);
        }
        for (k, v) in &self.extra_headers {
            req = req.header(k, v);
        }
        req
    }

    pub async fn chat(
        &self,
        messages: Vec<ollama_rs::generation::chat::ChatMessage>,
        tools: Option<Vec<ollama_rs::generation::tools::ToolInfo>>,
    ) -> Result<String> {
        let serialized_messages =
            serialization::serialize_chat_messages(&messages, &self.raw_history);
        let body = build_bridge_chat_body(serialized_messages, tools, false, None);

        let mut errors = Vec::new();
        for model in &self.models {
            let mut body_for_model = body.clone();
            if let Some(obj) = body_for_model.as_object_mut() {
                obj.insert("model".to_string(), serde_json::json!(model.clone()));
            }

            let url = format!("{}/chat/completions", self.base_url.trim_end_matches('/'));
            let req =
                self.apply_auth_and_headers(self.reqwest_client.post(url).json(&body_for_model));

            match req.send().await {
                Ok(response) => {
                    if !response.status().is_success() {
                        let status = response.status();
                        let err_text = response.text().await.unwrap_or_default();
                        errors.push(format!("Model '{}': HTTP {} - {}", model, status, err_text));
                        continue;
                    }

                    let json: serde_json::Value = response
                        .json()
                        .await
                        .map_err(|e| miette!("Failed to parse chat response: {}", e))?;

                    let content = json
                        .pointer("/choices/0/message/content")
                        .and_then(|v| v.as_str())
                        .unwrap_or("")
                        .to_string();

                    if content.is_empty() {
                        errors.push(format!("Model '{}': No content in response", model));
                        continue;
                    }

                    return Ok(content);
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
                "AI Bridge failed to send chat. Attempted models:\n- {}",
                errors.join("\n- ")
            )
        };
        Err(miette!(err_msg))
    }

    pub async fn stream_chat(
        &self,
        messages: Vec<ollama_rs::generation::chat::ChatMessage>,
        tools: Option<Vec<ollama_rs::generation::tools::ToolInfo>>,
    ) -> Result<Pin<Box<dyn Stream<Item = Result<serde_json::Value, miette::Report>> + Send>>> {
        streaming::stream_chat_impl(self, messages, tools, None).await
    }

    pub async fn stream_chat_with_sampling(
        &self,
        messages: Vec<ollama_rs::generation::chat::ChatMessage>,
        tools: Option<Vec<ollama_rs::generation::tools::ToolInfo>>,
        sampling: Option<crate::inference::SamplingConfig>,
    ) -> Result<Pin<Box<dyn Stream<Item = Result<serde_json::Value, miette::Report>> + Send>>> {
        streaming::stream_chat_impl(self, messages, tools, sampling).await
    }

    pub async fn generate_embeddings(&self, text: String) -> Result<Vec<f32>> {
        let mut errors = Vec::new();
        let candidate_models: Vec<String> = if let Some(embed) = &self.embedding_model {
            vec![embed.clone()]
        } else {
            self.models.clone()
        };
        for model in &candidate_models {
            let url = format!("{}/embeddings", self.base_url.trim_end_matches('/'));
            let body = serde_json::json!({
                "model": model,
                "input": [text.clone()],
            });

            let req = self.apply_auth_and_headers(self.reqwest_client.post(&url).json(&body));

            match req.send().await {
                Ok(response) => {
                    if !response.status().is_success() {
                        let status = response.status();
                        let err_text = response.text().await.unwrap_or_default();
                        errors.push(format!("Model '{}': HTTP {} - {}", model, status, err_text));
                        continue;
                    }

                    let json: serde_json::Value = response
                        .json()
                        .await
                        .map_err(|e| miette!("Failed to parse embeddings response: {}", e))?;

                    if let Some(data) = json
                        .get("data")
                        .and_then(|d| d.as_array())
                        .and_then(|a| a.first())
                        && let Some(embedding) = data.get("embedding").and_then(|e| e.as_array())
                    {
                        return Ok(embedding
                            .iter()
                            .filter_map(|v| v.as_f64().map(|f| f as f32))
                            .collect());
                    }

                    errors.push(format!(
                        "Model '{}': Invalid embeddings response format",
                        model
                    ));
                }
                Err(e) => {
                    errors.push(format!(
                        "Model '{}': Embeddings request error - {}",
                        model, e
                    ));
                }
            }
        }

        let err_msg = if errors.is_empty() {
            "AI Bridge embeddings failed: No models configured or available".to_string()
        } else {
            format!(
                "AI Bridge embeddings failed. Attempted models:\n- {}",
                errors.join("\n- ")
            )
        };
        Err(miette!(err_msg))
    }
}

pub(super) fn build_bridge_chat_body(
    serialized_messages: Vec<serde_json::Value>,
    tools: Option<Vec<ollama_rs::generation::tools::ToolInfo>>,
    stream: bool,
    sampling: Option<crate::inference::SamplingConfig>,
) -> serde_json::Value {
    let mut body = serde_json::json!({
        "messages": serialized_messages,
        "stream": stream,
    });

    if let Some(s) = sampling
        && let Some(obj) = body.as_object_mut()
    {
        obj.insert("temperature".to_string(), serde_json::json!(s.temperature));
        obj.insert("top_p".to_string(), serde_json::json!(s.top_p));
    }

    if let Some(t_vec) = tools {
        let ai_tools: Vec<serde_json::Value> = t_vec
            .into_iter()
            .map(|t| {
                serde_json::json!({
                    "type": "function",
                    "function": {
                        "name": t.function.name,
                        "description": t.function.description,
                        "parameters": sanitize_schema(serde_json::to_value(&t.function.parameters).unwrap_or_default()),
                    }
                })
            })
            .collect();
        if let Some(obj) = body.as_object_mut() {
            obj.insert("tools".to_string(), serde_json::json!(ai_tools));
        }
    }

    body
}

pub(super) fn sanitize_schema(mut schema: serde_json::Value) -> serde_json::Value {
    if let Some(obj) = schema.as_object_mut()
        && obj.get("type").and_then(|t| t.as_str()) == Some("object")
        && !obj.contains_key("properties")
    {
        obj.insert("properties".into(), serde_json::json!({}));
    }
    schema
}
