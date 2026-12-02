#[cfg(target_os = "macos")]
use colored::Colorize;
use miette::{Result, miette};
#[cfg(target_os = "macos")]
use mistralrs::{
    EmbeddingRequest, GgufModelBuilder, MemoryGpuConfig, PagedAttentionMetaBuilder, PagedCacheType,
    TextModelBuilder,
};
use ollama_rs::Ollama;
use ollama_rs::generation::completion::request::GenerationRequest;
use ollama_rs::generation::embeddings::request::GenerateEmbeddingsRequest;
use ollama_rs::generation::parameters::{KeepAlive, TimeUnit};
use ollama_rs::models::ModelOptions;

#[cfg(target_os = "macos")]
use super::helpers::resolve_pa_budget_mb;
use super::helpers::{emit_backend_status, kill_all_spawned_processes, spawn_remote_ollama_tunnel};
use super::types::{AgentMode, Backend, BackendConfig};
use crate::tui::AgentEvent;

async fn build_remote_ollama_client(
    remote: &crate::OllamaRemoteConfig,
    prefix: &str,
    tx_opt: &Option<tokio::sync::mpsc::Sender<AgentEvent>>,
) -> Ollama {
    spawn_remote_ollama_tunnel(remote, prefix, tx_opt).await;

    if let Some(api_key) = &remote.api_key {
        let mut headers = reqwest::header::HeaderMap::new();
        let mut auth_value = reqwest::header::HeaderValue::from_str(&format!("Bearer {}", api_key))
            .unwrap_or_else(|_| reqwest::header::HeaderValue::from_static("Bearer INVALID"));
        auth_value.set_sensitive(true);
        headers.insert(reqwest::header::AUTHORIZATION, auth_value);

        let reqwest_client = reqwest::Client::builder()
            .default_headers(headers)
            .build()
            .unwrap_or_default();

        Ollama::builder()
            .host("http://localhost".to_string())
            .port(11435)
            .reqwest_client(reqwest_client)
            .build()
    } else {
        Ollama::builder()
            .host("http://localhost".to_string())
            .port(11435)
            .build()
    }
}

async fn build_ollama_client(
    ollama_remote: &Option<crate::OllamaRemoteConfig>,
    base_url: &Option<String>,
    tunnel_prefix: &str,
    tx_opt: &Option<tokio::sync::mpsc::Sender<AgentEvent>>,
) -> Ollama {
    if let Some(remote) = ollama_remote
        && remote.enabled.unwrap_or(false)
    {
        return build_remote_ollama_client(remote, tunnel_prefix, tx_opt).await;
    }

    let mut client = Ollama::default();
    if let Some(url_str) = base_url
        && let Ok(url) = url::Url::parse(url_str)
    {
        client = Ollama::from_url(url);
    }
    client
}

fn init_bridge_with_provider(
    mode: AgentMode,
    provider: crate::ai_bridge::ModelProvider,
    model_str: String,
    embedding_model: Option<String>,
) -> Result<(Backend, String)> {
    let models: Vec<String> = model_str
        .split(',')
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .collect();
    let bridge = crate::ai_bridge::TempestAiBridge::with_mode(
        mode,
        provider,
        models,
        embedding_model.filter(|m| !m.trim().is_empty() && m != "mxbai-embed-large"),
    )?;
    Ok((Backend::Bridge(bridge), model_str))
}

#[cfg(target_os = "macos")]
async fn load_mlx_model(
    config: &BackendConfig,
    tx_opt: &Option<tokio::sync::mpsc::Sender<AgentEvent>>,
) -> Result<mistralrs::Model> {
    let (repo, filename_prefix) = if let Some((_, tail)) = config.model.rsplit_once('/') {
        let prefix = tail.strip_suffix("-GGUF").unwrap_or(tail).to_string();
        (config.model.clone(), prefix)
    } else {
        (config.model.clone(), config.model.clone())
    };

    let is_gguf = repo.to_lowercase().contains("gguf")
        || std::path::Path::new(&repo)
            .extension()
            .is_some_and(|ext| ext == "gguf")
        || std::path::Path::new(&repo).is_dir()
            && std::fs::read_dir(&repo).is_ok_and(|mut dir| {
                dir.any(|entry| {
                    entry.is_ok_and(|e| e.file_name().to_string_lossy().ends_with(".gguf"))
                })
            });

    let paged_attn_cfg = if config.paged_attn {
        if is_gguf {
            emit_backend_status(
                tx_opt,
                format!(
                    "⚡ MLX: Initializing Paged Attention (Window: {} tokens)",
                    config.ctx_limit
                ),
                Some(format!(
                    "{} MLX: Initializing Paged Attention (Window: {} tokens)",
                    "⚡".yellow(),
                    config.ctx_limit
                )),
            )
            .await;
        }
        let limit_mb = resolve_pa_budget_mb(config.pa_memory_mb, tx_opt).await;
        Some(
            PagedAttentionMetaBuilder::default()
                .with_block_size(32)
                .with_gpu_memory(MemoryGpuConfig::MbAmount(limit_mb))
                .with_paged_cache_type(PagedCacheType::F8E4M3)
                .build()
                .map_err(|e| miette!("Failed to configure Paged Attention: {}", e))?,
        )
    } else {
        None
    };

    if is_gguf {
        let gguf_file = format!("{}-{}.gguf", filename_prefix, config.quant);
        let mut builder = GgufModelBuilder::new(&repo, vec![gguf_file])
            .with_logging()
            .with_prefix_cache_n(Some(16))
            .with_max_num_seqs(1);
        if let Some(cfg) = paged_attn_cfg {
            builder = builder.with_paged_attn(cfg);
        }
        builder
            .build()
            .await
            .map_err(|e| miette!("Failed to load MLX GGUF model: {}", e))
    } else {
        emit_backend_status(
            tx_opt,
            "⚡ MLX: Initializing Native Safetensors Backend...".to_string(),
            Some(format!(
                "{} MLX: Initializing Native Safetensors Backend...",
                "⚡".yellow()
            )),
        )
        .await;
        let mut builder = TextModelBuilder::new(&repo)
            .with_logging()
            .with_prefix_cache_n(Some(16))
            .with_max_num_seqs(1);
        if let Some(cfg) = paged_attn_cfg {
            builder = builder.with_paged_attn(cfg);
        }
        builder
            .build()
            .await
            .map_err(|e| miette!("Failed to load MLX Native model: {}", e))
    }
}

#[cfg(target_os = "macos")]
async fn init_mlx_backend(config: BackendConfig) -> Result<(Backend, String)> {
    let tx_opt = config.event_tx.lock().clone();
    emit_backend_status(
        &tx_opt,
        "🚀 Loading MLX Backend (Apple Silicon Neural Engine + GPU)...".to_string(),
        Some(format!(
            "{} Loading MLX Backend (Apple Silicon Neural Engine + GPU)...",
            "🚀".blue()
        )),
    )
    .await;
    emit_backend_status(
        &tx_opt,
        "📦 Note: Downloading/Verifying ~5GB model from Hugging Face if not cached...".to_string(),
        Some(format!(
            "{} Note: Downloading/Verifying model from Hugging Face if not cached...",
            "📦".blue()
        )),
    )
    .await;

    let kv_msg = format!(
        "⚡ [MLX]: Allocating Metal KV Cache ({}k context)...",
        config.ctx_limit / 1024
    );
    let kv_cli_msg = if config.paged_attn {
        format!(
            "{} [MLX]: Allocating Paged Attention KV Cache (M4 Optimized)...",
            "⚡".yellow()
        )
    } else {
        format!(
            "{} [MLX]: Allocating Metal KV Cache ({}k context)...",
            "⚡".yellow(),
            config.ctx_limit / 1024
        )
    };
    emit_backend_status(&tx_opt, kv_msg, Some(kv_cli_msg)).await;

    let mlx_model = load_mlx_model(&config, &tx_opt).await?;
    let fallback_client = build_ollama_client(
        &config.ollama_remote,
        &config.base_url,
        "[MLX Fallback]",
        &tx_opt,
    )
    .await;
    let embedding_model = config
        .embedding_model
        .unwrap_or_else(|| "mxbai-embed-large".to_string());
    Ok((
        Backend::MLX {
            model: std::sync::Arc::new(mlx_model),
            _ctx_limit: config.ctx_limit,
            embedder: None,
            ollama_fallback: Some(fallback_client),
            embedding_model,
        },
        config.model,
    ))
}

async fn init_kalosm_backend(config: BackendConfig) -> Result<(Backend, String)> {
    let tx_opt = config.event_tx.lock().clone();
    emit_backend_status(
        &tx_opt,
        "🚀 Initializing Kalosm Native Backend...".to_string(),
        None,
    )
    .await;

    let mut sys = sysinfo::System::new();
    sys.refresh_memory();
    let total_mb = sys.total_memory() / 1024 / 1024;
    if total_mb < 24000
        && (config.model.contains("Q8")
            || config.model.contains("q8")
            || config.model.contains("8_0"))
    {
        let warning = "⚠️  [SYSTEM WARNING]: Loading Q8_0 (~8.6GB) model on a low-RAM system (<24GB Unified Memory) may trigger swap space thrashing and freeze the computer. Q4_K_M is recommended, or use the optimized MLX backend.";
        emit_backend_status(&tx_opt, warning.to_string(), None).await;
        if tx_opt.is_some() {
            tokio::time::sleep(tokio::time::Duration::from_secs(4)).await;
        }
    }

    let engine = if config.model == "kalosm_default" || config.model.trim().is_empty() {
        kalosm::language::Llama::builder()
            .build()
            .await
            .map_err(|e| miette!("Failed to load default Kalosm model: {}", e))?
    } else if let Some((model_id, file)) = config.model.split_once("::") {
        let source = kalosm::language::FileSource::HuggingFace {
            model_id: model_id.to_string(),
            revision: "main".to_string(),
            file: file.to_string(),
        };
        kalosm::language::Llama::builder()
            .with_source(kalosm::language::LlamaSource::new(source))
            .build()
            .await
            .map_err(|e| miette!("Failed to load HuggingFace Kalosm model: {}", e))?
    } else if std::path::Path::new(&config.model).exists() {
        let source = kalosm::language::FileSource::Local(std::path::PathBuf::from(&config.model));
        kalosm::language::Llama::builder()
            .with_source(kalosm::language::LlamaSource::new(source))
            .build()
            .await
            .map_err(|e| miette!("Failed to load local Kalosm model: {}", e))?
    } else {
        return Err(miette!(
            "Invalid Kalosm model format: '{}'. Use 'kalosm_default', a local file path, or 'RepoID/Name::filename.gguf' for HF downloads.",
            config.model
        ));
    };

    Ok((
        Backend::Kalosm {
            model: config.model.clone(),
            engine: std::sync::Arc::new(tokio::sync::Mutex::new(Some(engine))),
        },
        config.model,
    ))
}

pub(super) async fn init_backend(config: BackendConfig) -> Result<(Backend, String)> {
    #[cfg(not(target_os = "macos"))]
    {
        let _ = config.quant;
        let _ = config.paged_attn;
        let _ = config.ctx_limit;
        let _ = config.pa_memory_mb;
    }

    match config.mode {
        AgentMode::Ollama => {
            let tx_opt = config.event_tx.lock().clone();
            let client =
                build_ollama_client(&config.ollama_remote, &config.base_url, "", &tx_opt).await;
            let embedding_model = config
                .embedding_model
                .unwrap_or_else(|| "mxbai-embed-large".to_string());
            Ok((Backend::Ollama(client, embedding_model), config.model))
        }
        AgentMode::MLX => {
            #[cfg(target_os = "macos")]
            {
                init_mlx_backend(config).await
            }
            #[cfg(not(target_os = "macos"))]
            {
                let mut fallback_client = Ollama::default();
                if let Some(url_str) = &config.base_url
                    && let Ok(url) = url::Url::parse(url_str)
                {
                    fallback_client = Ollama::from_url(url);
                }
                let embedding_model = config
                    .embedding_model
                    .unwrap_or_else(|| "mxbai-embed-large".to_string());
                Ok((
                    Backend::Ollama(fallback_client, embedding_model),
                    config.model,
                ))
            }
        }
        AgentMode::Bridge => {
            let url = config
                .base_url
                .unwrap_or_else(|| "http://127.0.0.1:11434/v1".to_string());
            init_bridge_with_provider(
                AgentMode::Bridge,
                crate::ai_bridge::ModelProvider::Ollama { base_url: url },
                config.model,
                config.embedding_model,
            )
        }
        AgentMode::LMStudio => {
            let url = config
                .base_url
                .unwrap_or_else(|| "http://127.0.0.1:1234/v1".to_string());
            init_bridge_with_provider(
                AgentMode::LMStudio,
                crate::ai_bridge::ModelProvider::OpenAI {
                    api_key: "lm-studio".to_string(),
                    base_url: Some(url),
                },
                config.model,
                config.embedding_model,
            )
        }
        AgentMode::Kalosm => init_kalosm_backend(config).await,
        AgentMode::Gemini => {
            let api_key = std::env::var("GEMINI_API_KEY").unwrap_or_default();
            if api_key.is_empty() {
                return Err(miette!(
                    "GEMINI_API_KEY environment variable is missing or empty."
                ));
            }
            let tx_opt = config.event_tx.lock().clone();
            emit_backend_status(
                &tx_opt,
                "🚀 Connecting to Google Gemini API...".to_string(),
                Some("🚀 Connecting to Google Gemini API...".to_string()),
            )
            .await;
            init_bridge_with_provider(
                AgentMode::Gemini,
                crate::ai_bridge::ModelProvider::Gemini { api_key },
                config.model,
                None,
            )
        }
        AgentMode::OpenAI => {
            let api_key = std::env::var("OPENAI_API_KEY").unwrap_or_default();
            if api_key.is_empty() {
                return Err(miette!(
                    "OPENAI_API_KEY environment variable is missing or empty."
                ));
            }
            init_bridge_with_provider(
                AgentMode::OpenAI,
                crate::ai_bridge::ModelProvider::OpenAI {
                    api_key,
                    base_url: config.base_url,
                },
                config.model,
                None,
            )
        }
        AgentMode::Anthropic => {
            let api_key = std::env::var("ANTHROPIC_API_KEY").unwrap_or_default();
            if api_key.is_empty() {
                return Err(miette!(
                    "ANTHROPIC_API_KEY environment variable is missing or empty."
                ));
            }
            let workspace_id = std::env::var("ANTHROPIC_WORKSPACE_ID").ok();
            init_bridge_with_provider(
                AgentMode::Anthropic,
                crate::ai_bridge::ModelProvider::Anthropic {
                    api_key,
                    workspace_id,
                },
                config.model,
                None,
            )
        }
        AgentMode::OpenRouter => {
            let api_key = std::env::var("OPENROUTER_API_KEY").unwrap_or_default();
            if api_key.is_empty() {
                return Err(miette!(
                    "OPENROUTER_API_KEY environment variable is missing or empty."
                ));
            }
            init_bridge_with_provider(
                AgentMode::OpenRouter,
                crate::ai_bridge::ModelProvider::OpenRouter { api_key },
                config.model,
                None,
            )
        }
    }
}

pub(super) async fn shutdown_backend(backend: &Backend, model: String) {
    kill_all_spawned_processes();
    match backend {
        Backend::Ollama(ollama, _) => {
            let options = ModelOptions::default().num_ctx(1).temperature(0.1);
            let request = GenerationRequest::new(model, "".to_string())
                .options(options)
                .keep_alive(KeepAlive::Until {
                    time: 0,
                    unit: TimeUnit::Seconds,
                });
            let _ = tokio::time::timeout(
                tokio::time::Duration::from_millis(1000),
                ollama.generate(request),
            )
            .await;
        }
        #[cfg(target_os = "macos")]
        Backend::MLX { .. } => {
            tokio::time::sleep(tokio::time::Duration::from_millis(10)).await;
        }
        Backend::Bridge(_) | Backend::Kalosm { .. } => {}
    }
}

pub(super) async fn embed_batch(backend: &Backend, texts: &[String]) -> Result<Vec<Vec<f32>>> {
    if texts.is_empty() {
        return Ok(Vec::new());
    }
    match backend {
        Backend::Ollama(ollama, embedding_model) => {
            let req =
                GenerateEmbeddingsRequest::new(embedding_model.clone(), texts.to_vec().into());
            let res = ollama
                .generate_embeddings(req)
                .await
                .map_err(|e| miette!("Ollama batch embedding failed: {}", e))?;
            Ok(res.embeddings)
        }
        #[cfg(target_os = "macos")]
        Backend::MLX {
            embedder,
            ollama_fallback,
            embedding_model,
            ..
        } => {
            if let Some(embed) = embedder {
                let mut builder = EmbeddingRequest::builder();
                for t in texts {
                    builder = builder.add_prompt(format!("passage: {}", t));
                }
                embed
                    .generate_embeddings(builder)
                    .await
                    .map_err(|e| miette!("MLX batch embedding failed: {}", e))
            } else if let Some(ollama) = ollama_fallback {
                let req =
                    GenerateEmbeddingsRequest::new(embedding_model.clone(), texts.to_vec().into());
                let res = ollama
                    .generate_embeddings(req)
                    .await
                    .map_err(|e| miette!("Ollama batch embedding fallback failed: {}", e))?;
                Ok(res.embeddings)
            } else {
                Err(miette!(
                    "MLX Embedder not loaded and no Ollama fallback available"
                ))
            }
        }
        Backend::Bridge(bridge) => {
            let mut results = Vec::with_capacity(texts.len());
            for t in texts {
                results.push(bridge.generate_embeddings(t.clone()).await?);
            }
            Ok(results)
        }
        Backend::Kalosm { .. } => Err(miette!("Embeddings not yet supported via Kalosm")),
    }
}
