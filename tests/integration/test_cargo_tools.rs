use serde_json::json;
use skg_tool::ToolDyn;
use tempest_ai::tools::rust::CrateSearchTool;
use tempest_ai::tools::{AgentTool, ToolContext};

async fn run_native_cargo_search(query: &str) -> String {
    let tool = tempest_ai::tools::skg_tools::rust::CargoSearchTool::new();
    let (_, skg_ctx) = ToolContext::mock_with_skg(10).unwrap();
    let res = tool
        .call(json!({ "query": query }), &skg_ctx)
        .await
        .unwrap();
    res.as_str().unwrap().to_string()
}

#[tokio::test]
async fn test_legacy_cargo_search_success() {
    let tool = CrateSearchTool;
    let (context, _) = ToolContext::mock_with_skg(10).unwrap();

    let args = json!({
        "query": "serde"
    });

    let res = tool.execute(&args, context).await.unwrap();
    assert!(res.contains("serde"));
}

#[tokio::test]
async fn test_native_cargo_search_success() {
    let res_str = run_native_cargo_search("serde").await;
    assert!(res_str.contains("serde"));
}

#[tokio::test]
async fn test_native_cargo_search_not_found() {
    let res_str = run_native_cargo_search("nonexistent_crate_z92jfkd8").await;
    assert!(
        res_str.contains("No crates found matching your query") || res_str.contains("search_web")
    );
}
