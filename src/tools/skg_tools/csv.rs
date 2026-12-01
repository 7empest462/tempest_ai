// ==========================================
// 📊 SKG CSV QUERY TOOL — Native Skelegent Implementations
// ==========================================

use crate::tools::csv::{format_rows_as_json, format_rows_as_markdown};
use skg_tool::{ToolCallContext, ToolError};
use skg_tool_macro::skg_tool;
use std::fs::File;
use std::path::Path;

#[derive(serde::Deserialize, schemars::JsonSchema, Debug)]
#[serde(rename_all = "snake_case")]
pub enum CsvAction {
    InspectHeaders,
    GetRows,
    FilterByColumn,
}

// ── query_csv ─────────────────────────────────────────────────────────────────

#[skg_tool(
    name = "query_csv",
    description = "Parses and queries a local CSV file. Supports inspecting headers, pagination (limit/offset), and filtering by column."
)]
#[allow(
    clippy::too_many_arguments,
    reason = "skg_tool macro derives the JSON tool schema directly from this parameter list"
)]
pub async fn query_csv(
    csv_path: String,
    action: CsvAction,
    filter_column: Option<String>,
    filter_value: Option<String>,
    limit: Option<usize>,
    offset: Option<usize>,
    output_format: Option<String>,
    _ctx: &ToolCallContext,
) -> Result<serde_json::Value, ToolError> {
    let resolved_path = shellexpand::tilde(&csv_path).to_string();

    let res = tokio::task::spawn_blocking(move || {
        execute_csv_query(
            &resolved_path,
            action,
            filter_column,
            filter_value,
            limit,
            offset,
            output_format.as_deref(),
        )
    })
    .await
    .map_err(|e| ToolError::ExecutionFailed(format!("Task execution failed: {}", e)))??;

    Ok(serde_json::Value::String(res))
}

fn execute_csv_query(
    resolved_path: &str,
    action: CsvAction,
    filter_column: Option<String>,
    filter_value: Option<String>,
    limit: Option<usize>,
    offset: Option<usize>,
    output_format: Option<&str>,
) -> Result<String, ToolError> {
    if !Path::new(resolved_path).exists() {
        return Err(ToolError::ExecutionFailed(format!(
            "CSV file not found at: {}",
            resolved_path
        )));
    }

    let file = File::open(resolved_path)
        .map_err(|e| ToolError::ExecutionFailed(format!("Failed to open CSV file: {}", e)))?;
    let mut rdr = csv::ReaderBuilder::new()
        .has_headers(true)
        .from_reader(file);

    let headers = rdr
        .headers()
        .map_err(|e| ToolError::ExecutionFailed(format!("Failed to read CSV headers: {}", e)))?
        .clone();
    let header_list: Vec<String> = headers.iter().map(|s| s.to_string()).collect();
    let is_json = output_format == Some("json");

    match action {
        CsvAction::InspectHeaders => inspect_csv_headers(&header_list, is_json),
        CsvAction::GetRows => get_csv_rows(&mut rdr, &header_list, limit, offset, is_json),
        CsvAction::FilterByColumn => filter_csv_by_column(
            &mut rdr,
            &header_list,
            filter_column,
            filter_value,
            limit,
            offset,
            is_json,
        ),
    }
}

fn inspect_csv_headers(header_list: &[String], is_json: bool) -> Result<String, ToolError> {
    if is_json {
        let json_headers = serde_json::json!({
            "headers": header_list,
            "column_count": header_list.len(),
        });
        serde_json::to_string_pretty(&json_headers)
            .map_err(|e| ToolError::ExecutionFailed(format!("JSON serialization failed: {}", e)))
    } else {
        let mut output = format!("CSV Headers (Total columns: {}):\n\n", header_list.len());
        for (i, h) in header_list.iter().enumerate() {
            output.push_str(&format!("- Index {}: `{}`\n", i, h));
        }
        Ok(output)
    }
}

struct CsvPageFormat<'a> {
    offset: usize,
    limit: usize,
    count_key: &'a str,
    total_count: usize,
    markdown_prefix: &'a str,
    is_json: bool,
}

fn format_csv_page(
    header_list: &[String],
    records: &[csv::StringRecord],
    page: CsvPageFormat<'_>,
) -> Result<String, ToolError> {
    if page.is_json {
        let json_rows = format_rows_as_json(header_list, records);
        let mut map = serde_json::Map::new();
        map.insert(
            page.count_key.to_string(),
            serde_json::json!(page.total_count),
        );
        map.insert("offset".to_string(), serde_json::json!(page.offset));
        map.insert("limit".to_string(), serde_json::json!(page.limit));
        map.insert("rows".to_string(), serde_json::json!(json_rows));
        serde_json::to_string_pretty(&serde_json::Value::Object(map))
            .map_err(|e| ToolError::ExecutionFailed(format!("JSON serialization failed: {}", e)))
    } else {
        let table = format_rows_as_markdown(header_list, records);
        Ok(format!("{}:\n\n{}", page.markdown_prefix, table))
    }
}

fn get_csv_rows<R: std::io::Read>(
    rdr: &mut csv::Reader<R>,
    header_list: &[String],
    limit: Option<usize>,
    offset: Option<usize>,
    is_json: bool,
) -> Result<String, ToolError> {
    let limit_val = limit.unwrap_or(100).min(500);
    let offset_val = offset.unwrap_or(0);
    let mut records = Vec::new();
    let mut total_rows = 0;

    for result in rdr.records() {
        let record =
            result.map_err(|e| ToolError::ExecutionFailed(format!("Error parsing row: {}", e)))?;
        if total_rows >= offset_val && total_rows < offset_val + limit_val {
            records.push(record);
        }
        total_rows += 1;
    }

    let summary = format!(
        "Showing rows {}-{} of {} total rows",
        offset_val,
        offset_val + records.len(),
        total_rows
    );
    format_csv_page(
        header_list,
        &records,
        CsvPageFormat {
            offset: offset_val,
            limit: limit_val,
            count_key: "total_rows",
            total_count: total_rows,
            markdown_prefix: &summary,
            is_json,
        },
    )
}

fn filter_csv_by_column<R: std::io::Read>(
    rdr: &mut csv::Reader<R>,
    header_list: &[String],
    filter_column: Option<String>,
    filter_value: Option<String>,
    limit: Option<usize>,
    offset: Option<usize>,
    is_json: bool,
) -> Result<String, ToolError> {
    let filter_col = filter_column.ok_or_else(|| {
        ToolError::ExecutionFailed(
            "`filter_column` is required when action is `filter_by_column`".to_string(),
        )
    })?;
    let filter_val = filter_value.ok_or_else(|| {
        ToolError::ExecutionFailed(
            "`filter_value` is required when action is `filter_by_column`".to_string(),
        )
    })?;

    let col_idx = header_list
        .iter()
        .position(|h| h.eq_ignore_ascii_case(&filter_col))
        .ok_or_else(|| {
            ToolError::ExecutionFailed(format!(
                "Column `{}` not found in CSV. Available columns: {:?}",
                filter_col, header_list
            ))
        })?;

    let limit_val = limit.unwrap_or(100).min(500);
    let offset_val = offset.unwrap_or(0);
    let filter_val_lower = filter_val.to_lowercase();

    let mut matched_records = Vec::new();
    let mut matched_count = 0;

    for result in rdr.records() {
        let record =
            result.map_err(|e| ToolError::ExecutionFailed(format!("Error parsing row: {}", e)))?;
        if let Some(val) = record.get(col_idx)
            && val.to_lowercase().contains(&filter_val_lower)
        {
            if matched_count >= offset_val && matched_count < offset_val + limit_val {
                matched_records.push(record);
            }
            matched_count += 1;
        }
    }

    let summary = format!(
        "Showing matching rows {}-{} of {} total matches (Filter: `{}` contains `{}`)",
        offset_val,
        offset_val + matched_records.len(),
        matched_count,
        filter_col,
        filter_val
    );
    format_csv_page(
        header_list,
        &matched_records,
        CsvPageFormat {
            offset: offset_val,
            limit: limit_val,
            count_key: "matched_count",
            total_count: matched_count,
            markdown_prefix: &summary,
            is_json,
        },
    )
}
