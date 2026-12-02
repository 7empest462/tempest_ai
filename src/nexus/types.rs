use crate::agent::Agent;
use serde::{Deserialize, Serialize};
use ts_rs::TS;

#[derive(Debug, Serialize, Deserialize, TS)]
#[ts(export)]
#[serde(tag = "type", content = "payload")]
pub enum NexusRequest {
    Chat {
        message: String,
        #[serde(default)]
        #[ts(optional)]
        editor_context: Option<String>,
        #[serde(default)]
        #[ts(optional)]
        temperature: Option<f32>,
        #[serde(default)]
        #[ts(optional)]
        context_limit: Option<u64>,
        #[serde(default)]
        #[ts(optional)]
        role: Option<String>,
    },
    ListFiles {
        path: String,
    },
    ListFolderItems {
        path: String,
    },
    ReadFile {
        path: String,
    },
    WriteFile {
        path: String,
        content: String,
    },
    CreateFile {
        path: String,
    },
    CreateFolder {
        path: String,
    },
    DeleteItem {
        path: String,
    },
    RenameItem {
        old_path: String,
        new_path: String,
    },
    TerminalSpawn {},
    TerminalInput {
        data: String,
    },
    TerminalResize {
        cols: u16,
        rows: u16,
    },
    SearchFiles {
        query: String,
        path: String,
    },
    SafeModeApprove {},
    SafeModeReject {},
    StopStream {},
    AskUserResponse {
        answer: String,
    },
    GetHistory {},
    RollbackHistory {
        user_message_index: usize,
    },
    GetMemories {},
    ReviewApprove {},
    ReviewReject {},
    /// AI Game Master command: sends a WorldSpec JSON payload to the Forge plugin.
    #[cfg(feature = "game-master")]
    GameMasterCommand {
        #[ts(type = "any")]
        spec: serde_json::Value,
    },
    /// Player telemetry received from the Forge plugin (forwarded to Game Master).
    #[cfg(feature = "game-master")]
    PlayerTelemetryReport {
        #[ts(type = "any")]
        telemetry: serde_json::Value,
    },
    /// In-game player chat prompt sent from the Comm Terminal to Tempest AI.
    #[cfg(feature = "game-master")]
    PlayerChatPrompt {
        prompt: String,
        #[ts(type = "any")]
        context: serde_json::Value,
    },
    /// In-game chat response or directive message from Web Studio to in-game Comm Terminal.
    #[cfg(feature = "game-master")]
    SendCommMessage {
        sender: String,
        text: String,
    },
    /// Request the complete Living Tri-Species Social Graph & Story Arcs.
    #[cfg(feature = "game-master")]
    GetSocialGraph {},
    /// Generate a dynamic multi-stage branching story campaign from a prompt.
    #[cfg(feature = "game-master")]
    GenerateStoryArc {
        prompt: String,
    },
    /// Record an in-game action or gossip into the social memory store.
    #[cfg(feature = "game-master")]
    RecordSocialEvent {
        target_npc: Option<String>,
        target_faction: Option<String>,
        event_type: String,
        description: String,
        delta_trust: i32,
    },
    /// Generate a dynamic dialogue greeting and disposition for an NPC.
    #[cfg(feature = "game-master")]
    NpcDialoguePrompt {
        npc_name: String,
    },
}

#[cfg(feature = "game-master")]
#[derive(Debug, Clone, Serialize, Deserialize, TS)]
#[ts(export)]
pub struct PlayerTelemetryData {
    pub position: [f32; 3],
    pub health: f32,
    #[serde(default)]
    #[ts(optional)]
    pub max_health: Option<f32>,
    #[serde(default)]
    #[ts(optional)]
    pub health_packs: Option<u32>,
    #[serde(default)]
    #[ts(optional)]
    pub level: Option<u32>,
    #[serde(default)]
    #[ts(optional)]
    pub xp: Option<u32>,
    #[serde(default)]
    #[ts(optional)]
    pub skill_points: Option<u32>,
    #[serde(default)]
    #[ts(optional)]
    pub unlocked_perks: Option<Vec<String>>,
    #[serde(default)]
    #[ts(optional)]
    pub equipped_weapon: Option<String>,
    #[serde(default)]
    #[ts(optional)]
    pub equipped_armor: Option<String>,
    #[serde(default)]
    #[ts(optional)]
    pub equipped_axe: Option<String>,
    #[serde(default)]
    #[ts(optional)]
    pub has_flight_suit: Option<bool>,
    #[serde(default)]
    #[ts(optional)]
    pub ammo_pistol: Option<u32>,
    #[serde(default)]
    #[ts(optional)]
    pub ammo_revolver: Option<u32>,
    #[serde(default)]
    #[ts(optional)]
    pub ammo_rifle: Option<u32>,
    #[serde(default)]
    #[ts(optional)]
    pub ammo_sniper: Option<u32>,
    pub is_night: bool,
    pub gravity_boost: f32,
    #[serde(default)]
    #[ts(optional)]
    pub decay_phase: Option<String>,
    pub active_quest: String,
    #[serde(default)]
    #[ts(optional)]
    pub quest_progress: Option<u32>,
    pub is_underground: bool,
    pub is_flying: bool,
    #[serde(default)]
    #[ts(optional)]
    pub tamed_foxes: Option<u32>,
    #[serde(default)]
    #[ts(optional)]
    pub alien_companions: Option<Vec<String>>,
    #[serde(default)]
    #[ts(optional)]
    pub active_defenders: Option<u32>,
    #[serde(default)]
    #[ts(optional)]
    pub custom_crosshair_enabled: Option<bool>,
    #[ts(type = "any")]
    pub inventory: serde_json::Value,
}

#[derive(Debug, Serialize, Deserialize, TS)]
#[ts(export)]
#[serde(tag = "type", content = "payload")]
pub enum NexusResponse {
    Token {
        text: String,
    },
    Done,
    FileTree {
        items: Vec<FileItem>,
        current_path: String,
    },
    FolderItems {
        path: String,
        items: Vec<FileItem>,
    },
    FileContent {
        path: String,
        content: String,
    },
    Telemetry {
        cpu: f32,
        gpu: f32,
        ram: String,
    },
    Error {
        message: String,
    },
    TerminalOutput {
        data: String,
    },
    SearchResults {
        matches: Vec<SearchMatch>,
    },
    BackendInfo {
        backend: String,
        planner: String,
        executor: String,
        verifier: String,
        #[serde(default)]
        #[ts(optional)]
        features: Option<Vec<String>>,
    },
    AgentStateChange {
        state: String,
    },
    ActiveTools {
        tools: Vec<String>,
    },
    SafeModeRequest {
        rationale: String,
        diff: String,
    },
    TaskUpdate {
        task: String,
    },
    ReasoningToken {
        token: String,
    },
    StreamToken {
        token: String,
    },
    InferenceMetrics {
        #[serde(skip_serializing_if = "Option::is_none")]
        #[ts(optional)]
        tps: Option<u64>,
        #[serde(skip_serializing_if = "Option::is_none")]
        #[ts(optional)]
        ctx_used: Option<usize>,
        #[serde(skip_serializing_if = "Option::is_none")]
        #[ts(optional)]
        ctx_total: Option<u64>,
        #[serde(skip_serializing_if = "Option::is_none")]
        #[ts(optional)]
        kv_cache_hit_pct: Option<f32>,
        #[serde(skip_serializing_if = "Option::is_none")]
        #[ts(optional)]
        planning_duration_ms: Option<u64>,
        #[serde(skip_serializing_if = "Option::is_none")]
        #[ts(optional)]
        executing_duration_ms: Option<u64>,
        #[serde(skip_serializing_if = "Option::is_none")]
        #[ts(optional)]
        verifying_duration_ms: Option<u64>,
    },
    SentinelLog {
        sentinel: String,
        message: String,
    },
    ToolResult {
        name: String,
        #[ts(optional)]
        args: Option<String>,
        #[ts(optional)]
        output: Option<String>,
        success: bool,
    },
    AskUserRequest {
        question: String,
    },
    History {
        messages: Vec<WebChatMessage>,
    },
    Memories {
        memories: Vec<WebMemoryItem>,
    },
    ToolStart {
        name: String,
        #[ts(optional)]
        args: Option<String>,
    },
    TurnReviewRequest {
        diff: String,
        files: Vec<WebFileDiff>,
    },
    /// Game Master WorldSpec command broadcast to the Forge plugin.
    #[cfg(feature = "game-master")]
    GameMasterSpec {
        #[ts(type = "any")]
        spec: serde_json::Value,
    },
    /// Player telemetry snapshot from the running Bevy world.
    #[cfg(feature = "game-master")]
    PlayerTelemetry(Box<PlayerTelemetryData>),
    /// In-game Comm Terminal chat message broadcast.
    #[cfg(feature = "game-master")]
    CommMessage {
        sender: String,
        text: String,
        timestamp: String,
    },
    /// Living Tri-Species Social Graph & Story Arc snapshot.
    #[cfg(feature = "game-master")]
    SocialGraphData {
        #[ts(type = "any")]
        graph: serde_json::Value,
    },
    /// Dynamic NPC dialogue greeting with personality and memory recall.
    #[cfg(feature = "game-master")]
    NpcDialogueResponse {
        npc_name: String,
        greeting: String,
        disposition: String,
        trust: i32,
    },
}

#[derive(Serialize, Deserialize, Debug, Clone, TS)]
#[ts(export)]
pub struct WebMemoryItem {
    pub topic: String,
    pub content: String,
    #[ts(optional)]
    pub tags: Option<String>,
    pub updated_at: String,
}

#[derive(Serialize, Deserialize, Debug, Clone, TS)]
#[ts(export)]
pub struct WebFileDiff {
    pub path: String,
    pub original: String,
    pub modified: String,
}

#[derive(Serialize, Deserialize, Debug, Clone, TS)]
#[ts(export)]
pub struct WebChatMessage {
    pub id: String,
    pub role: String, // "system" | "ai" | "user"
    pub content: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    #[ts(optional)]
    pub reasoning: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    #[ts(optional)]
    pub tools: Option<Vec<WebToolCallResult>>,
}

#[derive(Serialize, Deserialize, Debug, Clone, TS)]
#[ts(export)]
pub struct WebToolCallResult {
    pub name: String,
    #[ts(optional)]
    pub args: Option<String>,
    #[ts(optional)]
    pub output: Option<String>,
    pub success: bool,
}

#[derive(Debug, Serialize, Deserialize, TS)]
#[ts(export)]
pub struct FileItem {
    pub name: String,
    pub is_dir: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize, TS)]
#[ts(export)]
pub struct SearchMatch {
    pub file: String,
    pub line: u32,
    pub content: String,
}

pub struct NexusState {
    pub agent: Agent,
    pub backend_id: String,
    pub planner_model: String,
    pub executor_model: String,
    pub verifier_model: String,
    pub broadcast_tx: tokio::sync::broadcast::Sender<String>,
    pub tool_tx: Option<tokio::sync::mpsc::Sender<crate::tui::ToolResponse>>,
    pub stop_flag: std::sync::Arc<std::sync::atomic::AtomicBool>,
    pub pending_review_checkpoints: std::sync::Arc<tokio::sync::Mutex<Option<usize>>>,
    #[cfg(feature = "game-master")]
    pub social_store: std::sync::Arc<tokio::sync::Mutex<crate::social_memory::SocialMemoryStore>>,
    #[cfg(feature = "game-master")]
    pub director:
        std::sync::Arc<tokio::sync::Mutex<crate::game_master_director::GameMasterDirector>>,
}
