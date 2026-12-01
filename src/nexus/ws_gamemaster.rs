use axum::extract::ws::Message;
use serde_json::{Value, json};
use std::sync::Arc;

use super::server::{broadcast_response, send_nexus_response};
use super::types::{NexusResponse, NexusState, PlayerTelemetryData};

fn val_u32(v: &Value, key: &str) -> Option<u32> {
    v.get(key).and_then(|x| x.as_u64()).map(|n| n as u32)
}

fn val_str(v: &Value, key: &str) -> Option<String> {
    v.get(key).and_then(|x| x.as_str()).map(String::from)
}

fn parse_player_telemetry(t: &Value) -> PlayerTelemetryData {
    PlayerTelemetryData {
        position: t
            .get("position")
            .and_then(|v| serde_json::from_value(v.clone()).ok())
            .unwrap_or([0.0, 0.0, 0.0]),
        health: t
            .get("health")
            .and_then(|v| v.as_f64())
            .map(|v| v as f32)
            .unwrap_or(100.0),
        max_health: t
            .get("max_health")
            .and_then(|v| v.as_f64())
            .map(|v| v as f32),
        health_packs: val_u32(t, "health_packs"),
        level: val_u32(t, "level"),
        xp: val_u32(t, "xp"),
        skill_points: val_u32(t, "skill_points"),
        unlocked_perks: t
            .get("unlocked_perks")
            .and_then(|v| serde_json::from_value(v.clone()).ok()),
        equipped_weapon: val_str(t, "equipped_weapon"),
        equipped_armor: val_str(t, "equipped_armor"),
        equipped_axe: val_str(t, "equipped_axe"),
        has_flight_suit: t.get("has_flight_suit").and_then(|v| v.as_bool()),
        ammo_pistol: val_u32(t, "ammo_pistol"),
        ammo_revolver: val_u32(t, "ammo_revolver"),
        ammo_rifle: val_u32(t, "ammo_rifle"),
        ammo_sniper: val_u32(t, "ammo_sniper"),
        is_night: t.get("is_night").and_then(|v| v.as_bool()).unwrap_or(false),
        gravity_boost: t
            .get("gravity_boost")
            .and_then(|v| v.as_f64())
            .map(|v| v as f32)
            .unwrap_or(0.0),
        decay_phase: val_str(t, "decay_phase"),
        active_quest: t
            .get("active_quest")
            .and_then(|v| v.as_str())
            .unwrap_or("None")
            .to_string(),
        quest_progress: val_u32(t, "quest_progress"),
        is_underground: t
            .get("is_underground")
            .and_then(|v| v.as_bool())
            .unwrap_or(false),
        is_flying: t
            .get("is_flying")
            .and_then(|v| v.as_bool())
            .unwrap_or(false),
        tamed_foxes: val_u32(t, "tamed_foxes"),
        alien_companions: t
            .get("alien_companions")
            .and_then(|v| serde_json::from_value(v.clone()).ok()),
        active_defenders: val_u32(t, "active_defenders"),
        custom_crosshair_enabled: t.get("custom_crosshair_enabled").and_then(|v| v.as_bool()),
        inventory: t
            .get("inventory")
            .cloned()
            .unwrap_or(Value::Object(Default::default())),
    }
}

pub(super) async fn handle_player_telemetry_report(state: &Arc<NexusState>, telemetry: Value) {
    let tele_resp = NexusResponse::PlayerTelemetry(Box::new(parse_player_telemetry(&telemetry)));
    broadcast_response(&state.broadcast_tx, &tele_resp);

    let mut dir = state.director.lock().await;
    let mut store = state.social_store.lock().await;
    if let Some(spec) = dir.process_telemetry(&telemetry, &mut store)
        && let Ok(spec_val) = serde_json::to_value(&spec)
    {
        broadcast_response(
            &state.broadcast_tx,
            &NexusResponse::GameMasterSpec { spec: spec_val },
        );
    }
}

fn build_tactical_directive(lower: &str, context: &Value) -> (Option<Value>, String) {
    if lower.contains("ammo") || lower.contains("supply") || lower.contains("drop") {
        let spec = json!({
            "loot": [{
                "action": "SpawnCoffer",
                "position": [0.0, 0.0, 0.0],
                "contents": [
                    { "item": "ammo_rifle", "quantity": 120 },
                    { "item": "ammo_pistol", "quantity": 100 },
                    { "item": "ammo_revolver", "quantity": 60 },
                    { "item": "ammo_sniper", "quantity": 30 },
                    { "item": "health_pack", "quantity": 3 },
                    { "item": "crystal_shard", "quantity": 15 },
                    { "item": "alien_tech", "quantity": 5 }
                ]
            }]
        });
        return (
            Some(spec),
            "📦 [TACTICAL DIRECTIVE]: Emergency Supply Drop deployed to your coordinates! Ammunition and health supplies parachuting in.".to_string(),
        );
    }
    if lower.contains("cavern")
        || lower.contains("cave")
        || lower.contains("subterranean")
        || lower.contains("rift")
    {
        return (
            Some(json!({ "cave": { "teleport_to_cave": true } })),
            "🕳️ [SUBTERRANEAN TRANSIT]: Quantum rift stabilized. Translocating to Subterranean Caverns (Depth: -145m).".to_string(),
        );
    }
    if lower.contains("leviathan") || lower.contains("boss") || lower.contains("awaken") {
        return (
            Some(json!({ "cave": { "spawn_leviathan": true, "enrage_leviathan": true } })),
            "🐉 [CAVE LEVIATHAN]: Primordial seismic surge triggered. The Subterranean Cave Leviathan has awakened in the magma chamber!".to_string(),
        );
    }
    if lower.contains("crosshair") || lower.contains("reticle") || lower.contains("aim") {
        return (
            Some(json!({ "crosshair": { "enabled": true, "preset": "Tactical Cross" } })),
            "🎯 [OPTICS OVERDRIVE]: HUD Reticle calibrated to Tactical Cross precision mode."
                .to_string(),
        );
    }
    if lower.contains("flight") || lower.contains("suit") || lower.contains("jetpack") {
        return (
            Some(json!({ "player": { "give_items": [{ "item": "flight_suit", "quantity": 1 }] } })),
            "🚀 [FLIGHT SUIT]: Cyber Flight Suit propulsion enabled. Jump midair to engage atmospheric thrusters!".to_string(),
        );
    }
    if lower.contains("defender") || lower.contains("robot") || lower.contains("drone") {
        return (
            Some(json!({ "companions": [{ "action": "SpawnDefenders", "count": 3 }] })),
            "🛡️ [COMBAT ESCORT]: Deploying 3 autonomous Combat Robot Defenders. Shield perimeter engaged.".to_string(),
        );
    }
    if lower.contains("snow") || lower.contains("storm") || lower.contains("rain") {
        return (
            Some(
                json!({ "weather": { "fog_density": 0.035, "storm_intensity": 0.85, "wind": [1.0, 0.2, 20.0] } }),
            ),
            "❄️ [ATMOSPHERIC]: Cryo-atmospheric vortex initiated. Blizzard conditions descending."
                .to_string(),
        );
    }
    if lower.contains("clear") || lower.contains("sun") {
        return (
            Some(
                json!({ "weather": { "fog_density": 0.0, "storm_intensity": 0.0, "wind": [0.0, 0.0, 1.0] } }),
            ),
            "☀️ [ATMOSPHERIC]: Skies cleared. Solar radiation stabilized.".to_string(),
        );
    }
    if lower.contains("scan") || lower.contains("ruin") || lower.contains("alien") {
        return (
            None,
            "🔍 [TACTICAL SCAN]: Alien ruins detected in Sector 4. High energy signatures emanating from the central obelisk platform. Caution advised: hostile sentinels active.".to_string(),
        );
    }
    if lower.contains("quest") || lower.contains("mission") || lower.contains("bounty") {
        let spec = json!({
            "quest": {
                "inject_custom": {
                    "title": "Quantum Signal Recovery",
                    "description": "Recover 3 Alien Tech cores and deliver them to the research outpost beacon.",
                    "objective_count": 3,
                    "npc_name": "Tempest AI"
                }
            }
        });
        return (
            Some(spec),
            "📜 [TACTICAL MISSION]: Priority Directive dispatched: 'Quantum Signal Recovery'. Objectives updated in HUD.".to_string(),
        );
    }
    (
        None,
        format!(
            "📡 [COMM-LINK]: Directive acknowledged. Player context analyzed: HP {:.0}/100. Quantum mesh standing by for tactical commands.",
            context
                .get("health")
                .and_then(|h| h.as_f64())
                .unwrap_or(100.0)
        ),
    )
}

pub(super) fn handle_player_chat_prompt(state: &Arc<NexusState>, prompt: String, context: Value) {
    tracing::info!("📡 [COMM LINK] Player Chat Prompt received: \"{}\"", prompt);
    let msg_resp = NexusResponse::CommMessage {
        sender: "Player".to_string(),
        text: prompt.clone(),
        timestamp: "NOW".to_string(),
    };
    broadcast_response(&state.broadcast_tx, &msg_resp);

    let lower = prompt.to_lowercase();
    let (spec_opt, reply_text) = build_tactical_directive(&lower, &context);
    if let Some(spec) = spec_opt {
        broadcast_response(&state.broadcast_tx, &NexusResponse::GameMasterSpec { spec });
    }

    let ai_reply = NexusResponse::CommMessage {
        sender: "TempestAI".to_string(),
        text: reply_text,
        timestamp: "NOW".to_string(),
    };
    broadcast_response(&state.broadcast_tx, &ai_reply);
}

fn build_story_arc(prompt: &str) -> (String, crate::social_memory::DynamicStoryArc) {
    use crate::social_memory::*;
    let short_id: String = uuid::Uuid::new_v4().to_string().chars().take(8).collect();
    let arc_id = format!("arc_{}", short_id);
    let title = format!("⚡ Dynamic Directive: {}", prompt);
    let arc = DynamicStoryArc {
        id: arc_id,
        title: title.clone(),
        synopsis: format!("AI-Synthesized multi-stage campaign: {}", prompt),
        sponsoring_faction: Faction::ZolyrianCouncil,
        target_species: vec![Species::Zolyrian, Species::Lithari, Species::Astronavi],
        stages: vec![
            StoryStage {
                stage_index: 0,
                title: "Phase 1: Surface Reconnaissance".into(),
                objective: format!("Confer with Scout Kael regarding: {}", prompt),
                target_location: "Village Hatchery Watch".into(),
                assigned_npc: "Scout Kael".into(),
                required_item: Some("crystal_shard".into()),
                required_count: 3,
                current_progress: 0,
                is_completed: false,
                moral_choice: None,
            },
            StoryStage {
                stage_index: 1,
                title: "Phase 2: Lithari Crystal Sanctum Synthesis".into(),
                objective: "Travel to the subterranean caves (Y = -150) and negotiate core stabilization with Geomancer Korvath.".into(),
                target_location: "Subterranean Cave Sanctum".into(),
                assigned_npc: "Geomancer Korvath".into(),
                required_item: Some("alien_tech".into()),
                required_count: 2,
                current_progress: 0,
                is_completed: false,
                moral_choice: Some(MoralChoice {
                    prompt: "Geomancer Korvath demands you destroy an Astronavi sensor beacon in exchange for the deep core formula.".into(),
                    option_a: ChoiceOption {
                        id: "destroy_beacon".into(),
                        label: "Destroy Sensor Beacon (+35 Lithari Trust, -25 Guild Trust)".into(),
                        consequence_desc: "The Merchant Guild loses sensor telemetry.".into(),
                        favored_faction: Faction::LithariCircle,
                        opposed_faction: Faction::MerchantGuild,
                        trust_reward: 35,
                        trust_penalty: -25,
                    },
                    option_b: ChoiceOption {
                        id: "preserve_beacon".into(),
                        label: "Preserve Beacon & Bribe (+20 Guild Trust, +10 Zolyrian Trust)".into(),
                        consequence_desc: "You purchase the materials from Trade-Baron Krynn instead.".into(),
                        favored_faction: Faction::MerchantGuild,
                        opposed_faction: Faction::LithariCircle,
                        trust_reward: 20,
                        trust_penalty: -15,
                    },
                    chosen_option: None,
                }),
            },
            StoryStage {
                stage_index: 2,
                title: "Phase 3: Grand Conclave Synchronization".into(),
                objective: "Return to the Surface Outpost Platform and deliver the final report to Chieftain Zylar.".into(),
                target_location: "Surface Outpost Platform".into(),
                assigned_npc: "Chieftain Zylar".into(),
                required_item: None,
                required_count: 1,
                current_progress: 0,
                is_completed: false,
                moral_choice: None,
            },
        ],
        active_stage: 0,
        is_completed: false,
        reputation_reward: 60,
    };
    (title, arc)
}

pub(super) async fn handle_generate_story_arc(state: &Arc<NexusState>, prompt: String) {
    let (title, arc) = build_story_arc(&prompt);
    {
        let mut store = state.social_store.lock().await;
        store.active_story_arcs.push(arc);
        store.propagate_gossip_step();
        if let Ok(graph) = serde_json::to_value(&*store) {
            broadcast_response(
                &state.broadcast_tx,
                &NexusResponse::SocialGraphData { graph },
            );
        }
    }
    let gm_resp = NexusResponse::GameMasterSpec {
        spec: json!({
            "quest": {
                "inject_custom": {
                    "title": title,
                    "description": prompt,
                    "objective_count": 3,
                    "npc_name": "Chieftain Zylar"
                }
            }
        }),
    };
    broadcast_response(&state.broadcast_tx, &gm_resp);
}

pub(super) async fn handle_record_social_event(
    state: &Arc<NexusState>,
    target_npc: Option<String>,
    target_faction: Option<String>,
    event_type: String,
    description: String,
    delta_trust: i32,
) {
    let mut store = state.social_store.lock().await;
    let faction = target_faction.as_deref().and_then(|f| match f {
        "ZolyrianCouncil" => Some(crate::social_memory::Faction::ZolyrianCouncil),
        "ScoutVanguard" => Some(crate::social_memory::Faction::ScoutVanguard),
        "LithariCircle" => Some(crate::social_memory::Faction::LithariCircle),
        "MerchantGuild" => Some(crate::social_memory::Faction::MerchantGuild),
        "SubterraneanOutcasts" => Some(crate::social_memory::Faction::SubterraneanOutcasts),
        _ => None,
    });

    store.record_player_event(
        target_npc.as_deref(),
        faction,
        &event_type,
        &description,
        delta_trust,
    );
    store.propagate_gossip_step();

    if let Ok(graph) = serde_json::to_value(&*store) {
        broadcast_response(
            &state.broadcast_tx,
            &NexusResponse::SocialGraphData { graph },
        );
    }
}

pub(super) async fn handle_npc_dialogue_prompt(
    state: &Arc<NexusState>,
    ws_tx: &tokio::sync::mpsc::Sender<Message>,
    npc_name: String,
) {
    let dir = state.director.lock().await;
    let store = state.social_store.lock().await;
    let (greeting, _choices) = dir.generate_npc_dialogue_interaction(&npc_name, &store);
    let (disposition, trust) = if let Some(npc) = store.npcs.get(&npc_name) {
        (npc.disposition_label().to_string(), npc.trust_toward_player)
    } else {
        ("Neutral".to_string(), 0)
    };

    let res = NexusResponse::NpcDialogueResponse {
        npc_name,
        greeting,
        disposition,
        trust,
    };
    send_nexus_response(ws_tx, &res).await;
}
