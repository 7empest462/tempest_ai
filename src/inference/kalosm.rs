use futures::StreamExt;
use kalosm::language::*;
use miette::Result;
use ollama_rs::generation::chat::{ChatMessage, MessageRole};

use super::types::{ChatRequest, InferenceOutput};
use crate::tui::AgentEvent;

pub(super) async fn run_kalosm_chat(
    engine: &std::sync::Arc<tokio::sync::Mutex<Option<Llama>>>,
    history: &[ChatMessage],
    request: &ChatRequest,
) -> Result<InferenceOutput> {
    let mut full_content = String::with_capacity(65536);
    let mut engine_lock = engine.lock().await;
    if let Some(llama) = engine_lock.as_mut() {
        let mut prompt = String::new();
        for msg in history {
            match msg.role {
                MessageRole::System => {
                    prompt.push_str("<|im_start|>system\n");
                    prompt.push_str(&msg.content);
                    prompt.push_str("<|im_end|>\n");
                }
                MessageRole::User => {
                    prompt.push_str("<|im_start|>user\n");
                    prompt.push_str(&msg.content);
                    prompt.push_str("<|im_end|>\n");
                }
                MessageRole::Assistant => {
                    prompt.push_str("<|im_start|>assistant\n");
                    prompt.push_str(&msg.content);
                    prompt.push_str("<|im_end|>\n");
                }
                _ => {
                    prompt.push_str("<|im_start|>system\nTool Result:\n");
                    prompt.push_str(&msg.content);
                    prompt.push_str("<|im_end|>\n");
                }
            }
        }
        prompt.push_str("<|im_start|>assistant\n");

        let mut stream = llama.complete(&prompt);
        let mut token_count = 0;
        let kalosm_max_tokens: usize = request.sampling.context_size as usize / 4;

        while let Some(chunk) = stream.next().await {
            if request.stop.load(std::sync::atomic::Ordering::Relaxed) {
                break;
            }
            token_count += 1;
            if token_count > kalosm_max_tokens {
                break;
            }
            let chunk_str: String = chunk.to_string();
            full_content.push_str(&chunk_str);
            if let Some(tx) = request.event_tx.lock().clone() {
                let _ = tx.try_send(AgentEvent::StreamToken(chunk_str));
            }
        }

        drop(stream);
    }

    Ok(InferenceOutput {
        content: full_content,
        reasoning: String::new(),
        native_tool_calls: vec![],
        kv_cache_hit_pct: None,
    })
}
