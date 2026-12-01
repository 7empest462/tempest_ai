use serde_json::json;
use std::fs;
use tempest_ai::tools::file::WriteFileTool;
use tempest_ai::tools::{AgentTool, ToolContext};
use tempfile::NamedTempFile;

fn make_mock_context() -> ToolContext {
    ToolContext::mock(1).unwrap()
}

async fn assert_write_file_unescaping(input_content: &str, expected_content: &str) -> String {
    let file = NamedTempFile::new().unwrap();
    let file_path = file.path().to_str().unwrap().to_string();

    let tool = WriteFileTool;
    let context = make_mock_context();

    let args = json!({
        "path": file_path,
        "content": input_content,
        "force_overwrite": true
    });

    let res = tool.execute(&args, context).await.unwrap();
    let content_written = fs::read_to_string(&file_path).unwrap();
    assert_eq!(content_written, expected_content);
    res
}

#[tokio::test]
async fn test_write_file_unescaping() {
    let res = assert_write_file_unescaping(
        "[package]\\nname = \"speed_test_crust\"\\nedition = \"2021\"",
        "[package]\nname = \"speed_test_crust\"\nedition = \"2021\"",
    )
    .await;
    assert!(res.contains("Successfully wrote"));
}

#[tokio::test]
async fn test_write_file_no_unescaping_when_newlines_exist() {
    // Contains actual newlines, so literal \n should NOT be unescaped
    let _ = assert_write_file_unescaping(
        "[package]\nname = \"speed_test_crust\"\\nedition = \"2021\"",
        "[package]\nname = \"speed_test_crust\"\\nedition = \"2021\"",
    )
    .await;
}
