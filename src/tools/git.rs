use super::{AgentTool, ToolContext};
use crate::tools::execution::RunCommandTool;
use async_trait::async_trait;
use miette::{IntoDiagnostic, Result};
use ollama_rs::generation::tools::ToolInfo;
use schemars::JsonSchema;
use serde::Deserialize;
use serde_json::{Value, json};

#[derive(Deserialize, JsonSchema)]
pub struct GitStatusArgs {}

pub struct GitStatusTool;

#[async_trait]
impl AgentTool for GitStatusTool {
    fn name(&self) -> &'static str {
        "git_status"
    }
    fn description(&self) -> &'static str {
        "Lists all changed and untracked files in the current repository."
    }
    fn tool_info(&self) -> ToolInfo {
        crate::tools::build_tool_info::<GitStatusArgs>(self)
    }

    async fn execute(&self, _args: &Value, context: ToolContext) -> Result<String> {
        let exec_args = json!({ "command": "git status -s" });
        let out = RunCommandTool.execute(&exec_args, context).await?;
        if out.contains("clean") || out.trim().is_empty() {
            Ok("No changes detected.".to_string())
        } else {
            Ok(out)
        }
    }
}

async fn run_git_command(
    command: String,
    timeout_seconds: Option<u64>,
    context: ToolContext,
) -> Result<String> {
    let exec_args = match timeout_seconds {
        Some(timeout) => json!({ "command": command, "timeout_seconds": timeout }),
        None => json!({ "command": command }),
    };
    RunCommandTool.execute(&exec_args, context).await
}

async fn parse_and_run_git<A: serde::de::DeserializeOwned>(
    args: &Value,
    context: ToolContext,
    timeout_seconds: Option<u64>,
    build_cmd: impl FnOnce(A) -> String,
) -> Result<String> {
    let typed_args: A = serde_json::from_value(args.clone()).into_diagnostic()?;
    run_git_command(build_cmd(typed_args), timeout_seconds, context).await
}

fn escape_git_args(args: &[String]) -> String {
    args.iter()
        .map(|a| format!("'{}'", a.replace("'", "'\\''")))
        .collect::<Vec<_>>()
        .join(" ")
}

#[derive(Deserialize, JsonSchema)]
pub struct GitDiffArgs {
    /// Optional path to a specific file to diff.
    pub path: Option<String>,
}

pub struct GitDiffTool;

#[async_trait]
impl AgentTool for GitDiffTool {
    fn name(&self) -> &'static str {
        "git_diff"
    }
    fn description(&self) -> &'static str {
        "Shows changes for a specific file or the entire repository."
    }
    fn tool_info(&self) -> ToolInfo {
        crate::tools::build_tool_info::<GitDiffArgs>(self)
    }

    async fn execute(&self, args: &Value, context: ToolContext) -> Result<String> {
        parse_and_run_git::<GitDiffArgs>(args, context, None, |a| {
            format!("git diff {}", a.path.unwrap_or_default())
        })
        .await
    }
}

#[derive(Deserialize, JsonSchema)]
pub struct GitCommitArgs {
    /// Commit message
    pub message: String,
}

pub struct GitCommitTool;

#[async_trait]
impl AgentTool for GitCommitTool {
    fn name(&self) -> &'static str {
        "git_commit"
    }
    fn description(&self) -> &'static str {
        "Stages and commits changes with a given message."
    }
    fn is_modifying(&self) -> bool {
        true
    }
    fn tool_info(&self) -> ToolInfo {
        crate::tools::build_tool_info::<GitCommitArgs>(self)
    }

    async fn execute(&self, args: &Value, context: ToolContext) -> Result<String> {
        let typed_args: GitCommitArgs = serde_json::from_value(args.clone()).into_diagnostic()?;
        run_git_command("git add .".to_string(), Some(30), context.clone()).await?;

        let commit_args = json!({ "args": ["commit", "-m", &typed_args.message] });
        GitActionTool.execute(&commit_args, context).await
    }
}

#[derive(Deserialize, JsonSchema)]
pub struct GitActionArgs {
    /// Array of string arguments for git.
    pub args: Vec<String>,
}

pub struct GitActionTool;

#[async_trait]
impl AgentTool for GitActionTool {
    fn name(&self) -> &'static str {
        "git_action"
    }
    fn description(&self) -> &'static str {
        "Natively executes a secure 'git' command. Provide arguments as an array of strings (e.g., ['push', 'origin', 'main'])."
    }
    fn is_modifying(&self) -> bool {
        true
    }
    fn tool_info(&self) -> ToolInfo {
        crate::tools::build_tool_info::<GitActionArgs>(self)
    }

    async fn execute(&self, json_args: &Value, context: ToolContext) -> Result<String> {
        parse_and_run_git::<GitActionArgs>(json_args, context, Some(60), |a| {
            format!("git {}", escape_git_args(&a.args))
        })
        .await
    }
}
