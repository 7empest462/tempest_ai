// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

//! # Game Master Module
//!
//! Defines the **WorldSpec** schema — a structured JSON command payload that Tempest AI
//! generates and the Tempest Rising **Forge** plugin consumes to mutate the live Bevy ECS world.
//!
//! The AI Game Master can control:
//! - Terrain heightmaps and biome splatmaps
//! - Celestial bodies (binary suns, black hole moon, doomed Neptune planet orbit)
//! - Nighttime gravity anomalies (super-jump physics)
//! - Creature AI behavior and spawning
//! - Modular snap-building and procedural wall construction
//! - Mansion puzzle state and house secrets
//! - Quest narratives and NPC dialogue injection
//! - Player effects (heal, teleport, inventory)
//! - Alien village barter economy and trade ratios
//! - Companion foxes and emergency robot defender spawns

use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

// ─── Top-Level WorldSpec ──────────────────────────────────────────────────────

/// The master command payload sent from Tempest AI to the Forge plugin.
/// Every field is optional — the AI sends only the fields it wants to change.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema, Default)]
pub struct WorldSpec {
    // --- Terrain & Environment ---
    /// Modify terrain heightmap, biomes, and splatmap weights.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub terrain: Option<TerrainSpec>,

    /// Override weather conditions (fog, storm intensity).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub weather: Option<WeatherSpec>,

    /// Override the day/night cycle phase (elapsed time in seconds).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub time_of_day: Option<f32>,

    // --- Celestial Bodies ---
    /// Control binary suns, black hole moon, and the doomed Neptune planet.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub celestial: Option<CelestialSpec>,

    // --- Structures & Building ---
    /// Place, demolish, or blueprint structures and procedural walls.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub structures: Option<Vec<StructureCmd>>,

    /// Modify mansion puzzle state (bookcase, vault, basement secrets).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub mansion: Option<MansionCmd>,

    // --- Creatures & AI ---
    /// Spawn, despawn, or override creature AI behavior.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub creatures: Option<Vec<CreatureCmd>>,

    /// Fox companion and robot defender commands.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub companions: Option<Vec<CompanionCmd>>,

    // --- Quests & Narrative ---
    /// Change active quest, inject custom quests, or update progress.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub quest: Option<QuestCmd>,

    /// Show rich in-character dialogues with branch logic.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub dialogues: Option<Vec<DialogueCmd>>,

    /// Trigger a moral dilemma for the player.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub dilemma: Option<Vec<moral_dilemmas::DilemmaSpec>>,

    // --- Loot & Logistics ---
    /// Heal, damage, teleport, or give items to the player.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub player: Option<PlayerCmd>,

    /// Override gravity physics (nighttime jump multiplier, float factors).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub gravity: Option<GravitySpec>,

    /// Modify alien village trade ratios and available goods.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub trade: Option<Vec<TradeCmd>>,

    /// Spawn loot coffers or drop items at positions.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub loot: Option<Vec<LootCmd>>,

    // --- Tri-Species Social & Narrative ---
    /// Living Tri-Species social graph, NPC memories, factions, and story arcs.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub social: Option<SocialSpec>,

    /// Override orbital decay states.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub orbital_decay: Option<OrbitalDecaySpec>,

    /// Hidden ruins and procedural dungeons logic.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub ruins: Option<Vec<RuinCmd>>,

    /// Subterranean cavern transit, boss awakening, and deep rift directives.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cave: Option<CaveSpec>,

    /// Dynamic HUD reticle calibration and crosshair mode.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub crosshair: Option<CrosshairSpec>,
}

// ─── Terrain ──────────────────────────────────────────────────────────────────

/// Terrain modification commands.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema, Default)]
pub struct TerrainSpec {
    /// Set heights in a region: `[(x, z, height), ...]`
    #[serde(skip_serializing_if = "Option::is_none")]
    pub set_heights: Option<Vec<[f32; 3]>>,

    /// Set biome in a region: `[(x, z, biome_name), ...]`
    /// Supported: "Temperate", "Arid", "Tundra", "Arctic", "Volcanic", "SkyIsland", "DeepCavern"
    #[serde(skip_serializing_if = "Option::is_none")]
    pub set_biomes: Option<Vec<BiomeAssignment>>,

    /// Flatten a circular area for building.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub flatten_area: Option<FlattenArea>,

    /// Topography preset name: "AlpineRidges", "CanyonMesas", "RollingPlains", "VolcanicCalderas", "SkySpirePlateaus"
    #[serde(skip_serializing_if = "Option::is_none")]
    pub topography_preset: Option<String>,

    /// Extra mountain elevation scale (0.0 to 60.0m)
    #[serde(skip_serializing_if = "Option::is_none")]
    pub mountain_scale: Option<f32>,

    /// Ridge sharpness for razor crests (0.1 to 3.5)
    #[serde(skip_serializing_if = "Option::is_none")]
    pub ridge_sharpness: Option<f32>,

    /// Valley flatness for building grounds (0.0 to 1.0)
    #[serde(skip_serializing_if = "Option::is_none")]
    pub valley_flatness: Option<f32>,

    /// Domain warping for organic mountain curvature (0.0 to 3.0)
    #[serde(skip_serializing_if = "Option::is_none")]
    pub domain_warp: Option<f32>,

    /// Stepped terrace / mesa cliff intervals (0.0 to 12.0)
    #[serde(skip_serializing_if = "Option::is_none")]
    pub terrace_steps: Option<f32>,
}

/// Assign a named biome to a terrain coordinate.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct BiomeAssignment {
    pub x: u32,
    pub z: u32,
    pub biome: String,
}

/// Flatten terrain in a circular radius.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct FlattenArea {
    pub center: [f32; 2],
    pub radius: f32,
    pub target_height: f32,
}

// ─── Weather ──────────────────────────────────────────────────────────────────

/// Weather control parameters.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema, Default)]
pub struct WeatherSpec {
    /// Weather preset kind ("Clear", "Cloudy", "Rain", "Storm", "Snow", "VolcanicAsh", "GravityStorm").
    #[serde(skip_serializing_if = "Option::is_none")]
    pub weather_kind: Option<String>,

    /// Fog density (0.0 = clear, 1.0 = thick fog).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub fog_density: Option<f32>,

    /// Storm intensity (0.0 = calm, 1.0 = full thunderstorm).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub storm_intensity: Option<f32>,

    /// Wind direction and speed `[x, z, speed]`.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub wind: Option<[f32; 3]>,
}

// ─── Celestial Bodies ─────────────────────────────────────────────────────────

/// Control the binary suns, black hole moon, and doomed Neptune planet.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct CelestialSpec {
    /// Override the Neptune planet's orbital radius around the black hole.
    /// Decreasing this over time simulates the planet spiraling toward destruction.
    /// Default in-game: 520.0
    #[serde(skip_serializing_if = "Option::is_none")]
    pub planet_orbit_radius: Option<f32>,

    /// Override orbit speed (rad/sec). Higher = faster spiral.
    /// Default in-game: 0.20
    #[serde(skip_serializing_if = "Option::is_none")]
    pub planet_orbit_speed: Option<f32>,

    /// Black hole gravitational strength multiplier.
    /// Affects nighttime jump boost intensity. Default: 1.0
    #[serde(skip_serializing_if = "Option::is_none")]
    pub black_hole_strength: Option<f32>,

    /// Binary sun intensity multipliers `[primary, secondary]`.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub sun_intensities: Option<[f32; 2]>,

    /// Day cycle speed multiplier (1.0 = normal, 2.0 = double speed). Default: 0.0168
    #[serde(skip_serializing_if = "Option::is_none")]
    pub day_speed: Option<f32>,

    /// Trigger a dramatic "planet consumed" event: the Neptune planet gets
    /// shredded into the accretion disk with a massive visual flare.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub trigger_planet_consumption: Option<bool>,
}

// ─── Orbital Decay ────────────────────────────────────────────────────────────

/// Override orbital decay state and pace of the doomsday clock.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct OrbitalDecaySpec {
    /// How fast the planet consumption progress advances per second (default is 0).
    /// Positive values advance the doomsday clock, negative values reverse it.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub decay_rate: Option<f32>,

    /// If true, pauses the automatic ticking of orbital decay timers (useful for story moments).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub paused: Option<bool>,
}

// ─── Hidden Ruins ─────────────────────────────────────────────────────────────

/// Commands to spawn ruins and manage procedural puzzles.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "action")]
pub enum RuinCmd {
    /// Spawns a procedural ruin at a position.
    SpawnRuin {
        ruin_type: String, // e.g., "AncientTemple", "CrystalLabyrinth"
        position: [f32; 3],
        radius: f32,
    },
    /// Updates the state of a puzzle within a ruin.
    UpdatePuzzle { puzzle_id: String, state: PuzzleCmd },
}

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub enum PuzzleCmd {
    Locked,
    Active,
    Solved,
    Failed,
}

// ─── Gravity ──────────────────────────────────────────────────────────────────

/// Override nighttime gravity anomaly physics.
/// The black hole's tidal pull currently creates super-jumps at night for
/// the player and creatures (especially the Triangaroo).
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct GravitySpec {
    /// Multiply the black hole gravity boost (1.0 = normal, 2.0 = double super-jump).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub night_jump_multiplier: Option<f32>,

    /// Override ascent gravity counteraction factor (default 0.45).
    /// Higher = more upward float during jump ascent.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub ascent_float_factor: Option<f32>,

    /// Override descent gravity counteraction factor (default 0.82).
    /// Higher = slower, more graceful moon-landing descent.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub descent_float_factor: Option<f32>,

    /// Scale creature gravity effects (Triangaroo super-jump, etc.)
    #[serde(skip_serializing_if = "Option::is_none")]
    pub creature_gravity_scale: Option<f32>,
}

// ─── Creatures ────────────────────────────────────────────────────────────────

/// Commands to spawn, despawn, or override creature AI.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "action")]
pub enum CreatureCmd {
    /// Spawn creatures at a position.
    Spawn {
        creature_type: String,
        position: [f32; 3],
        #[serde(default = "default_one")]
        count: u32,
    },

    /// Override AI state for creatures of a type within a radius.
    SetBehavior {
        creature_type: String,
        /// One of: "idle", "wandering", "chasing", "attacking", "dead"
        state: String,
        radius: f32,
        center: [f32; 3],
    },

    /// Apply a global behavior override to all creatures of a type.
    GlobalBehavior {
        creature_type: String,
        /// One of: "flee", "docile", "berserk", "idle"
        behavior: String,
    },

    /// Despawn creatures of a type within a radius.
    Despawn {
        creature_type: String,
        radius: f32,
        center: [f32; 3],
    },

    /// Command an alien NPC or creature to approach the player, initiate dialogue,
    /// and deliver a special request or quest.
    ApproachPlayer {
        /// Name of the NPC speaker (e.g. "Chieftain Zylar", "Elder Veyla").
        npc_name: String,
        /// Type of creature (default: "Alien").
        #[serde(default = "default_alien")]
        creature_type: String,
        /// Special request dialogue text spoken upon approaching the player.
        #[serde(skip_serializing_if = "Option::is_none")]
        dialogue_text: Option<String>,
        /// Optional custom quest payload attached to this NPC request.
        #[serde(skip_serializing_if = "Option::is_none")]
        custom_quest: Option<CustomQuest>,
    },
}

fn default_alien() -> String {
    "Alien".to_string()
}

fn default_one() -> u32 {
    1
}

// ─── Structures ───────────────────────────────────────────────────────────────

/// Commands to place or destroy structures and procedural walls.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "action")]
pub enum StructureCmd {
    /// Place a modular building piece at a grid-snapped position.
    Place {
        /// One of: "ClassicBrickWall", "Watchtower", "Staircase", "Ramp",
        /// "WoodenBridge", "PalisadeFence", "GraniteFortressWall",
        /// "LogTimberWall", "CyberMetalWall"
        structure_type: String,
        position: [f32; 3],
        #[serde(default)]
        rotation_yaw: f32,
    },

    /// Build a procedural wall curve between two points.
    #[serde(
        alias = "BuildProceduralWall",
        alias = "ProceduralWall",
        alias = "Wall",
        alias = "build_wall"
    )]
    BuildWall {
        /// One of: "ClassicBrick", "PalisadeFence", "GraniteFortress",
        /// "LogTimber", "CyberMetal"
        #[serde(alias = "material")]
        style: String,
        start: [f32; 3],
        end: [f32; 3],
    },

    /// Generate a full building blueprint at an origin point.
    Blueprint {
        /// E.g. "fortress", "outpost", "cabin", "tower"
        blueprint_type: String,
        origin: [f32; 3],
        #[serde(default = "default_scale")]
        scale: f32,
    },

    /// Destroy all structures within a radius.
    Demolish { center: [f32; 3], radius: f32 },
}

fn default_scale() -> f32 {
    1.0
}

// ─── Mansion ──────────────────────────────────────────────────────────────────

/// Commands to manipulate the mansion estate puzzle state.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct MansionCmd {
    /// Open or close the hidden bookcase passage.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub bookcase_opened: Option<bool>,

    /// Mark basement puzzle as solved/unsolved.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub basement_solved: Option<bool>,

    /// Unlock/lock the vault door.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub vault_unlocked: Option<bool>,

    /// Collect/uncollect the artifact.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub artifact_collected: Option<bool>,
}

// ─── Companions ───────────────────────────────────────────────────────────────

/// Companion management: fox taming and robot defender spawns.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "action")]
pub enum CompanionCmd {
    /// Spawn robot defender trilobites near the player.
    SpawnDefenders {
        #[serde(default = "default_one")]
        count: u32,
    },

    /// Tame the nearest wild fox within radius.
    TameFox {
        radius: f32,
        /// Optional custom companion name.
        #[serde(skip_serializing_if = "Option::is_none")]
        name: Option<String>,
    },

    /// Dismiss all active robot defenders.
    DismissDefenders,

    /// Recruit a Zolyrian / Lithari / Xylox alien NPC as an active companion.
    RecruitAlien { name: String, faction: String },
}

// ─── Subterranean Caverns & Boss Directives ───────────────────────────────────

/// Subterranean cavern transit, Cave Leviathan boss controls, and deep abyss directives.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema, Default)]
pub struct CaveSpec {
    /// Translocate the player directly into the Subterranean Cavern Hub (Y = -145m).
    #[serde(skip_serializing_if = "Option::is_none")]
    pub teleport_to_cave: Option<bool>,

    /// Translocate the player safely back to the surface world.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub teleport_to_surface: Option<bool>,

    /// Spawn or awaken the ancient Subterranean Cave Leviathan boss in the arena.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub spawn_leviathan: Option<bool>,

    /// Trigger Primordial Fury rage mode on the active Cave Leviathan.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub enrage_leviathan: Option<bool>,

    /// Discharge orbital particle beam to defeat the active Cave Leviathan.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub defeat_leviathan: Option<bool>,
}

// ─── HUD Reticle & Crosshairs ─────────────────────────────────────────────────

/// Dynamic HUD reticle and aim crosshair calibration.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema, Default)]
pub struct CrosshairSpec {
    /// Toggle live custom reticle rendering on/off.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub enabled: Option<bool>,

    /// Select crosshair preset: "Tactical Cross", "Cyber Ring", "Sniper Scope", "Default".
    #[serde(skip_serializing_if = "Option::is_none")]
    pub preset: Option<String>,
}

// ─── Quests & Dialogue ────────────────────────────────────────────────────────

/// Quest manipulation commands.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct QuestCmd {
    /// Set the active quest by ID. One of:
    /// "None", "RebuildShrine", "ThreatAtHatchery", "AstralCompass", "HarmonyBeacons"
    #[serde(skip_serializing_if = "Option::is_none")]
    pub set_active: Option<String>,

    /// Override quest progress counter.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub set_progress: Option<u32>,

    /// Inject a brand new AI-generated custom quest.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub inject_custom: Option<CustomQuest>,
}

/// A dynamically generated quest from the AI Game Master.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct CustomQuest {
    pub title: String,
    pub description: String,
    pub objective_count: u32,
    /// NPC who gives this quest.
    pub npc_name: String,
}

/// NPC dialogue injection.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct DialogueCmd {
    /// Name of the speaking NPC (e.g. "Chieftain Zylar", "Elder Veyla").
    pub speaker: String,

    /// Dialogue text (AI-generated, context-aware).
    pub text: String,

    /// Optional response choices for the player.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub choices: Option<Vec<String>>,
}

// ─── Player Effects ───────────────────────────────────────────────────────────

/// Direct player manipulation commands.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema, Default)]
pub struct PlayerCmd {
    /// Heal the player by this amount.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub heal: Option<f32>,

    /// Damage the player by this amount.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub damage: Option<f32>,

    /// Teleport the player to a position.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub teleport: Option<[f32; 3]>,

    /// Give inventory items: `[(item_name, quantity), ...]`
    #[serde(skip_serializing_if = "Option::is_none")]
    pub give_items: Option<Vec<InventoryGrant>>,

    /// Award character progression experience (XP) to trigger level-ups.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub add_xp: Option<u32>,

    /// Grant skill tree perk points for the player.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub add_skill_points: Option<u32>,

    /// Dynamically unlock passive skill tree perks: "TitanVigor", "Overcharge", "VoidSight", "Marksman", etc.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub unlock_perks: Option<Vec<String>>,

    /// Equip active weapon: "Pistol", "Revolver", "Rifle", "Sniper", "Melee".
    #[serde(skip_serializing_if = "Option::is_none")]
    pub equip_weapon: Option<String>,
}

/// An item grant for the player's inventory.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct InventoryGrant {
    /// Item name: "gold", "platinum", "silver", "copper", "crystal_shard",
    /// "alien_tech", "wood", "iron", "robot_parts", "titan_core", "flight_suit", etc.
    pub item: String,
    pub quantity: u32,
}

// ─── Economy ──────────────────────────────────────────────────────────────────

/// Modify alien village barter trade ratios.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct TradeCmd {
    /// Material offered (e.g. "gold", "platinum", "crystal_shard").
    pub material: String,
    /// Alien tech pieces received per unit of material.
    pub alien_tech_per_unit: f32,
}

/// Spawn loot containers or drop items at positions.
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "action")]
pub enum LootCmd {
    /// Spawn an Ancient Coffer at a position with specified loot.
    SpawnCoffer {
        position: [f32; 3],
        contents: Vec<InventoryGrant>,
    },

    /// Drop loose item pickups at a position.
    DropItems {
        position: [f32; 3],
        items: Vec<InventoryGrant>,
    },
}

pub mod game_master_director;
pub mod moral_dilemmas;
pub mod social_memory;
pub mod social_telemetry;
pub use social_telemetry::*;

#[cfg(test)]
mod tests;
