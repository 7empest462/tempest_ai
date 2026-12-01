use fuzzy_matcher::FuzzyMatcher;
use fuzzy_matcher::skim::SkimMatcherV2;
use rat_focus::HasFocus;
use ratatui_textarea::TextArea;
use std::path::PathBuf;
use syntect::highlighting::ThemeSet;
use syntect::parsing::SyntaxSet;

use super::events::{AudioCommand, ExplorerEntry, ToolResponse};

pub struct App {
    pub input_buffer: rat_text::text_area::TextAreaState,
    pub messages: Vec<String>,
    pub current_stream: String,
    pub active_tool: Option<String>,
    pub telemetry_text: String,
    pub should_quit: bool,
    pub agent_mode: String,
    pub thinking_msg: Option<String>,
    pub reasoning_buffer: String,
    pub reasoning_lines: usize,
    pub reasoning_scroll: u16,
    pub list_state: ratatui::widgets::ListState,
    pub auto_scroll: bool,
    pub animation_tick: u32,
    pub pending_input: Option<(String, String)>,
    pub input_response_buffer: String,
    pub pending_privilege_request: Option<(String, tokio::sync::mpsc::Sender<ToolResponse>)>,
    pub context_used: usize,
    pub context_total: u64,
    pub kv_cache_hit_pct: Option<f32>,
    pub active_sentinels: Vec<String>,
    pub sentinel_log: Vec<String>,
    pub engine_status: Option<String>,
    pub focus: rat_focus::Focus,
    pub explorer_focus: rat_focus::FocusFlag,
    pub viewer_focus: rat_focus::FocusFlag,
    pub reasoning_focus: rat_focus::FocusFlag,
    pub show_reasoning: bool,
    pub show_explorer: bool,
    pub explorer_files: Vec<ExplorerEntry>,
    pub explorer_state: ratatui::widgets::ListState,
    pub current_explorer_dir: std::path::PathBuf,
    pub command_output: Vec<String>,
    pub syntax_set: SyntaxSet,
    pub theme_set: ThemeSet,
    // --- 📊 SPARKLINE STATE ---
    pub cpu_history: Vec<u64>,
    pub gpu_history: Vec<u64>,
    pub ram_history: Vec<u64>,
    pub tps_history: Vec<u64>, // Tokens Per Second
    // --- ⌨️ COMMAND PALETTE STATE ---
    pub show_command_palette: bool,

    pub command_palette_options: Vec<String>,
    pub command_palette_state: rat_menu::popup_menu::PopupMenuState,

    // --- 📂 EXPLORER CONTEXT MENU ---
    pub show_context_menu: bool,
    pub context_menu_options: Vec<String>,
    pub context_menu_state: rat_menu::popup_menu::PopupMenuState,
    pub current_theme: String,
    pub explorer_root: PathBuf,
    pub explorer_query: String,
    pub matcher: SkimMatcherV2,
    // --- 📄 VIEWER STATE ---
    pub viewer_content: Option<(String, String)>, // (path, content)
    pub viewer_scroll: u16,
    pub viewer_editor: Option<TextArea<'static>>,
    pub is_editing: bool,
    pub is_recording: bool,
    pub recording_status: Option<String>,
    pub audio_cmd_tx: Option<tokio::sync::mpsc::Sender<AudioCommand>>,
}

impl App {
    pub fn new(initial_theme: String) -> Self {
        let input_state = rat_text::text_area::TextAreaState::default();
        Self {
            input_buffer: input_state,
            messages: Vec::new(),
            current_stream: String::new(),
            active_tool: None,
            telemetry_text: "Initializing systems...".to_string(),
            should_quit: false,
            agent_mode: "IDLE".to_string(),
            thinking_msg: None,
            reasoning_buffer: String::new(),
            reasoning_lines: 0,
            reasoning_scroll: 0,
            list_state: ratatui::widgets::ListState::default(),
            auto_scroll: true,
            animation_tick: 0,
            pending_input: None,
            input_response_buffer: String::new(),
            pending_privilege_request: None,
            context_used: 0,
            context_total: 0,
            kv_cache_hit_pct: None,
            active_sentinels: Vec::new(),
            sentinel_log: Vec::new(),
            engine_status: None,
            focus: rat_focus::Focus::default(),
            explorer_focus: rat_focus::FocusFlag::new().with_name("Explorer"),
            viewer_focus: rat_focus::FocusFlag::new().with_name("Viewer"),
            reasoning_focus: rat_focus::FocusFlag::new().with_name("Reasoning"),
            show_reasoning: false,
            show_explorer: false,
            explorer_files: Vec::new(),
            explorer_state: ratatui::widgets::ListState::default(),
            current_explorer_dir: std::env::current_dir()
                .unwrap_or_else(|_| std::path::PathBuf::from(".")),
            command_output: Vec::new(),
            syntax_set: SyntaxSet::load_defaults_newlines(),
            theme_set: ThemeSet::load_defaults(),
            cpu_history: Vec::new(),
            gpu_history: Vec::new(),
            ram_history: Vec::new(),
            tps_history: Vec::new(),
            show_command_palette: false,

            command_palette_options: vec![
                "Hot-Swap: DeepSeek R1 (Distill)".to_string(),
                "Hot-Swap: Qwen 2.5 Coder".to_string(),
                "Toggle Safe Mode: ON/OFF".to_string(),
                "Recall: Latest Memory Item".to_string(),
                "System: Compact Context".to_string(),
                "Sentinel: Toggle Hardcore Mode".to_string(),
                "Theme: Base16 Ocean (Dark)".to_string(),
                "Theme: Base16 Mocha".to_string(),
                "Theme: Base16 Eighties".to_string(),
                "Theme: Solarized (Dark)".to_string(),
                "Theme: Solarized (Light)".to_string(),
            ],
            command_palette_state: rat_menu::popup_menu::PopupMenuState::default(),
            show_context_menu: false,
            context_menu_options: Vec::new(),
            context_menu_state: rat_menu::popup_menu::PopupMenuState::default(),
            current_theme: initial_theme,
            explorer_root: std::env::current_dir()
                .unwrap_or_else(|_| std::path::PathBuf::from(".")),
            explorer_query: String::new(),
            matcher: SkimMatcherV2::default(),
            viewer_content: None,
            viewer_scroll: 0,
            viewer_editor: None,
            is_editing: false,
            is_recording: false,
            recording_status: None,
            audio_cmd_tx: None,
        }
    }

    pub fn refresh_explorer(&mut self) {
        let mut files = Vec::new();

        if self.current_explorer_dir != self.explorer_root {
            files.push(ExplorerEntry {
                name: "..".to_string(),
                is_dir: true,
                size: 0,
                modified: None,
            });
        }

        if let Ok(entries) = std::fs::read_dir(&self.current_explorer_dir) {
            for entry in entries.filter_map(|e| e.ok()) {
                let name = entry.file_name().to_string_lossy().into_owned();
                let metadata = entry.metadata().ok();
                let is_dir = metadata.as_ref().map(|m| m.is_dir()).unwrap_or(false);
                let size = metadata.as_ref().map(|m| m.len()).unwrap_or(0);
                let modified = metadata
                    .as_ref()
                    .and_then(|m| m.modified().ok())
                    .map(chrono::DateTime::<chrono::Local>::from);

                if !self.explorer_query.is_empty()
                    && self
                        .matcher
                        .fuzzy_match(&name, &self.explorer_query)
                        .is_none()
                {
                    continue;
                }

                if name.starts_with('.') && name != ".." {
                    continue;
                }
                if name == "target" || name == "node_modules" {
                    continue;
                }

                files.push(ExplorerEntry {
                    name,
                    is_dir,
                    size,
                    modified,
                });
            }
        }

        use rayon::prelude::*;
        files.par_sort_by(|a, b| {
            if a.is_dir != b.is_dir {
                b.is_dir.cmp(&a.is_dir)
            } else {
                a.name.to_lowercase().cmp(&b.name.to_lowercase())
            }
        });
        self.explorer_files = files;
    }

    pub fn rebuild_focus(&mut self) {
        use rat_focus::FocusBuilder;
        let mut b = FocusBuilder::new(Some(self.focus.clone()));

        b.widget(&self.input_buffer);
        if self.show_explorer {
            b.widget(&self.explorer_focus);
        }
        if self.viewer_content.is_some() {
            b.widget(&self.viewer_focus);
        }
        if self.show_reasoning {
            b.widget(&self.reasoning_focus);
        }
        if self.show_command_palette {
            b.widget(&self.command_palette_state);
        }
        if self.show_context_menu {
            b.widget(&self.context_menu_state);
        }

        self.focus = b.build();

        if !self.input_buffer.is_focused()
            && !self.explorer_focus.get()
            && !self.viewer_focus.get()
            && !self.reasoning_focus.get()
            && !self.command_palette_state.is_focused()
            && !self.context_menu_state.is_focused()
        {
            self.focus.focus(&self.input_buffer);
        }
    }

    pub fn push_message(&mut self, msg: String) {
        self.messages.push(msg);
        if self.messages.len() > 1000 {
            self.messages.remove(0);
        }
        if self.input_buffer.is_focused() {
            self.list_state
                .select(Some(self.messages.len().saturating_sub(1)));
        }
    }

    pub fn generate_file_suggestions(&self, file_path: &str) -> Vec<String> {
        let extension = std::path::Path::new(file_path)
            .extension()
            .and_then(|s| s.to_str())
            .unwrap_or("");

        match extension {
            "rs" => vec![
                "Fix issues in this file".to_string(),
                "Explain this module".to_string(),
                "Add error handling".to_string(),
                "Refactor for better readability".to_string(),
                "Generate unit tests".to_string(),
            ],
            "toml" | "yaml" | "yml" => vec![
                "Explain this config".to_string(),
                "Optimize dependencies".to_string(),
                "Check for schema errors".to_string(),
            ],
            "md" => vec![
                "Improve documentation flow".to_string(),
                "Check for broken links".to_string(),
                "Summarize this document".to_string(),
            ],
            _ => vec![
                "Explain this file".to_string(),
                "Improve this code".to_string(),
                "Add documentation".to_string(),
            ],
        }
    }

    pub fn get_general_suggestions(&self) -> Vec<String> {
        vec![
            "Help me plan a new feature".to_string(),
            "Debug the current build".to_string(),
            "Review recent changes".to_string(),
            "Optimize performance".to_string(),
            "Search for TODOs in project".to_string(),
        ]
    }
}
