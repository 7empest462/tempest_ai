use miette::Result;
use serde_json::Value;
use std::io::Write;
use std::sync::Arc;
use tempest_ai::tool_rag::{ALWAYS_ON_TOOLS, ToolVectorIndex, categorize_tool, cosine_similarity};

#[derive(serde::Deserialize, schemars::JsonSchema)]
struct DummyArgs {}

struct MockTool {
    name: &'static str,
    desc: &'static str,
}

impl skg_tool::ToolDyn for MockTool {
    fn name(&self) -> &str {
        self.name
    }

    fn description(&self) -> &str {
        self.desc
    }

    fn input_schema(&self) -> Value {
        let mut settings = schemars::generate::SchemaSettings::draft07();
        settings.inline_subschemas = true;
        let payload = settings
            .into_generator()
            .into_root_schema_for::<DummyArgs>();
        serde_json::to_value(payload).unwrap_or(Value::Object(Default::default()))
    }

    fn call(
        &self,
        _input: Value,
        _ctx: &skg_tool::ToolCallContext,
    ) -> std::pin::Pin<
        Box<
            dyn std::future::Future<Output = std::result::Result<Value, skg_tool::ToolError>>
                + Send
                + '_,
        >,
    > {
        Box::pin(async move { Ok(Value::String("mocked".to_string())) })
    }
}

#[tokio::main]
async fn main() -> Result<()> {
    let mut out = std::io::stdout();
    let _ = writeln!(
        out,
        "🧪 [TEST]: Starting Tool RAG & Vector similarity verification tests..."
    );

    verify_always_on_tools(&mut out)?;
    verify_cosine_similarity(&mut out)?;
    verify_tool_categorization(&mut out)?;
    verify_fallback_index_and_resolve(&mut out).await?;

    let _ = writeln!(
        out,
        "🎉 [TEST SUCCESS]: All Tool RAG integration tests passed!"
    );
    Ok(())
}

fn verify_always_on_tools(out: &mut impl Write) -> Result<()> {
    let _ = writeln!(out, "🔍 Testing ALWAYS_ON_TOOLS integrity...");
    for tool in [
        "read_file",
        "write_file",
        "run_command",
        "ask_user",
        "query_schema",
    ] {
        if !ALWAYS_ON_TOOLS.contains(&tool) {
            return Err(miette::miette!(
                "ALWAYS_ON_TOOLS missing required tool '{}'",
                tool
            ));
        }
    }
    let _ = writeln!(out, "✅ ALWAYS_ON_TOOLS integrity passed!");
    Ok(())
}

fn verify_cosine_similarity(out: &mut impl Write) -> Result<()> {
    let _ = writeln!(out, "📐 Testing cosine similarity logic...");
    let v1 = vec![1.0, 0.0, 0.0];
    let v2 = vec![0.0, 1.0, 0.0];
    let v3 = vec![-1.0, 0.0, 0.0];
    let v4 = vec![1.0, 2.0, 3.0];
    let v5 = vec![4.0, 5.0, 6.0];
    for (label, sim, expected) in [
        ("Identical", cosine_similarity(&v1, &v1), 1.0),
        ("Orthogonal", cosine_similarity(&v1, &v2), 0.0),
        ("Opposite", cosine_similarity(&v1, &v3), -1.0),
        // dot = 4+10+18 = 32; norm4 = sqrt(14), norm5 = sqrt(77) => 32 / sqrt(1078) ≈ 0.9746318
        ("Non-trivial", cosine_similarity(&v4, &v5), 0.9746318),
    ] {
        if (sim - expected).abs() >= 1e-5 {
            return Err(miette::miette!(
                "{} vectors similarity should be {}, got {}",
                label,
                expected,
                sim
            ));
        }
    }

    for (lhs, rhs) in [
        (&[][..], &[][..]),
        (&[1.0][..], &[][..]),
        (&[1.0][..], &[1.0, 2.0][..]),
    ] {
        let sim_edge = cosine_similarity(lhs, rhs);
        if sim_edge.abs() >= f32::EPSILON {
            return Err(miette::miette!(
                "Edge-case cosine similarity should be 0.0, got {}",
                sim_edge
            ));
        }
    }
    let _ = writeln!(out, "✅ Cosine similarity checks passed!");
    Ok(())
}

fn verify_tool_categorization(out: &mut impl Write) -> Result<()> {
    let _ = writeln!(out, "🏷️ Testing tool categorization patterns...");
    for (tool, expected) in [
        ("git_status", "git"),
        ("git_action", "git"),
        ("read_file", "filesystem"),
        ("write_file", "filesystem"),
        ("search_web", "web"),
        ("run_command", "execution"),
        ("cargo_check", "rust"),
        ("skg_demo", "skelegent"),
        ("query_schema", "general"),
    ] {
        let actual = categorize_tool(tool);
        if actual != expected {
            return Err(miette::miette!(
                "categorize_tool({:?}) expected {:?}, got {:?}",
                tool,
                expected,
                actual
            ));
        }
    }
    let _ = writeln!(out, "✅ Tool categorization checks passed!");
    Ok(())
}

async fn verify_fallback_index_and_resolve(out: &mut impl Write) -> Result<()> {
    let _ = writeln!(out, "🛡️ Testing ToolVectorIndex fallback initialization...");
    let mock_tools: Vec<Arc<dyn skg_tool::ToolDyn>> = [
        ("read_file", "Read file contents"),
        ("write_file", "Write file contents"),
        ("git_status", "Show git status"),
        ("search_web", "Search the web"),
    ]
    .into_iter()
    .map(|(name, desc)| Arc::new(MockTool { name, desc }) as Arc<dyn skg_tool::ToolDyn>)
    .collect();

    let index = ToolVectorIndex::build_fallback(&mock_tools);
    if !index.is_empty() {
        return Err(miette::miette!(
            "Fallback index should have 0 embedded entries, got {}",
            index.len()
        ));
    }
    if index.all_tools().len() != 4 {
        return Err(miette::miette!(
            "Should retain all 4 tools in all_tools metadata, got {}",
            index.all_tools().len()
        ));
    }

    let offline_backend = tempest_ai::inference::Backend::Ollama(
        ollama_rs::Ollama::default(),
        "mxbai-embed-large".to_string(),
    );
    let resolve_res = index
        .resolve("Find some files", &offline_backend, None)
        .await;
    match resolve_res {
        Ok((selected_tools, _log)) => {
            let _ = writeln!(
                out,
                "ℹ️ Ollama is online/reachable. Resolved {} tools.",
                selected_tools.len()
            );
            if selected_tools.is_empty() {
                return Err(miette::miette!("Resolved tools list should not be empty"));
            }
        }
        Err(e) => {
            let _ = writeln!(
                out,
                "ℹ️ Ollama is offline/unavailable (expected on clean environments): {}",
                e
            );
        }
    }
    let _ = writeln!(
        out,
        "✅ ToolVectorIndex fallback initialization & resolution checks passed!"
    );
    Ok(())
}
