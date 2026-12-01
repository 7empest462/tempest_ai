use serde_json::json;
use tempfile::NamedTempFile;

use skg_tool::ToolDyn;
use tempest_ai::tools::editing::MultiEditTool;
use tempest_ai::tools::{AgentTool, ToolContext};

fn make_mock_context() -> (ToolContext, skg_tool::ToolCallContext) {
    ToolContext::mock_with_skg(10).unwrap()
}

fn setup_temp_edit_file(original_content: &str) -> (NamedTempFile, String) {
    let file = NamedTempFile::new().unwrap();
    std::fs::write(file.path(), original_content).unwrap();
    let path_str = file.path().to_str().unwrap().to_string();
    (file, path_str)
}

async fn assert_legacy_multi_edit_error(
    original_content: &str,
    edits: serde_json::Value,
    expected_substr: &str,
) {
    let (_file, path_str) = setup_temp_edit_file(original_content);
    let (context, _) = make_mock_context();
    let args = json!({
        "path": path_str,
        "edits": edits,
    });
    let err = MultiEditTool
        .execute(&args, context)
        .await
        .unwrap_err()
        .to_string();
    assert!(err.contains(expected_substr));
}

#[tokio::test]
async fn test_legacy_multi_edit_success() {
    let (file, path_str) = setup_temp_edit_file("line 1\nline 2\nline 3\nline 4\nline 5\n");

    let (context, _) = make_mock_context();
    let args = json!({
        "path": path_str,
        "edits": [
            {
                "start_line": 1,
                "end_line": 2,
                "target": "line 2",
                "replacement": "line 2 modified"
            },
            {
                "start_line": 4,
                "end_line": 5,
                "target": "line 4",
                "replacement": "line 4 modified"
            }
        ]
    });

    let res = MultiEditTool.execute(&args, context).await.unwrap();
    assert!(res.contains("Successfully applied"));

    let new_content = std::fs::read_to_string(file.path()).unwrap();
    assert_eq!(
        new_content,
        "line 1\nline 2 modified\nline 3\nline 4 modified\nline 5\n"
    );
}

#[tokio::test]
async fn test_native_multi_edit_success() {
    let (file, path_str) = setup_temp_edit_file("rust rules\njava drools\npython cool\n");

    let tool = tempest_ai::tools::skg_tools::editing::MultiEditTool::new();
    let (_, skg_ctx) = make_mock_context();

    let args = json!({
        "path": path_str,
        "edits": [
            {
                "target": "rust rules",
                "replacement": "Rust is fast"
            },
            {
                "target": "python cool",
                "replacement": "Python is simple"
            }
        ]
    });

    let res = tool.call(args, &skg_ctx).await.unwrap();
    assert!(res.as_str().unwrap().contains("Successfully applied"));

    let new_content = std::fs::read_to_string(file.path()).unwrap();
    let expected = "Rust is fast\njava drools\nPython is simple\n";
    assert_eq!(new_content, expected);
}

#[tokio::test]
async fn test_multi_edit_target_not_found() {
    assert_legacy_multi_edit_error(
        "alpha\nbeta\ngamma\n",
        json!([
            {
                "target": "nonexistent",
                "replacement": "does not matter"
            }
        ]),
        "Target not found",
    )
    .await;
}

#[tokio::test]
async fn test_multi_edit_ambiguous_target() {
    let file = NamedTempFile::new().unwrap();
    let original_content = "match\nmatch\nmatch\n";
    std::fs::write(file.path(), original_content).unwrap();
    let path_str = file.path().to_str().unwrap().to_string();

    let tool = MultiEditTool;
    let (context, _) = make_mock_context();

    // Ambiguous globally
    let args = json!({
        "path": path_str,
        "edits": [
            {
                "target": "match",
                "replacement": "replaced"
            }
        ]
    });

    let res = tool.execute(&args, context.clone()).await;
    assert!(res.is_err());
    assert!(
        res.unwrap_err()
            .to_string()
            .contains("Multiple occurrences")
    );

    // Narrowed down to a single line -> should succeed!
    let args_narrowed = json!({
        "path": path_str,
        "edits": [
            {
                "start_line": 2,
                "end_line": 2,
                "target": "match",
                "replacement": "replaced"
            }
        ]
    });

    let res_narrowed = tool.execute(&args_narrowed, context).await.unwrap();
    assert!(res_narrowed.contains("Successfully applied"));

    let new_content = std::fs::read_to_string(file.path()).unwrap();
    assert_eq!(new_content, "match\nreplaced\nmatch\n");
}

#[tokio::test]
async fn test_multi_edit_overlapping_rejection() {
    assert_legacy_multi_edit_error(
        "abcdefgh\n",
        json!([
            {
                "target": "cde",
                "replacement": "X"
            },
            {
                "target": "def",
                "replacement": "Y"
            }
        ]),
        "Overlapping edits detected",
    )
    .await;
}

#[tokio::test]
async fn test_multi_edit_approval_preview() {
    let (_file, path_str) = setup_temp_edit_file("line 1\nline 2\n");

    let args = json!({
        "path": path_str,
        "edits": [
            {
                "target": "line 2",
                "replacement": "line 2 updated"
            }
        ]
    });

    let preview = MultiEditTool.get_approval_preview(&args).await.unwrap();
    for expected in [
        "Proposed multi-edit changes",
        "- line 2",
        "+ line 2 updated",
    ] {
        assert!(preview.contains(expected));
    }
}
