static THEME_REGEX: std::sync::OnceLock<Option<regex::Regex>> = std::sync::OnceLock::new();

pub(super) fn get_theme_regex() -> Option<&'static regex::Regex> {
    THEME_REGEX
        .get_or_init(|| regex::Regex::new(r#"(?m)^tui_theme\s*=\s*".*""#).ok())
        .as_ref()
}

pub(super) fn persist_theme_to_config(theme_name: &str) {
    let Ok(mut content) = std::fs::read_to_string("config.toml") else {
        return;
    };
    if let Some(re) = get_theme_regex()
        && re.is_match(&content)
    {
        content = re
            .replace(&content, &format!(r#"tui_theme = "{}""#, theme_name))
            .into_owned();
    } else if content.contains("[🧹 BASE SETTINGS]") {
        content = content.replace(
            "[🧹 BASE SETTINGS]",
            &format!("[🧹 BASE SETTINGS]\ntui_theme = \"{}\"", theme_name),
        );
    } else {
        content.push_str(&format!("\ntui_theme = \"{}\"\n", theme_name));
    }
    let _ = std::fs::write("config.toml", content);
}

pub enum AgentEvent {
    SystemUpdate(String), // Telemetry
    Thinking(Option<String>),
    RequestInput(String, String), // (tool_name, question)
    RequestPrivileges {
        rationale: String,
        response_tx: tokio::sync::mpsc::Sender<ToolResponse>,
    },
    StreamToken(String),
    ReasoningToken(String),
    SubagentStatus(Option<String>),
    ContextStatus {
        used: usize,
        total: u64,
        kv_cache_hit_pct: Option<f32>,
    },
    SentinelUpdate {
        active: Vec<String>,
        log: String,
    },
    TelemetryMetrics {
        cpu: Option<u64>,
        gpu: Option<u64>,
        ram: Option<u64>,
        tps: Option<u64>,
    },
    CommandOutput(String),
    EditorEdit {
        path: String,
        content: String,
    },
    ShowManual(String),
    AgentError(String),
    AgentStateChange(String),
    ActiveTools(Vec<String>),
    TaskUpdate(String),
    ToolSuccess {
        name: String,
        args: Option<String>,
        output: Option<String>,
    },
    ToolError {
        name: String,
        error: String,
        args: Option<String>,
    },
    ToolStart {
        name: String,
        args: Option<String>,
    },
    PhaseDurations {
        planning_ms: u64,
        executing_ms: u64,
        verifying_ms: u64,
    },
}

pub enum ToolResponse {
    Confirmed(bool),
    Text(String),
    Error(String),
}

pub(super) enum TuiEvent {
    AudioChunk(String),
    AudioStatus(String),
}

#[derive(Debug, Clone)]
pub struct ExplorerEntry {
    pub name: String,
    pub is_dir: bool,
    pub size: u64,
    pub modified: Option<chrono::DateTime<chrono::Local>>,
}

#[derive(Debug, Clone, Copy)]
pub enum AudioCommand {
    Start,
    Stop,
}
