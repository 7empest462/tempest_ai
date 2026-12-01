use crate::inference::{Backend, SamplingConfig};
use miette::Result;
use ollama_rs::generation::chat::{ChatMessage, MessageRole};
use ollama_rs::models::ModelOptions;
use std::sync::Arc;
use std::sync::OnceLock;

// SKG types
use skg_context_engine::{Context, Rule};

pub struct ContextLimit(pub usize);

static TOKENIZER: OnceLock<Option<&'static tiktoken::CoreBpe>> = OnceLock::new();

/// Count tokens for a single string using the cached BPE tokenizer.
pub fn count_tokens(text: &str) -> usize {
    let enc = TOKENIZER.get_or_init(|| {
        tiktoken::get_encoding("qwen2")
            .or_else(|| tiktoken::get_encoding("deepseek_v3"))
            .or_else(|| tiktoken::get_encoding("cl100k_base"))
    });
    match enc {
        Some(bpe) => bpe.count(text),
        None => text.len().div_ceil(4),
    }
}

/// Counts tokens using tiktoken's real BPE tokenizer (qwen2 encoding).
pub fn estimate_tokens(messages: &[ChatMessage]) -> usize {
    let mut total = 0;
    for msg in messages {
        total += count_tokens(&msg.content);
        if let Some(ref thinking) = msg.thinking {
            total += count_tokens(thinking);
        }
        if !msg.tool_calls.is_empty()
            && let Ok(serialized) = serde_json::to_string(&msg.tool_calls)
        {
            total += count_tokens(&serialized);
        }
        total += 4;
    }
    total
}

/// Estimate tokens on layer0 messages
pub fn estimate_tokens_layer0(messages: &[layer0::context::Message]) -> usize {
    let mut total = 0;
    for msg in messages {
        total += count_tokens(&msg.text_content());
        total += 4;
    }
    total
}

/// Helper mapping from ChatMessage to layer0 Message
pub fn to_layer0_messages(messages: &[ChatMessage]) -> Vec<layer0::context::Message> {
    messages
        .iter()
        .map(|msg| {
            let role = match msg.role {
                MessageRole::System => layer0::context::Role::System,
                MessageRole::User => layer0::context::Role::User,
                MessageRole::Assistant => layer0::context::Role::Assistant,
                MessageRole::Tool => layer0::context::Role::User, // Map to User for generic rule processing
            };
            let content = if msg.role == MessageRole::Tool {
                format!("[TOOL RESULT]: {}", msg.content)
            } else {
                let mut c = msg.content.clone();
                if let Some(ref thinking) = msg.thinking
                    && !thinking.is_empty()
                    && !c.contains("<think>")
                {
                    c = format!("<think>\n{}\n</think>\n{}", thinking, c);
                }
                if !msg.tool_calls.is_empty()
                    && let Ok(serialized) = serde_json::to_string(&msg.tool_calls)
                {
                    c = format!("<tool_calls>\n{}\n</tool_calls>\n{}", serialized, c);
                }
                c
            };
            layer0::context::Message::new(role, layer0::content::Content::text(content))
        })
        .collect()
}

/// Helper mapping from layer0 Message to ChatMessage
pub fn to_chat_messages(messages: &[layer0::context::Message]) -> Vec<ChatMessage> {
    messages
        .iter()
        .map(|msg| {
            let role = match msg.role {
                layer0::context::Role::System => MessageRole::System,
                layer0::context::Role::User => MessageRole::User,
                layer0::context::Role::Assistant => MessageRole::Assistant,
                _ => MessageRole::User,
            };
            let content = msg.text_content().to_string();
            let (final_role, mut content) =
                if let Some(stripped) = content.strip_prefix("[TOOL RESULT]: ") {
                    (MessageRole::Tool, stripped.to_string())
                } else {
                    (role, content)
                };

            let mut tool_calls = Vec::new();
            if let Some(start_idx) = content.find("<tool_calls>\n")
                && let Some(end_idx) = content.find("\n</tool_calls>\n")
                && let Some(json_str) = content.get(start_idx + "<tool_calls>\n".len()..end_idx)
                && let Ok(parsed) =
                    serde_json::from_str::<Vec<ollama_rs::generation::tools::ToolCall>>(json_str)
            {
                tool_calls = parsed;
                let before = content.get(..start_idx).unwrap_or("");
                let after = content
                    .get(end_idx + "\n</tool_calls>\n".len()..)
                    .unwrap_or("");
                content = format!("{}{}", before, after);
            }

            let mut thinking = None;
            if let Some(start_idx) = content.find("<think>\n")
                && let Some(end_idx) = content.find("\n</think>\n")
                && let Some(think_str) = content.get(start_idx + "<think>\n".len()..end_idx)
            {
                thinking = Some(think_str.to_string());
                let before = content.get(..start_idx).unwrap_or("");
                let after = content.get(end_idx + "\n</think>\n".len()..).unwrap_or("");
                content = format!("{}{}", before, after);
            }

            ChatMessage {
                role: final_role,
                content,
                images: None,
                tool_calls,
                thinking,
            }
        })
        .collect()
}

/// Returns true if the estimated token count exceeds the trigger threshold.
pub fn needs_compaction(messages: &[ChatMessage], ctx_limit: u64) -> bool {
    let estimated = estimate_tokens(messages);
    let focal_cap = if ctx_limit > 100_000 {
        (ctx_limit as f64 * 0.85) as usize
    } else {
        20000
    };
    let threshold = ((ctx_limit as f64 * 0.85) as usize).min(focal_cap);
    estimated > threshold
}

// ==========================================
// 🔌 SKG PRE-INFERENCE CONTEXT OPERATIONS
// ==========================================

pub struct RunwayReportOp;

#[async_trait::async_trait]
impl skg_context_engine::ContextOp for RunwayReportOp {
    type Output = ();

    async fn execute(
        &self,
        ctx: &mut skg_context_engine::Context,
    ) -> std::result::Result<(), skg_context_engine::EngineError> {
        let limit = ctx
            .extensions
            .get::<ContextLimit>()
            .map(|l| l.0)
            .unwrap_or(20000);
        let current_tokens = estimate_tokens_layer0(&ctx.messages);
        let report = generate_runway_report(current_tokens, limit as u64);

        if let Some(system_msg) = ctx
            .messages
            .first_mut()
            .filter(|m| m.role == layer0::context::Role::System)
        {
            let mut content = system_msg.text_content().to_string();
            if let Some(pos) = content.find("\n\n[SESSION RUNWAY STATUS]") {
                content.truncate(pos);
            }
            content.push_str("\n\n");
            content.push_str(&report);
            system_msg.content = layer0::content::Content::text(content);
        }
        Ok(())
    }
}

pub struct VectorCompactionOp {
    pub backend: Backend,
    pub sub_model: String,
    pub vector_brain: Arc<parking_lot::Mutex<crate::vector_brain::VectorBrain>>,
    pub brain_path: std::path::PathBuf,
}

fn layer0_role_label(role: &layer0::context::Role) -> &'static str {
    match role {
        layer0::context::Role::User => "User",
        layer0::context::Role::Assistant => "Assistant",
        layer0::context::Role::System => "System",
        _ => "Other",
    }
}

fn collect_compaction_chunks(target_messages: &[layer0::context::Message]) -> Vec<String> {
    let mut current_chunk = String::new();
    let mut chunks_to_embed = Vec::new();
    for msg in target_messages {
        current_chunk.push_str(&format!(
            "{}: {}\n\n",
            layer0_role_label(&msg.role),
            msg.text_content()
        ));
        if msg.role == layer0::context::Role::Assistant || current_chunk.len() > 1200 {
            let chunk_text = current_chunk.trim().to_string();
            if !chunk_text.is_empty() {
                chunks_to_embed.push(chunk_text);
            }
            current_chunk.clear();
        }
    }
    let chunk_text = current_chunk.trim().to_string();
    if !chunk_text.is_empty() {
        chunks_to_embed.push(chunk_text);
    }
    chunks_to_embed
}

async fn index_compaction_chunks(
    backend: &Backend,
    vector_brain: &Arc<parking_lot::Mutex<crate::vector_brain::VectorBrain>>,
    brain_path: &std::path::Path,
    target_messages: &[layer0::context::Message],
) {
    for chunk in collect_compaction_chunks(target_messages) {
        if let Ok(embedding) = backend.generate_embeddings(&chunk).await {
            let mut brain = vector_brain.lock();
            brain.add_entry(
                chunk,
                embedding,
                "context_compaction".to_string(),
                std::collections::HashMap::new(),
            );
        }
    }

    let brain = vector_brain.lock();
    let _ = brain.save_to_disk(brain_path);
}

fn build_compaction_summary_prompt(
    target_messages: &[layer0::context::Message],
    pressure_pct: f64,
    ratio: &str,
    intensity: &str,
) -> String {
    let mut summary_context = String::new();
    for msg in target_messages {
        summary_context.push_str(&format!(
            "{}: {}\n\n",
            layer0_role_label(&msg.role),
            msg.text_content()
        ));
    }

    format!(
        "### TASK: CONTEXT DENSITY COMPACTION (Pressure: {:.1}%)\n\
        You are a high-speed context compressor. Summarize the following session history.\n\n\
        ### DENSITY TARGET: {}\n\
        {}\n\n\
        ### RULES:\n\
        1. OUTPUT DENSITY: Achieve the target ratio above.\n\
        2. TECHNICAL PRESERVATION: Retain all tool calls, file paths, PIDs, and error codes.\n\
        3. NO LOGORRHEA: Do NOT use phrases like 'The user and assistant discussed...'.\n\
        4. NO VERBATIM: Do not repeat long blocks of text.\n\
        5. NO PREAMBLE: Start immediately with the summary.\n\
        \n### CONVERSATION STREAM:\n{}",
        pressure_pct, ratio, intensity, summary_context
    )
}

async fn request_compaction_summary(
    backend: &Backend,
    sub_model: &str,
    summary_prompt: String,
) -> Option<String> {
    match backend {
        Backend::Ollama(ollama, _) => {
            let options = ModelOptions::default()
                .temperature(0.01)
                .top_p(0.9)
                .repeat_penalty(1.1)
                .num_ctx(4096);
            let mut coordinator = ollama_rs::coordinator::Coordinator::new(
                ollama.clone(),
                sub_model.to_string(),
                vec![],
            )
            .options(options)
            .think(ollama_rs::generation::parameters::ThinkType::Low);

            let chat_fut =
                coordinator.chat(vec![ChatMessage::new(MessageRole::User, summary_prompt)]);
            match tokio::time::timeout(tokio::time::Duration::from_secs(30), chat_fut).await {
                Ok(Ok(response)) => {
                    let mut text = response.message.content;
                    if let Some(thinking) = response.message.thinking
                        && !thinking.is_empty()
                    {
                        text = format!("<think>\n{}\n</think>\n{}", thinking, text);
                    }
                    Some(text)
                }
                _ => None,
            }
        }
        _ => {
            let sampling = SamplingConfig {
                temperature: 0.01,
                top_p: 0.9,
                repeat_penalty: 1.1,
                context_size: 4096,
            };
            let stop = Arc::new(std::sync::atomic::AtomicBool::new(false));
            let event_tx = Arc::new(parking_lot::Mutex::new(None));
            let cloned_backend = backend.clone();
            let chat_fut = cloned_backend.stream_chat(crate::inference::ChatRequest {
                model: sub_model.to_string(),
                history: vec![ChatMessage::new(MessageRole::User, summary_prompt)],
                sampling,
                event_tx,
                stop,
                system_prompt: "".to_string(),
                on_tool_call: None,
                tool_registry: None,
            });
            match tokio::time::timeout(tokio::time::Duration::from_secs(30), chat_fut).await {
                Ok(Ok(response)) => Some(response.content),
                _ => None,
            }
        }
    }
}

fn apply_salience_fallback_compaction(
    ctx: &mut skg_context_engine::Context,
    target_messages: &[layer0::context::Message],
    compaction_target_range: std::ops::Range<usize>,
    head_size: usize,
    threshold: usize,
) {
    let total_used = estimate_tokens_layer0(&ctx.messages);
    let target_used = estimate_tokens_layer0(target_messages);
    let reserved_tokens = total_used.saturating_sub(target_used);
    let remaining_budget = if threshold > reserved_tokens {
        threshold - reserved_tokens
    } else {
        1000
    };

    let config = skg_context::SaliencePackingConfig {
        token_budget: remaining_budget,
        lambda: 0.7,
        default_salience: 0.5,
        reorder_for_recall: true,
        chars_per_token: 4,
    };

    let mut compactor = skg_context::salience_packing_compactor(config);
    let compacted_target = compactor(target_messages);
    ctx.messages
        .splice(compaction_target_range, compacted_target);

    let panic_message = layer0::context::Message::new(
        layer0::context::Role::System,
        layer0::content::Content::text("⚠️ [CRITICAL OVERLOAD]: Summarization model error or timeout (30s). Old history mathematically compacted using salience packing to restore stability.".to_string()),
    );
    ctx.messages.insert(head_size, panic_message);
}

#[async_trait::async_trait]
impl skg_context_engine::ContextOp for VectorCompactionOp {
    type Output = ();

    async fn execute(
        &self,
        ctx: &mut skg_context_engine::Context,
    ) -> std::result::Result<(), skg_context_engine::EngineError> {
        let limit = ctx
            .extensions
            .get::<ContextLimit>()
            .map(|l| l.0)
            .unwrap_or(20000);
        let current_tokens = estimate_tokens_layer0(&ctx.messages);

        let focal_cap = if limit > 100_000 {
            (limit as f64 * 0.85) as usize
        } else {
            20000
        };
        let threshold = ((limit as f64 * 0.85) as usize).min(focal_cap);

        if current_tokens <= threshold || ctx.messages.len() <= 6 {
            return Ok(());
        }

        let pressure_pct = (current_tokens as f64 / limit as f64 * 100.0).min(100.0);
        let (ratio, intensity) = if pressure_pct > 90.0 {
            (
                "10x",
                "CRITICAL: Maximum density required. Drop all conversational filler. Preserve ONLY raw technical facts, paths, and tool results.",
            )
        } else {
            (
                "5x",
                "Standard density. Distill history while retaining technical context and logic flow.",
            )
        };

        // Zone Protection: Indices 0..3 and last 6 messages remain untouched.
        let head_size = 3.min(ctx.messages.len() - 1);
        let tail_size = 6.min(ctx.messages.len() - head_size - 1);
        let compaction_target_range = head_size..(ctx.messages.len() - tail_size);
        let target_messages: Vec<layer0::context::Message> = ctx
            .messages
            .get(compaction_target_range.clone())
            .unwrap_or(&[])
            .to_vec();

        index_compaction_chunks(
            &self.backend,
            &self.vector_brain,
            &self.brain_path,
            &target_messages,
        )
        .await;

        let summary_prompt =
            build_compaction_summary_prompt(&target_messages, pressure_pct, ratio, intensity);

        match request_compaction_summary(&self.backend, &self.sub_model, summary_prompt).await {
            Some(summary_text) => {
                let summary_message = layer0::context::Message::new(
                    layer0::context::Role::System,
                    layer0::content::Content::text(format!(
                        "[CONTEXT SUMMARY - COMPACTED]:\n{}",
                        summary_text
                    )),
                );
                ctx.messages
                    .splice(compaction_target_range, std::iter::once(summary_message));
            }
            None => apply_salience_fallback_compaction(
                ctx,
                &target_messages,
                compaction_target_range,
                head_size,
                threshold,
            ),
        }

        Ok(())
    }
}

/// Compacts the middle of the history by summarizing it using the sub-agent model,
/// running the skg-context-engine pipeline natively under the hood.
pub async fn compact_history(
    backend: &Backend,
    sub_model: &str,
    messages: Vec<ChatMessage>,
    ctx_limit: u64,
    vector_brain: &Arc<parking_lot::Mutex<crate::vector_brain::VectorBrain>>,
    brain_path: &std::path::Path,
) -> Result<Vec<ChatMessage>> {
    let layer0_msgs = to_layer0_messages(&messages);
    let mut ctx = Context::new();
    ctx.messages = layer0_msgs;
    ctx.extensions.insert(ContextLimit(ctx_limit as usize));

    // Register runway monitor rule
    let runway_rule = Rule::when("Context Runway Monitor", 100, |_| true, RunwayReportOp);
    ctx.add_rule(runway_rule);

    // Run compaction operator
    let compaction_op = VectorCompactionOp {
        backend: backend.clone(),
        sub_model: sub_model.to_string(),
        vector_brain: Arc::clone(vector_brain),
        brain_path: brain_path.to_path_buf(),
    };

    match ctx.run(compaction_op).await {
        Ok(_) => Ok(to_chat_messages(&ctx.messages)),
        Err(e) => Err(miette::miette!(
            "SKG context compaction pipeline failed: {:?}",
            e
        )),
    }
}

/// Generates a status report for the agent to understand its remaining context "runway".
pub fn generate_runway_report(used: usize, total: u64) -> String {
    let runway_pct = if total > 0 {
        ((total as f64 - used as f64) / total as f64) * 100.0
    } else {
        0.0
    };

    let emoji = if runway_pct > 50.0 {
        "🟢"
    } else if runway_pct > 20.0 {
        "🟡"
    } else {
        "🔴"
    };

    let instruction = if runway_pct > 20.0 {
        "Continue with normal depth and research. Your mental runway is clear."
    } else if runway_pct > 10.0 {
        "CAUTION: Context window is becoming dense. Please begin consolidating your thoughts and provide more focused, concise answers."
    } else {
        "URGENT: Context window is nearly full. Please prioritize providing the final solution or summary for the user immediately before more turns are taken."
    };

    format!(
        "\n[SESSION RUNWAY STATUS] {}\n- Used: {} tokens\n- Limit: {} tokens\n- Remaining: {:.1}%\n\nDIRECTIVE: {}",
        emoji, used, total, runway_pct, instruction
    )
}
