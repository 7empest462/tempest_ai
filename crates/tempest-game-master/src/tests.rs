use super::*;

#[test]
fn test_worldspec_serialization_roundtrip() {
    let spec = WorldSpec {
        celestial: Some(CelestialSpec {
            planet_orbit_radius: Some(320.0),
            planet_orbit_speed: Some(0.35),
            black_hole_strength: Some(1.5),
            sun_intensities: Some([80000.0, 40000.0]),
            day_speed: None,
            trigger_planet_consumption: None,
        }),
        gravity: Some(GravitySpec {
            night_jump_multiplier: Some(2.0),
            ascent_float_factor: Some(0.6),
            descent_float_factor: Some(0.9),
            creature_gravity_scale: Some(1.5),
        }),
        creatures: Some(vec![CreatureCmd::Spawn {
            creature_type: "Triangaroo".into(),
            position: [100.0, 0.0, 200.0],
            count: 8,
        }]),
        structures: Some(vec![StructureCmd::Place {
            structure_type: "Watchtower".into(),
            position: [50.0, 10.0, 50.0],
            rotation_yaw: 0.0,
        }]),
        mansion: Some(MansionCmd {
            bookcase_opened: Some(true),
            basement_solved: None,
            vault_unlocked: None,
            artifact_collected: None,
        }),
        cave: Some(CaveSpec {
            teleport_to_cave: Some(true),
            enrage_leviathan: Some(true),
            ..Default::default()
        }),
        crosshair: Some(CrosshairSpec {
            enabled: Some(true),
            preset: Some("Tactical Cross".into()),
        }),
        player: Some(PlayerCmd {
            add_xp: Some(1000),
            add_skill_points: Some(3),
            equip_weapon: Some("Sniper".into()),
            unlock_perks: Some(vec!["TitanVigor".into()]),
            give_items: Some(vec![InventoryGrant {
                item: "titan_core".into(),
                quantity: 2,
            }]),
            ..Default::default()
        }),
        quest: Some(QuestCmd {
            set_active: None,
            set_progress: None,
            inject_custom: Some(CustomQuest {
                title: "The Gravitational Storm".into(),
                description: "The black hole is destabilizing. Collect 5 crystal anchors.".into(),
                objective_count: 5,
                npc_name: "Elder Veyla".into(),
            }),
        }),
        ..Default::default()
    };

    let json = serde_json::to_string_pretty(&spec).expect("serialize");
    let deserialized: WorldSpec = serde_json::from_str(&json).expect("deserialize");

    let cel = deserialized.celestial.unwrap();
    assert_eq!(cel.planet_orbit_radius, Some(320.0));
    assert_eq!(cel.black_hole_strength, Some(1.5));

    let cave = deserialized.cave.unwrap();
    assert_eq!(cave.teleport_to_cave, Some(true));
    assert_eq!(cave.enrage_leviathan, Some(true));

    let ch = deserialized.crosshair.unwrap();
    assert_eq!(ch.enabled, Some(true));
    assert_eq!(ch.preset.as_deref(), Some("Tactical Cross"));

    let player = deserialized.player.unwrap();
    assert_eq!(player.add_xp, Some(1000));
    assert_eq!(player.equip_weapon.as_deref(), Some("Sniper"));

    let grav = deserialized.gravity.unwrap();
    assert_eq!(grav.night_jump_multiplier, Some(2.0));

    let creatures = deserialized.creatures.unwrap();
    assert_eq!(creatures.len(), 1);

    let quest = deserialized.quest.unwrap();
    let custom = quest.inject_custom.unwrap();
    assert_eq!(custom.title, "The Gravitational Storm");
    assert_eq!(custom.npc_name, "Elder Veyla");
}

#[test]
fn test_player_telemetry_serialization() {
    let telemetry = PlayerTelemetry {
        position: [128.0, 15.0, 256.0],
        health: 85.0,
        max_health: 100.0,
        is_night: true,
        gravity_boost: 0.75,
        decay_phase: Some("Stable".into()),
        active_quest: "RebuildShrine".into(),
        quest_progress: 3,
        is_underground: false,
        is_flying: false,
        tamed_foxes: 2,
        active_defenders: 0,
        inventory: TelemetryInventory {
            gold: 5,
            platinum: 1,
            silver: 12,
            copper: 30,
            crystal_shards: 8,
            alien_tech: 2,
            wood: 45,
            iron: 20,
            ..Default::default()
        },
    };

    let json = serde_json::to_string(&telemetry).expect("serialize");
    let roundtrip: PlayerTelemetry = serde_json::from_str(&json).expect("deserialize");
    assert_eq!(roundtrip.health, 85.0);
    assert!(roundtrip.is_night);
    assert_eq!(roundtrip.inventory.gold, 5);
    assert_eq!(roundtrip.inventory.crystal_shards, 8);
}

#[test]
fn test_empty_worldspec_serializes_cleanly() {
    let spec = WorldSpec::default();
    let json = serde_json::to_string(&spec).expect("serialize");
    assert_eq!(json, "{}");
}

fn assert_json_roundtrip_len<T: serde::Serialize + serde::de::DeserializeOwned>(
    cmds: &[T],
    pretty: bool,
) {
    let json = if pretty {
        serde_json::to_string_pretty(cmds)
    } else {
        serde_json::to_string(cmds)
    }
    .expect("serialize");
    let roundtrip: Vec<T> = serde_json::from_str(&json).expect("deserialize");
    assert_eq!(roundtrip.len(), cmds.len());
}

#[test]
fn test_structure_commands() {
    let cmds = vec![
        StructureCmd::Place {
            structure_type: "GraniteFortressWall".into(),
            position: [10.0, 0.0, 10.0],
            rotation_yaw: 90.0,
        },
        StructureCmd::BuildWall {
            style: "CyberMetal".into(),
            start: [0.0, 0.0, 0.0],
            end: [50.0, 0.0, 0.0],
        },
        StructureCmd::Demolish {
            center: [25.0, 0.0, 25.0],
            radius: 15.0,
        },
    ];

    assert_json_roundtrip_len(&cmds, true);
}

#[test]
fn test_companion_commands() {
    let cmds = vec![
        CompanionCmd::SpawnDefenders { count: 3 },
        CompanionCmd::TameFox {
            radius: 20.0,
            name: Some("Blaze".into()),
        },
        CompanionCmd::DismissDefenders,
    ];

    assert_json_roundtrip_len(&cmds, false);
}

#[test]
fn test_loot_commands() {
    let cmds = vec![
        LootCmd::SpawnCoffer {
            position: [100.0, -20.0, 150.0],
            contents: vec![
                InventoryGrant {
                    item: "gold".into(),
                    quantity: 3,
                },
                InventoryGrant {
                    item: "platinum".into(),
                    quantity: 1,
                },
            ],
        },
        LootCmd::DropItems {
            position: [50.0, 0.0, 50.0],
            items: vec![InventoryGrant {
                item: "crystal_shard".into(),
                quantity: 5,
            }],
        },
    ];

    assert_json_roundtrip_len(&cmds, false);
}
