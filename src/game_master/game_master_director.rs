// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

//! # Autonomous Tempest AI Game Master Event Director
//!
//! Evaluates live telemetry streamed from `tempest_rising` over WebSocket and autonomously
//! directs planetary events, environmental hazards, emergency logistical drops, and rich in-character
//! NPC dialogue across the tri-species planetary factions.

use serde::{Deserialize, Serialize};
use std::time::Instant;

use super::social_memory::{ChoiceOption, Faction, SocialMemoryStore, Species};
use super::{CreatureCmd, InventoryGrant, LootCmd, WeatherSpec, WorldSpec};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DirectorConfig {
    pub emergency_drop_cooldown_secs: u64,
    pub subterranean_event_cooldown_secs: u64,
    pub ambush_event_cooldown_secs: u64,
    pub ruin_discovery_cooldown_secs: u64,
    pub dilemma_cooldown_secs: u64,
    pub companion_banter_cooldown_secs: u64,
    pub orbital_decay_event_cooldown_secs: u64,
    pub low_health_threshold: f32,
}

impl Default for DirectorConfig {
    fn default() -> Self {
        Self {
            emergency_drop_cooldown_secs: 45,
            subterranean_event_cooldown_secs: 60,
            ambush_event_cooldown_secs: 90,
            ruin_discovery_cooldown_secs: 180,
            dilemma_cooldown_secs: 240,
            companion_banter_cooldown_secs: 120,
            orbital_decay_event_cooldown_secs: 90,
            low_health_threshold: 35.0,
        }
    }
}

pub struct GameMasterDirector {
    pub config: DirectorConfig,
    pub last_emergency_drop: Option<Instant>,
    pub last_subterranean_event: Option<Instant>,
    pub last_ambush_event: Option<Instant>,
    pub last_ruin_discovery: Option<Instant>,
    pub last_dilemma_event: Option<Instant>,
    pub last_banter_event: Option<Instant>,
    pub last_orbital_decay_event: Option<Instant>,
    pub event_log: Vec<String>,
}

impl Default for GameMasterDirector {
    fn default() -> Self {
        Self::new(DirectorConfig::default())
    }
}

impl GameMasterDirector {
    pub fn new(config: DirectorConfig) -> Self {
        Self {
            config,
            last_emergency_drop: None,
            last_subterranean_event: None,
            last_ambush_event: None,
            last_ruin_discovery: None,
            last_dilemma_event: None,
            last_banter_event: None,
            last_orbital_decay_event: None,
            event_log: Vec::new(),
        }
    }

    /// Evaluates live telemetry and returns an autonomous `WorldSpec` action if an event should be triggered.
    pub fn process_telemetry(
        &mut self,
        telemetry: &serde_json::Value,
        social: &mut SocialMemoryStore,
    ) -> Option<WorldSpec> {
        let pos: [f32; 3] = telemetry
            .get("position")
            .and_then(|v| serde_json::from_value(v.clone()).ok())
            .unwrap_or([0.0, 0.0, 0.0]);
        let health = telemetry
            .get("health")
            .and_then(|v| v.as_f64())
            .map(|v| v as f32)
            .unwrap_or(100.0);
        let is_night = telemetry
            .get("is_night")
            .and_then(|v| v.as_bool())
            .unwrap_or(false);
        let is_underground = telemetry
            .get("is_underground")
            .and_then(|v| v.as_bool())
            .unwrap_or(pos[1] < -30.0);
        let gravity_boost = telemetry
            .get("gravity_boost")
            .and_then(|v| v.as_f64())
            .map(|v| v as f32)
            .unwrap_or(0.0);
        let decay_phase = telemetry
            .get("decay_phase")
            .and_then(|v| v.as_str())
            .unwrap_or("Stable");
        let now = Instant::now();

        try_trigger_emergency_drop(self, now, pos, health, social)
            .or_else(|| try_trigger_subterranean_resonance(self, now, pos, is_underground, social))
            .or_else(|| try_trigger_nocturnal_ambush(self, now, pos, is_night, gravity_boost))
            .or_else(|| try_trigger_faction_dilemma(self, now, social))
            .or_else(|| try_trigger_companion_banter(self, now, social))
            .or_else(|| try_trigger_orbital_decay(self, now, pos, decay_phase))
    }

    /// Generates intelligent in-character NPC dialogue with interactive choice options based on social memory.
    pub fn generate_npc_dialogue_interaction(
        &self,
        npc_name: &str,
        social: &SocialMemoryStore,
    ) -> (String, Vec<ChoiceOption>) {
        let greeting = social.generate_dynamic_greeting(npc_name);

        let Some(npc) = social.npcs.get(npc_name) else {
            return (greeting, Vec::new());
        };

        let mut choices = Vec::new();

        match npc.species {
            Species::Zolyrian => {
                choices.push(ChoiceOption {
                    id: "reverence".to_string(),
                    label: "Express reverence for the Hydro-Shrine and planet (+15 Zolyrian Trust)"
                        .to_string(),
                    consequence_desc: "The Zolyrians honor your cultural respect.".to_string(),
                    favored_faction: Faction::ZolyrianCouncil,
                    opposed_faction: Faction::MerchantGuild,
                    trust_reward: 15,
                    trust_penalty: -5,
                });
                choices.push(ChoiceOption {
                    id: "inquire_relics".to_string(),
                    label: "Inquire about ancient energy shielding technology (+10 Trust)"
                        .to_string(),
                    consequence_desc: "The Elder reveals secrets of ancient defense mechanisms."
                        .to_string(),
                    favored_faction: Faction::ZolyrianCouncil,
                    opposed_faction: Faction::LithariCircle,
                    trust_reward: 10,
                    trust_penalty: 0,
                });
            }
            Species::Lithari => {
                choices.push(ChoiceOption {
                    id: "attune_crystals".to_string(),
                    label: "Offer to attune subterranean crystal harmonics (+20 Lithari Trust)"
                        .to_string(),
                    consequence_desc: "The cavern resonators harmonize with your vibration."
                        .to_string(),
                    favored_faction: Faction::LithariCircle,
                    opposed_faction: Faction::MerchantGuild,
                    trust_reward: 20,
                    trust_penalty: -10,
                });
                choices.push(ChoiceOption {
                    id: "request_flare_tech".to_string(),
                    label: "Request advanced subterranean flare alchemy (+10 Lithari Trust)"
                        .to_string(),
                    consequence_desc: "Shadow-Weaver Nyx offers specialized alchemical formulas."
                        .to_string(),
                    favored_faction: Faction::LithariCircle,
                    opposed_faction: Faction::ZolyrianCouncil,
                    trust_reward: 10,
                    trust_penalty: 0,
                });
            }
            Species::Astronavi => {
                choices.push(ChoiceOption {
                    id: "sign_syndicate_pact".to_string(),
                    label: "Propose high-volume interstellar trade contract (+25 Syndicate Trust)"
                        .to_string(),
                    consequence_desc: "Trade-Baron Krynn approves discounted tariff rates."
                        .to_string(),
                    favored_faction: Faction::MerchantGuild,
                    opposed_faction: Faction::ZolyrianCouncil,
                    trust_reward: 25,
                    trust_penalty: -15,
                });
                choices.push(ChoiceOption {
                    id: "black_market_intel".to_string(),
                    label: "Purchase classified contraband coordinates (+15 Syndicate Trust)"
                        .to_string(),
                    consequence_desc: "Smuggler Zephyr marks secret cache positions on your radar."
                        .to_string(),
                    favored_faction: Faction::MerchantGuild,
                    opposed_faction: Faction::LithariCircle,
                    trust_reward: 15,
                    trust_penalty: -10,
                });
            }
        }

        (greeting, choices)
    }
}

fn cooldown_ready(last: Option<Instant>, now: Instant, cooldown_secs: u64) -> bool {
    last.map(|t| now.duration_since(t).as_secs() >= cooldown_secs)
        .unwrap_or(true)
}

fn try_trigger_emergency_drop(
    director: &mut GameMasterDirector,
    now: Instant,
    pos: [f32; 3],
    health: f32,
    social: &mut SocialMemoryStore,
) -> Option<WorldSpec> {
    if health >= director.config.low_health_threshold
        || !cooldown_ready(
            director.last_emergency_drop,
            now,
            director.config.emergency_drop_cooldown_secs,
        )
    {
        return None;
    }

    director.last_emergency_drop = Some(now);
    let drop_pos = [pos[0] + 5.0, pos[1] + 15.0, pos[2] + 5.0];
    director.event_log.push(format!(
        "📦 [DIRECTOR]: Emergency Drop dispatched to {:?}",
        drop_pos
    ));

    social.record_player_event(
        Some("Quartermaster Vael"),
        Some(Faction::MerchantGuild),
        "Logistics Support",
        "Emergency Munitions & Nanite drop deployed to player coordinates",
        5,
    );

    Some(WorldSpec {
        loot: Some(vec![LootCmd::SpawnCoffer {
            position: drop_pos,
            contents: vec![
                InventoryGrant {
                    item: "Nanite Health Pack".to_string(),
                    quantity: 2,
                },
                InventoryGrant {
                    item: "Assault Rifle Ammo (×30)".to_string(),
                    quantity: 2,
                },
                InventoryGrant {
                    item: "Heavy Sniper Ammo (×6)".to_string(),
                    quantity: 2,
                },
            ],
        }]),
        ..Default::default()
    })
}

fn try_trigger_subterranean_resonance(
    director: &mut GameMasterDirector,
    now: Instant,
    pos: [f32; 3],
    is_underground: bool,
    social: &mut SocialMemoryStore,
) -> Option<WorldSpec> {
    if !is_underground
        || !cooldown_ready(
            director.last_subterranean_event,
            now,
            director.config.subterranean_event_cooldown_secs,
        )
    {
        return None;
    }

    director.last_subterranean_event = Some(now);
    let geode_pos = [pos[0] - 3.0, pos[1], pos[2] + 3.0];
    director.event_log.push(format!(
        "💎 [DIRECTOR]: Subterranean cave resonance surge detected at Y={:.1}. Spawning Crystal Geode at {:?}",
        pos[1], geode_pos
    ));

    social.record_player_event(
        Some("Geomancer Korvath"),
        Some(Faction::LithariCircle),
        "Subterranean Resonance",
        "Deep cave crystal alignment pulse activated",
        4,
    );

    Some(WorldSpec {
        loot: Some(vec![LootCmd::SpawnCoffer {
            position: geode_pos,
            contents: vec![
                InventoryGrant {
                    item: "Resonant Crystal Shard".to_string(),
                    quantity: 4,
                },
                InventoryGrant {
                    item: "Precious Platinum".to_string(),
                    quantity: 2,
                },
            ],
        }]),
        ..Default::default()
    })
}

fn try_trigger_nocturnal_ambush(
    director: &mut GameMasterDirector,
    now: Instant,
    pos: [f32; 3],
    is_night: bool,
    gravity_boost: f32,
) -> Option<WorldSpec> {
    if !is_night
        || gravity_boost <= 0.25
        || !cooldown_ready(
            director.last_ambush_event,
            now,
            director.config.ambush_event_cooldown_secs,
        )
    {
        return None;
    }

    director.last_ambush_event = Some(now);
    let beast_pos = [pos[0] + 12.0, pos[1], pos[2] + 12.0];
    director.event_log.push(format!(
        "🌌 [DIRECTOR]: Nocturnal storm surge. Spawning Corrupted Beast Vanguard at {:?}",
        beast_pos
    ));

    Some(WorldSpec {
        creatures: Some(vec![CreatureCmd::Spawn {
            creature_type: "Fox".to_string(),
            position: beast_pos,
            count: 2,
        }]),
        weather: Some(WeatherSpec {
            weather_kind: Some("Storm".into()),
            fog_density: Some(0.045),
            storm_intensity: Some(0.65),
            wind: Some([1.0, 0.5, 1.2]),
        }),
        ..Default::default()
    })
}

fn try_trigger_faction_dilemma(
    director: &mut GameMasterDirector,
    now: Instant,
    social: &SocialMemoryStore,
) -> Option<WorldSpec> {
    if !cooldown_ready(
        director.last_dilemma_event,
        now,
        director.config.dilemma_cooldown_secs,
    ) {
        return None;
    }

    let mut highest_tension = 0;
    let mut warring_factions = None;
    for ((f1, f2), &tension) in &social.war_state.tension_levels {
        if tension > highest_tension {
            highest_tension = tension;
            warring_factions = Some((*f1, *f2));
        }
    }

    let (fac1, fac2) = warring_factions.filter(|_| highest_tension > 70)?;
    director.last_dilemma_event = Some(now);
    director.event_log.push(format!(
        "⚖️ [DIRECTOR]: High tension ({}) between {:?} and {:?}. Triggering Moral Dilemma.",
        highest_tension, fac1, fac2
    ));

    use crate::moral_dilemmas::{DilemmaChoice, DilemmaSpec};
    let dilemma = DilemmaSpec {
        dilemma_id: format!("conflict_{:?}_{:?}", fac1, fac2),
        title: "Escalating Tensions".to_string(),
        description: format!(
            "A border skirmish has broken out between the {} and the {}. Both factions demand your support.",
            fac1.display_name(),
            fac2.display_name()
        ),
        choice_a: DilemmaChoice {
            id: format!("support_{:?}", fac1),
            label: format!("Support the {}", fac1.display_name()),
            consequence_text: format!("You sided with the {}.", fac1.display_name()),
            favored_faction: Some(fac1),
            opposed_faction: Some(fac2),
            trust_change: 20,
            tension_change: 10,
        },
        choice_b: DilemmaChoice {
            id: format!("support_{:?}", fac2),
            label: format!("Support the {}", fac2.display_name()),
            consequence_text: format!("You sided with the {}.", fac2.display_name()),
            favored_faction: Some(fac2),
            opposed_faction: Some(fac1),
            trust_change: 20,
            tension_change: 10,
        },
    };

    Some(WorldSpec {
        dilemma: Some(vec![dilemma]),
        ..Default::default()
    })
}

fn try_trigger_companion_banter(
    director: &mut GameMasterDirector,
    now: Instant,
    social: &SocialMemoryStore,
) -> Option<WorldSpec> {
    if !cooldown_ready(
        director.last_banter_event,
        now,
        director.config.companion_banter_cooldown_secs,
    ) {
        return None;
    }

    let z_rep = social
        .faction_reputation
        .get(&Faction::ZolyrianCouncil)
        .copied()
        .unwrap_or(0);
    let m_rep = social
        .faction_reputation
        .get(&Faction::MerchantGuild)
        .copied()
        .unwrap_or(0);

    use crate::game_master::CompanionCmd;
    if z_rep > 30 {
        director.last_banter_event = Some(now);
        director.event_log.push(format!(
            "🦊 [DIRECTOR]: High Zolyrian rep ({}). Sending a loyal fox companion to assist.",
            z_rep
        ));
        return Some(WorldSpec {
            companions: Some(vec![CompanionCmd::TameFox {
                radius: 20.0,
                name: Some("Ember".to_string()),
            }]),
            ..Default::default()
        });
    }
    if m_rep > 30 {
        director.last_banter_event = Some(now);
        director.event_log.push(format!(
            "🤖 [DIRECTOR]: High Merchant rep ({}). Deploying Robot Defenders.",
            m_rep
        ));
        return Some(WorldSpec {
            companions: Some(vec![CompanionCmd::SpawnDefenders { count: 2 }]),
            ..Default::default()
        });
    }
    None
}

fn try_trigger_orbital_decay(
    director: &mut GameMasterDirector,
    now: Instant,
    pos: [f32; 3],
    decay_phase: &str,
) -> Option<WorldSpec> {
    if decay_phase == "Stable"
        || !cooldown_ready(
            director.last_orbital_decay_event,
            now,
            director.config.orbital_decay_event_cooldown_secs,
        )
    {
        return None;
    }

    director.last_orbital_decay_event = Some(now);
    match decay_phase {
        "Destabilizing" => {
            director.event_log.push(
                "🪐 [DIRECTOR]: Planetary destabilization detected (Phase: Destabilizing). Increasing atmospheric turbulence and seismic tremors.".to_string(),
            );
            Some(WorldSpec {
                weather: Some(WeatherSpec {
                    weather_kind: Some("Cloudy".into()),
                    fog_density: Some(0.06),
                    storm_intensity: Some(0.4),
                    wind: Some([1.5, 0.2, 1.0]),
                }),
                dialogues: Some(vec![crate::game_master::DialogueCmd {
                    speaker: "Chieftain Zylar".to_string(),
                    text: "The sky tremors grow restless, traveler. The planetary orbit is beginning to slip!".to_string(),
                    choices: None,
                }]),
                ..Default::default()
            })
        }
        "Critical" => {
            director.event_log.push(
                "🌋 [DIRECTOR]: Critical orbital decay reached! Volcanic ash clouds and aggressive seismic shockwaves emerging.".to_string(),
            );
            Some(WorldSpec {
                weather: Some(WeatherSpec {
                    weather_kind: Some("VolcanicAsh".into()),
                    fog_density: Some(0.09),
                    storm_intensity: Some(0.85),
                    wind: Some([3.0, 1.0, 2.5]),
                }),
                dialogues: Some(vec![crate::game_master::DialogueCmd {
                    speaker: "Geomancer Korvath".to_string(),
                    text: "The subterranean magma chambers are rupturing! Gravitational forces are tearing the mantle apart!".to_string(),
                    choices: None,
                }]),
                loot: Some(vec![LootCmd::SpawnCoffer {
                    position: [pos[0] + 4.0, pos[1], pos[2] + 4.0],
                    contents: vec![
                        InventoryGrant {
                            item: "Resonant Crystal Shard".to_string(),
                            quantity: 6,
                        },
                        InventoryGrant {
                            item: "Precious Platinum".to_string(),
                            quantity: 3,
                        },
                    ],
                }]),
                ..Default::default()
            })
        }
        "Cataclysmic" | "Singularity" => {
            director.event_log.push(format!(
                "⚡ [DIRECTOR]: APOCALYPSE ALERT (Phase: {}). Maximum planetary destruction imminent.",
                decay_phase
            ));
            Some(WorldSpec {
                weather: Some(WeatherSpec {
                    weather_kind: Some("GravityStorm".into()),
                    fog_density: Some(0.12),
                    storm_intensity: Some(1.0),
                    wind: Some([5.0, 2.0, 4.0]),
                }),
                dialogues: Some(vec![crate::game_master::DialogueCmd {
                    speaker: "Elder Veyla".to_string(),
                    text: "THE SINGULARITY IS CONSUMING THE REALM! Reach the escape craft or perish in the collapse!".to_string(),
                    choices: None,
                }]),
                loot: Some(vec![LootCmd::SpawnCoffer {
                    position: [pos[0], pos[1] + 1.0, pos[2]],
                    contents: vec![
                        InventoryGrant {
                            item: "Nanite Health Pack".to_string(),
                            quantity: 3,
                        },
                        InventoryGrant {
                            item: "Alien Tech Core".to_string(),
                            quantity: 2,
                        },
                    ],
                }]),
                ..Default::default()
            })
        }
        _ => None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_director_low_health_emergency_drop() {
        let mut director = GameMasterDirector::default();
        let mut social = SocialMemoryStore::default();

        let low_hp_telemetry = serde_json::json!({
            "position": [10.0, 5.0, 10.0],
            "health": 20.0,
            "is_night": false,
            "is_underground": false,
            "gravity_boost": 0.0
        });

        let result = director.process_telemetry(&low_hp_telemetry, &mut social);
        assert!(
            result.is_some(),
            "Director should dispatch an emergency drop for low health"
        );

        let spec = result.unwrap();
        assert!(spec.loot.is_some());
        let loot_cmds = spec.loot.unwrap();
        assert_eq!(loot_cmds.len(), 1);

        // Immediate subsequent call should be throttled by cooldown
        let throttled = director.process_telemetry(&low_hp_telemetry, &mut social);
        assert!(throttled.is_none(), "Should be throttled by cooldown");
    }

    fn dispatch_director_telemetry(telemetry: &serde_json::Value, failure_msg: &str) -> WorldSpec {
        let mut director = GameMasterDirector::default();
        let mut social = SocialMemoryStore::default();
        director
            .process_telemetry(telemetry, &mut social)
            .expect(failure_msg)
    }

    #[test]
    fn test_director_subterranean_resonance() {
        let cave_telemetry = serde_json::json!({
            "position": [50.0, -100.0, 50.0],
            "health": 90.0,
            "is_night": false,
            "is_underground": true,
            "gravity_boost": 0.0
        });

        let spec = dispatch_director_telemetry(
            &cave_telemetry,
            "Director should dispatch crystal geode for deep caves",
        );
        assert!(spec.loot.is_some());
    }

    #[test]
    fn test_director_dialogue_choices() {
        let director = GameMasterDirector::default();
        let social = SocialMemoryStore::default();

        let (greeting, choices) =
            director.generate_npc_dialogue_interaction("Trade-Baron Krynn", &social);
        assert!(!greeting.is_empty());
        assert_eq!(choices.len(), 2);
        assert!(choices[0].label.contains("Syndicate"));
    }

    #[test]
    fn test_director_orbital_decay_event() {
        let decay_telemetry = serde_json::json!({
            "position": [0.0, 10.0, 0.0],
            "health": 100.0,
            "is_night": false,
            "is_underground": false,
            "gravity_boost": 0.0,
            "decay_phase": "Destabilizing"
        });

        let spec = dispatch_director_telemetry(
            &decay_telemetry,
            "Director should respond to Destabilizing orbital decay",
        );
        assert!(spec.weather.is_some());
        assert!(spec.dialogues.is_some());
    }
}
