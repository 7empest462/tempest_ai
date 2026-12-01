use serde_json::json;
use std::io::Write;
use tempest_ai::tools::csv::QueryCsvTool;
use tempest_ai::tools::{AgentTool, ToolContext};
use tempfile::NamedTempFile;

async fn assert_csv_case(
    csv_contents: &str,
    mut args: serde_json::Value,
    expected_present: &[&str],
    expected_absent: &[&str],
) {
    let mut file = NamedTempFile::new().unwrap();
    write!(file, "{csv_contents}").unwrap();
    args["csv_path"] = json!(file.path().to_str().unwrap());
    let res = QueryCsvTool
        .execute(&args, ToolContext::mock(1).unwrap())
        .await
        .unwrap();
    for needle in expected_present {
        assert!(res.contains(needle), "expected `{needle}` in: {res}");
    }
    for needle in expected_absent {
        assert!(!res.contains(needle), "unexpected `{needle}` in: {res}");
    }
}

#[tokio::test]
async fn test_csv_tool_inspect_headers() {
    assert_csv_case(
        "name,age,city\nAlice,30,New York\nBob,25,San Francisco\n",
        json!({ "action": "inspect_headers" }),
        &["name", "age", "city", "Index 0"],
        &[],
    )
    .await;
}

#[tokio::test]
async fn test_csv_tool_get_rows() {
    assert_csv_case(
        "name,age,city\nAlice,30,New York\nBob,25,San Francisco\nCharlie,35,Seattle\n",
        json!({ "action": "get_rows", "limit": 2, "offset": 0 }),
        &["Alice", "Bob"],
        &["Charlie"],
    )
    .await;
}

#[tokio::test]
async fn test_csv_tool_filter_by_column() {
    assert_csv_case(
        "name,age,city\nAlice,30,New York\nBob,25,San Francisco\nCharlie,35,New York\n",
        json!({
            "action": "filter_by_column",
            "filter_column": "city",
            "filter_value": "new york"
        }),
        &["Alice", "Charlie"],
        &["Bob"],
    )
    .await;
}
