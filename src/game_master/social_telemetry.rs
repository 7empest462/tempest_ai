// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

// ─── Tri-Species Living Social Graph & Narrative ──────────────────────────────

/// Tri-Species Social & Narrative specification payload.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema, Default)]
pub struct SocialSpec {
    /// Update faction reputation: `[("ZolyrianCouncil", 15), ("LithariCircle", -10), ...]`
    #[serde(skip_serializing_if = "Option::is_none")]
    pub faction_standings: Option<Vec<FactionStanding>>,

    /// Direct memory injection into specific NPCs.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub npc_memories: Option<Vec<NpcMemoryInjection>>,

    /// Set trust ratings toward the player: `[("Geomancer Korvath", 50), ...]`
    #[serde(skip_serializing_if = "Option::is_none")]
    pub npc_trust: Option<Vec<NpcTrustUpdate>>,

    /// Inject or advance dynamic branching story arcs.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub story_arcs: Option<Vec<StoryArcSpec>>,

    /// Broadcast gossip rumors across the village network.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub broadcast_gossip: Option<Vec<GossipBroadcast>>,
}

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct FactionStanding {
    pub faction: String,
    pub standing: i32, // -100 to +100
}

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct NpcMemoryInjection {
    pub npc_name: String,
    pub description: String,
    pub delta_trust: i32,
    pub event_type: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct NpcTrustUpdate {
    pub npc_name: String,
    pub trust: i32, // -100 to +100
}

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct StoryArcSpec {
    pub arc_id: String,
    pub title: String,
    pub synopsis: String,
    pub sponsoring_faction: String,
    pub active_stage: u32,
    pub is_completed: bool,
    pub stages: Vec<StoryStageSpec>,
}

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct StoryStageSpec {
    pub stage_index: u32,
    pub title: String,
    pub objective: String,
    pub assigned_npc: String,
    pub target_location: String,
    pub required_item: Option<String>,
    pub required_count: u32,
    pub current_progress: u32,
    pub is_completed: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct GossipBroadcast {
    pub origin_npc: String,
    pub rumor_text: String,
    pub target_faction: Option<String>,
    pub delta_trust: i32,
}

// ─── Player Telemetry (Forge → Tempest AI) ────────────────────────────────────

/// Periodic telemetry sent from the Forge plugin back to Tempest AI
/// so the Game Master can make context-aware decisions.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct PlayerTelemetry {
    /// Player world position `[x, y, z]`.
    pub position: [f32; 3],
    /// Current health (0.0 = dead).
    pub health: f32,
    /// Max health.
    pub max_health: f32,
    /// Whether it's currently nighttime.
    pub is_night: bool,
    /// Current black hole gravity boost (0.0–1.0).
    pub gravity_boost: f32,
    /// Active orbital decay phase (e.g. "Stable", "Approaching", "TidalDisruption", "Consumed").
    #[serde(default)]
    pub decay_phase: Option<String>,
    /// Active quest ID string.
    pub active_quest: String,
    /// Quest progress counter.
    pub quest_progress: u32,
    /// Is the player underground (caves/basement).
    pub is_underground: bool,
    /// Is the player flying the repaired starship.
    pub is_flying: bool,
    /// Number of tamed fox companions.
    pub tamed_foxes: u32,
    /// Number of active robot defenders.
    pub active_defenders: u32,
    /// Key inventory counts.
    pub inventory: TelemetryInventory,
}

/// Condensed inventory snapshot for AI decision-making.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema, Default)]
pub struct TelemetryInventory {
    #[serde(default)]
    pub gold: u32,
    #[serde(default)]
    pub platinum: u32,
    #[serde(default)]
    pub silver: u32,
    #[serde(default)]
    pub copper: u32,
    #[serde(default)]
    pub crystal_shards: u32,
    #[serde(default)]
    pub alien_tech: u32,
    #[serde(default)]
    pub wood: u32,
    #[serde(default)]
    pub iron: u32,
    #[serde(default)]
    pub steel: u32,
    #[serde(default)]
    pub granite: u32,
    #[serde(default)]
    pub robot_parts: u32,
    #[serde(default)]
    pub fox_pelt: u32,
    #[serde(default)]
    pub alien_pelt: u32,
    #[serde(default)]
    pub kangaroo_fur: u32,
    #[serde(default)]
    pub alien_feather: u32,
    #[serde(default)]
    pub monster_core: u32,
    #[serde(default)]
    pub titan_core: u32,
    #[serde(default)]
    pub starship_repaired: bool,
}
