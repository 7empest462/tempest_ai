mod bridge;
mod helpers;
mod init;
mod kalosm;
#[cfg(target_os = "macos")]
mod mlx;
mod ollama;
mod stream_text;
pub mod types;

use miette::Result;
use ollama_rs::models::ModelOptions;

use crate::tui::AgentEvent;
pub use helpers::{kill_all_spawned_processes, parse_indexed_tool_name, register_spawned_process};
pub use types::*;

impl Backend {
    pub fn mode(&self) -> AgentMode {
        match self {
            Backend::Ollama(_, _) => AgentMode::Ollama,
            #[cfg(target_os = "macos")]
            Backend::MLX { .. } => AgentMode::MLX,
            Backend::Bridge(bridge) => bridge.mode,
            Backend::Kalosm { .. } => AgentMode::Kalosm,
        }
    }

    pub fn raw_history(
        &self,
    ) -> Option<std::sync::Arc<parking_lot::Mutex<Vec<serde_json::Value>>>> {
        match self {
            Backend::Bridge(bridge) => Some(bridge.raw_history.clone()),
            _ => None,
        }
    }

    pub fn supports_tools(&self) -> bool {
        match self {
            Backend::Ollama(_, _) => true,
            #[cfg(target_os = "macos")]
            Backend::MLX { .. } => true,
            Backend::Bridge(_) => true,
            Backend::Kalosm { .. } => false,
        }
    }

    pub async fn new(config: BackendConfig) -> Result<(Self, String)> {
        init::init_backend(config).await
    }

    pub async fn stream_chat(&self, request: ChatRequest) -> Result<InferenceOutput> {
        let mut kv_cache_hit_pct = None;
        let use_native_tools =
            matches!(self, Backend::Ollama(_, _)) && request.tool_registry.is_some();

        let history = if matches!(self, Backend::Bridge(_)) {
            request.history.clone()
        } else {
            helpers::normalize_history(&request.history, use_native_tools)
        };

        let mut full_content = String::with_capacity(65536);
        let mut reasoning_content = String::with_capacity(65536);
        let mut native_tool_calls = Vec::new();

        let options = ModelOptions::default()
            .num_ctx(request.sampling.context_size)
            .num_predict(8192)
            .temperature(request.sampling.temperature)
            .repeat_penalty(request.sampling.repeat_penalty)
            .top_k(40)
            .top_p(request.sampling.top_p);

        match self {
            Backend::Kalosm { engine, .. } => {
                return kalosm::run_kalosm_chat(engine, &history, &request).await;
            }
            Backend::Bridge(bridge) => {
                bridge::run_bridge_chat(
                    bridge,
                    &history,
                    &request,
                    &mut full_content,
                    &mut reasoning_content,
                    &mut native_tool_calls,
                )
                .await?;
            }
            Backend::Ollama(ollama, _) => {
                kv_cache_hit_pct = ollama::run_ollama_chat(
                    ollama,
                    &history,
                    &request,
                    options,
                    &mut full_content,
                    &mut reasoning_content,
                    &mut native_tool_calls,
                )
                .await?;
            }
            #[cfg(target_os = "macos")]
            Backend::MLX { model, .. } => {
                mlx::run_mlx_chat(
                    model,
                    &history,
                    &request,
                    &mut full_content,
                    &mut reasoning_content,
                    &mut native_tool_calls,
                )
                .await?;
            }
        }

        if native_tool_calls.is_empty() {
            // Never execute tool JSON that only appears inside the model's reasoning block.
            let extraction_source = if full_content.trim().is_empty() {
                reasoning_content.as_str()
            } else {
                full_content.as_str()
            };
            helpers::extract_tool_calls_from_text(extraction_source, false, &mut native_tool_calls)
                .await;

            if !native_tool_calls.is_empty()
                && let Some(pos) = full_content.find('{')
            {
                full_content.truncate(pos);
            }
        }

        if full_content.trim().is_empty()
            && !reasoning_content.trim().is_empty()
            && native_tool_calls.is_empty()
        {
            full_content = reasoning_content.clone();
            helpers::send_event(
                &request.event_tx,
                AgentEvent::StreamToken(full_content.clone()),
            );
        }

        Ok(InferenceOutput {
            content: full_content,
            reasoning: reasoning_content,
            native_tool_calls,
            kv_cache_hit_pct,
        })
    }

    pub async fn shutdown(&self, model: String) {
        init::shutdown_backend(self, model).await;
    }

    pub async fn generate_embeddings(&self, text: &str) -> Result<Vec<f32>> {
        let mut results = self.generate_batch_embeddings(&[text.to_string()]).await?;
        Ok(results.pop().unwrap_or_default())
    }

    pub async fn generate_batch_embeddings(&self, texts: &[String]) -> Result<Vec<Vec<f32>>> {
        init::embed_batch(self, texts).await
    }
}

impl Drop for Backend {
    fn drop(&mut self) {
        kill_all_spawned_processes();
    }
}
