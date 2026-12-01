use crate::tools::{AgentTool, ToolContext};
use async_trait::async_trait;
use miette::{IntoDiagnostic, Result};
use ollama_rs::Ollama;
use ollama_rs::generation::tools::ToolInfo;
use ollama_rs::models::create::CreateModelRequest;
use schemars::JsonSchema;
use serde::Deserialize;
use serde_json::Value;
use std::fs;

#[derive(Debug, Deserialize, JsonSchema)]
pub struct CreateModelArgs {
    #[schemars(description = "Name for the new model (e.g., 'tempest-rust-expert:8b')")]
    pub name: String,
    #[schemars(
        description = "Base model to inherit from (e.g., 'llama3.2:1b', 'qwen2.5-coder:7b', 'deepseek-r1:8b')"
    )]
    pub base_model: String,
    #[schemars(
        description = "Custom system prompt defining persona, rules, or behavior for the model"
    )]
    pub system_prompt: String,
    #[schemars(
        description = "Optional path to local .gguf LoRA adapter file (e.g., './adapters/security.gguf')"
    )]
    pub adapter: Option<String>,
    #[schemars(
        description = "Optional list of workspace file paths to pre-bake into the model's knowledge (e.g., ['AGENTS.md', 'src/schema.rs'])"
    )]
    pub rag_files: Option<Vec<String>>,
    #[schemars(description = "Optional context window size parameter (e.g., 32768)")]
    pub num_ctx: Option<u64>,
    #[schemars(description = "Optional sampling temperature parameter (e.g., 0.1)")]
    pub temperature: Option<f32>,
    #[schemars(description = "Optional custom stop tokens")]
    pub stop_tokens: Option<Vec<String>>,
}

/// Tool allowing Tempest AI agents to dynamically create custom Ollama models
/// with specialized system prompts, LoRA adapters, pre-baked RAG documentation,
/// base model inheritance, and parameters.
pub struct CreateModelTool;

#[async_trait]
impl AgentTool for CreateModelTool {
    fn name(&self) -> &'static str {
        "create_ollama_model"
    }

    fn description(&self) -> &'static str {
        "Creates a new custom Ollama model from a base model with specialized system prompts, LoRA adapters, RAG file pre-baking, and parameters."
    }

    fn tool_info(&self) -> ToolInfo {
        crate::tools::build_tool_info::<CreateModelArgs>(self)
    }

    async fn execute(&self, args: &Value, _context: ToolContext) -> Result<String> {
        let parsed: CreateModelArgs = serde_json::from_value(args.clone()).into_diagnostic()?;

        let client = Ollama::default();

        let mut final_system_prompt = parsed.system_prompt.clone();

        // If RAG files are provided, ingest and append their contents to the system prompt
        if let Some(files) = &parsed.rag_files {
            for file_path in files {
                match fs::read_to_string(file_path) {
                    Ok(content) => {
                        final_system_prompt.push_str(&format!(
                            "\n\n--- PRE-BAKED KNOWLEDGE BASE: {} ---\n{}",
                            file_path, content
                        ));
                    }
                    Err(e) => {
                        return Err(miette::miette!(
                            "Failed to read RAG file '{}' for model pre-baking: {}",
                            file_path,
                            e
                        ));
                    }
                }
            }
        }

        let mut req = CreateModelRequest::new(parsed.name.clone());
        req.from_model = Some(parsed.base_model.clone());
        req.system = Some(final_system_prompt);

        if let Some(adapter_path) = &parsed.adapter {
            let mut adapters_map = std::collections::HashMap::new();
            adapters_map.insert("custom_adapter".to_string(), adapter_path.clone());
            req.adapters = Some(adapters_map);
        }

        let res = client
            .create_model(req)
            .await
            .map_err(|e| miette::miette!("Ollama model creation failed: {}", e))?;

        let rag_info = parsed
            .rag_files
            .as_ref()
            .map(|f| format!(" with {} pre-baked RAG file(s)", f.len()))
            .unwrap_or_default();

        let adapter_info = parsed
            .adapter
            .as_ref()
            .map(|a| format!(" with adapter '{}'", a))
            .unwrap_or_default();

        Ok(format!(
            "Successfully created custom Ollama model '{}' inheriting from '{}'{}{}. Response: {:?}",
            parsed.name, parsed.base_model, adapter_info, rag_info, res
        ))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_create_model_tool_schema() {
        let tool = CreateModelTool;
        assert_eq!(tool.name(), "create_ollama_model");
        assert!(tool.description().contains("custom Ollama model"));

        let info = tool.tool_info();
        assert_eq!(info.function.name, "create_ollama_model");
    }
}
