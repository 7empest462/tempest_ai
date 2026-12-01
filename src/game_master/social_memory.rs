// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

//! # Social Memory & Dynamic Story Generator
//!
//! Manages persistent episodic memory, trust ratings, faction standings,
//! autonomous gossip propagation, and multi-stage branching story arcs
//! across the three distinct planetary species:
//! - **Zolyrians** (Surface Native Aliens — Spiritual Council & Scout Vanguard)
//! - **Lithari** (Subterranean Crystalline Beings — Cave Crystal Circle)
//! - **Astronavi** (Interstellar Cybernetic Race — The Merchant Guild Syndicate)

use rustc_hash::FxHashMap;
use serde::{Deserialize, Serialize};

// ─── Species & Factions ───────────────────────────────────────────────────────

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum Species {
    Zolyrian,
    Lithari,
    Astronavi,
}

impl Species {
    pub fn display_name(&self) -> &'static str {
        match self {
            Species::Zolyrian => "Zolyrian Native",
            Species::Lithari => "Lithari Crystalline",
            Species::Astronavi => "Astronavi Cybernetic",
        }
    }

    pub fn icon(&self) -> &'static str {
        match self {
            Species::Zolyrian => "🌊",
            Species::Lithari => "💎",
            Species::Astronavi => "🪙",
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize, schemars::JsonSchema)]
pub enum Faction {
    ZolyrianCouncil,
    ScoutVanguard,
    LithariCircle,
    MerchantGuild,
    SubterraneanOutcasts,
}

impl Faction {
    pub fn display_name(&self) -> &'static str {
        match self {
            Faction::ZolyrianCouncil => "Zolyrian Council of Elders",
            Faction::ScoutVanguard => "Scout Vanguard Division",
            Faction::LithariCircle => "Lithari Subterranean Circle",
            Faction::MerchantGuild => "Astronavi Merchant Guild",
            Faction::SubterraneanOutcasts => "Subterranean Outcasts",
        }
    }

    pub fn species(&self) -> Species {
        match self {
            Faction::ZolyrianCouncil | Faction::ScoutVanguard => Species::Zolyrian,
            Faction::LithariCircle | Faction::SubterraneanOutcasts => Species::Lithari,
            Faction::MerchantGuild => Species::Astronavi,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FactionWarState {
    pub active_conflicts: Vec<(Faction, Faction)>,
    pub tension_levels: FxHashMap<(Faction, Faction), i32>, // 0-100 scale, >80 = War
}

impl Default for FactionWarState {
    fn default() -> Self {
        let mut tension = FxHashMap::default();
        // Base tensions
        tension.insert((Faction::ZolyrianCouncil, Faction::LithariCircle), 40);
        tension.insert((Faction::ZolyrianCouncil, Faction::MerchantGuild), 20);
        tension.insert((Faction::MerchantGuild, Faction::SubterraneanOutcasts), 60);

        Self {
            active_conflicts: Vec::new(),
            tension_levels: tension,
        }
    }
}

// ─── Episodic Memory & Social Graph ──────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EpisodicMemory {
    pub id: String,
    pub timestamp: String,
    pub event_type: String,
    pub description: String,
    pub impact_on_trust: i32,
    pub involves_player: bool,
    pub is_gossip: bool,
    pub origin_npc: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NpcProfile {
    pub id: String,
    pub name: String,
    pub role: String,
    pub species: Species,
    pub faction: Faction,
    pub location: String,
    pub personality_traits: Vec<String>,
    pub trust_toward_player: i32, // -100 (Nemesis) to +100 (Revered Ally)
    pub relationships: FxHashMap<String, i32>, // Other NPC Name -> Affinity (-100 to +100)
    pub memories: Vec<EpisodicMemory>,
    pub known_gossip: Vec<String>,
}

impl NpcProfile {
    pub fn disposition_label(&self) -> &'static str {
        match self.trust_toward_player {
            80..=100 => "Revered Ally",
            40..=79 => "Trusted Friend",
            10..=39 => "Friendly",
            -9..=9 => "Neutral",
            -39..=-10 => "Suspicious",
            -79..=-40 => "Hostile",
            _ => "Sworn Nemesis",
        }
    }

    pub fn record_action(&mut self, description: &str, delta_trust: i32, event_type: &str) {
        self.trust_toward_player = (self.trust_toward_player + delta_trust).clamp(-100, 100);
        let short_id: String = uuid::Uuid::new_v4().to_string().chars().take(8).collect();
        let mem = EpisodicMemory {
            id: format!("mem_{}", short_id),
            timestamp: "RECENT".to_string(),
            event_type: event_type.to_string(),
            description: description.to_string(),
            impact_on_trust: delta_trust,
            involves_player: true,
            is_gossip: false,
            origin_npc: None,
        };
        self.memories.push(mem);
        if self.memories.len() > 20 {
            self.memories.remove(0);
        }
    }

    pub fn receive_gossip(&mut self, origin_npc: &str, gossip_text: &str, delta_trust: i32) {
        // Only accept if not already remembered
        if !self.known_gossip.contains(&gossip_text.to_string()) {
            self.known_gossip.push(gossip_text.to_string());
            self.trust_toward_player = (self.trust_toward_player + delta_trust).clamp(-100, 100);
            let short_id: String = uuid::Uuid::new_v4().to_string().chars().take(8).collect();
            let mem = EpisodicMemory {
                id: format!("gossip_{}", short_id),
                timestamp: "RUMOR".to_string(),
                event_type: "GossipReceived".to_string(),
                description: format!("{}: \"{}\"", origin_npc, gossip_text),
                impact_on_trust: delta_trust,
                involves_player: true,
                is_gossip: true,
                origin_npc: Some(origin_npc.to_string()),
            };
            self.memories.push(mem);
        }
    }
}

// ─── Dynamic Story Arcs ───────────────────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StoryStage {
    pub stage_index: u32,
    pub title: String,
    pub objective: String,
    pub target_location: String,
    pub assigned_npc: String,
    pub required_item: Option<String>,
    pub required_count: u32,
    pub current_progress: u32,
    pub is_completed: bool,
    pub moral_choice: Option<MoralChoice>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MoralChoice {
    pub prompt: String,
    pub option_a: ChoiceOption,
    pub option_b: ChoiceOption,
    pub chosen_option: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChoiceOption {
    pub id: String,
    pub label: String,
    pub consequence_desc: String,
    pub favored_faction: Faction,
    pub opposed_faction: Faction,
    pub trust_reward: i32,
    pub trust_penalty: i32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DynamicStoryArc {
    pub id: String,
    pub title: String,
    pub synopsis: String,
    pub sponsoring_faction: Faction,
    pub target_species: Vec<Species>,
    pub stages: Vec<StoryStage>,
    pub active_stage: u32,
    pub is_completed: bool,
    pub reputation_reward: u32,
}

// ─── Tri-Species Social Memory Store ──────────────────────────────────────────

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SocialMemoryStore {
    pub npcs: FxHashMap<String, NpcProfile>,
    pub faction_reputation: FxHashMap<Faction, i32>, // Faction -> Player Standing (-100 to 100)
    pub active_story_arcs: Vec<DynamicStoryArc>,
    pub recent_gossip_feed: Vec<String>,
    pub war_state: FactionWarState,
}

impl Default for SocialMemoryStore {
    fn default() -> Self {
        let mut store = Self {
            npcs: FxHashMap::default(),
            faction_reputation: FxHashMap::default(),
            active_story_arcs: Vec::new(),
            recent_gossip_feed: Vec::new(),
            war_state: FactionWarState::default(),
        };

        seed_default_factions(&mut store);
        seed_default_npcs(&mut store);
        seed_default_story_arcs(&mut store);
        store
    }
}

fn seed_default_factions(store: &mut SocialMemoryStore) {
    store
        .faction_reputation
        .insert(Faction::ZolyrianCouncil, 15);
    store.faction_reputation.insert(Faction::ScoutVanguard, 10);
    store.faction_reputation.insert(Faction::LithariCircle, 0); // Neutral / Wary
    store.faction_reputation.insert(Faction::MerchantGuild, 20); // Open for commerce
    store
        .faction_reputation
        .insert(Faction::SubterraneanOutcasts, -10);
}

fn seed_default_npcs(store: &mut SocialMemoryStore) {
    // 1. Surface Zolyrians
    store.register_npc(
        "Chieftain Zylar",
        "High Elder of the Zolyrian Council",
        Species::Zolyrian,
        Faction::ZolyrianCouncil,
        "Surface Outpost Platform",
        vec!["Wise".into(), "Spiritual".into(), "Cautious".into()],
        25,
    );
    store.register_npc(
        "Scout Kael",
        "Vanguard Recon Specialist",
        Species::Zolyrian,
        Faction::ScoutVanguard,
        "Village Hatchery Watch",
        vec!["Brave".into(), "Pragmatic".into(), "Vigilant".into()],
        20,
    );
    store.register_npc(
        "Elder Veyla",
        "Keeper of Ancient Relics",
        Species::Zolyrian,
        Faction::ZolyrianCouncil,
        "Hydro-Shrine Sanctuary",
        vec!["Mystic".into(), "Reverent".into(), "Scholarly".into()],
        15,
    );

    // 2. Subterranean Lithari (Cave Dwellers)
    store.register_npc(
        "Geomancer Korvath",
        "Deep Earth Scholar & Crystal Synthesizer",
        Species::Lithari,
        Faction::LithariCircle,
        "Subterranean Cave Sanctum (Y = -150)",
        vec![
            "Stoic".into(),
            "Obsessive".into(),
            "Distrustful of Surface".into(),
        ],
        5,
    );
    store.register_npc(
        "Seeress Lunara",
        "Gravitational & Tectonic Diviner",
        Species::Lithari,
        Faction::LithariCircle,
        "Resonance Monolith Chamber",
        vec![
            "Enigmatic".into(),
            "Attuned to Black Hole".into(),
            "Prophetic".into(),
        ],
        10,
    );
    store.register_npc(
        "Shadow-Weaver Nyx",
        "Subterranean Alchemist & Flare Crafter",
        Species::Lithari,
        Faction::SubterraneanOutcasts,
        "Abyssal Flare Alcove",
        vec!["Secretive".into(), "Resourceful".into(), "Cunning".into()],
        -5,
    );

    // 3. Astronavi (Merchant Guild Syndicate)
    store.register_npc(
        "Trade-Baron Krynn",
        "Interstellar Guildmaster",
        Species::Astronavi,
        Faction::MerchantGuild,
        "Gilded Trading Bazaar",
        vec!["Ambitious".into(), "Shrewd".into(), "Extravagant".into()],
        20,
    );
    store.register_npc(
        "Smuggler Zephyr",
        "Black Market Tech Dealer",
        Species::Astronavi,
        Faction::MerchantGuild,
        "Bazaar Shadows",
        vec![
            "Audacious".into(),
            "Opportunistic".into(),
            "Fast-Talking".into(),
        ],
        15,
    );
    store.register_npc(
        "Quartermaster Vael",
        "Heavy Munitions & Gear Outfitter",
        Species::Astronavi,
        Faction::MerchantGuild,
        "Syndicate Armory Stall",
        vec!["Disciplined".into(), "Direct".into(), "Mercenary".into()],
        15,
    );

    // Seed initial relationship matrix between NPCs
    store.set_npc_relation("Chieftain Zylar", "Geomancer Korvath", 30); // Ancient pact
    store.set_npc_relation("Trade-Baron Krynn", "Geomancer Korvath", -25); // Mining friction
    store.set_npc_relation("Chieftain Zylar", "Trade-Baron Krynn", 10); // Trade accord
    store.set_npc_relation("Scout Kael", "Smuggler Zephyr", -15); // Dislikes smuggling
}

fn seed_default_story_arcs(store: &mut SocialMemoryStore) {
    store.active_story_arcs.push(DynamicStoryArc {
        id: "arc_stellar_resonance".into(),
        title: "🔮 The Tri-Harmonic Resonance".into(),
        synopsis: "The black hole's tidal pull is threatening both the surface shrine and the subterranean crystal sanctum. You must unite the Zolyrians, Lithari, and Merchant Guild to avert a catastrophic planetary core collapse.".into(),
        sponsoring_faction: Faction::ZolyrianCouncil,
        target_species: vec![Species::Zolyrian, Species::Lithari, Species::Astronavi],
        active_stage: 0,
        is_completed: false,
        reputation_reward: 50,
        stages: vec![
            StoryStage {
                stage_index: 0,
                title: "Stage 1: The Subterranean Descent".into(),
                objective: "Descend into the deep caves (Y = -150) and confer with Geomancer Korvath regarding the crystal core fractures.".into(),
                target_location: "Subterranean Cave Sanctum".into(),
                assigned_npc: "Geomancer Korvath".into(),
                required_item: Some("crystal_shard".into()),
                required_count: 5,
                current_progress: 0,
                is_completed: false,
                moral_choice: None,
            },
            StoryStage {
                stage_index: 1,
                title: "Stage 2: Procure Quantum Converters".into(),
                objective: "Negotiate with Trade-Baron Krynn at the Gilded Bazaar to purchase 2 Cybernetic Stabilizer Cores.".into(),
                target_location: "Gilded Trading Bazaar".into(),
                assigned_npc: "Trade-Baron Krynn".into(),
                required_item: Some("alien_tech".into()),
                required_count: 2,
                current_progress: 0,
                is_completed: false,
                moral_choice: Some(MoralChoice {
                    prompt: "Trade-Baron Krynn offers to donate the stabilizer cores for free IF you grant the Merchant Guild exclusive rights to mine the Lithari's sacred deep crystal vein.".into(),
                    option_a: ChoiceOption {
                        id: "accept_mining".into(),
                        label: "Grant Mining Rights (Free Cores, +40 Guild Trust, -50 Lithari Trust)".into(),
                        consequence_desc: "The Merchant Guild sets up drill rigs in the caves. Lithari will view you with hostility.".into(),
                        favored_faction: Faction::MerchantGuild,
                        opposed_faction: Faction::LithariCircle,
                        trust_reward: 40,
                        trust_penalty: -50,
                    },
                    option_b: ChoiceOption {
                        id: "refuse_mining".into(),
                        label: "Refuse & Pay Tech Cores (-2 Alien Tech, +30 Lithari Trust, +10 Zolyrian Trust)".into(),
                        consequence_desc: "You protect the Lithari's sacred sanctum from industrial exploitation.".into(),
                        favored_faction: Faction::LithariCircle,
                        opposed_faction: Faction::MerchantGuild,
                        trust_reward: 30,
                        trust_penalty: -15,
                    },
                    chosen_option: None,
                }),
            },
            StoryStage {
                stage_index: 2,
                title: "Stage 3: The Tri-Harmonic Beacon Awakening".into(),
                objective: "Deliver the stabilized resonance matrix to Chieftain Zylar atop the surface temple platform to harmonize the planetary field.".into(),
                target_location: "Surface Outpost Platform".into(),
                assigned_npc: "Chieftain Zylar".into(),
                required_item: None,
                required_count: 1,
                current_progress: 0,
                is_completed: false,
                moral_choice: None,
            },
        ],
    });
}

impl SocialMemoryStore {
    #[allow(
        clippy::too_many_arguments,
        reason = "Public NPC registration helper takes explicit attributes directly; callers rely on existing signature"
    )]
    pub fn register_npc(
        &mut self,
        name: &str,
        role: &str,
        species: Species,
        faction: Faction,
        location: &str,
        traits: Vec<String>,
        initial_trust: i32,
    ) {
        self.npcs.insert(
            name.to_string(),
            NpcProfile {
                id: format!("npc_{}", name.to_lowercase().replace(' ', "_")),
                name: name.to_string(),
                role: role.to_string(),
                species,
                faction,
                location: location.to_string(),
                personality_traits: traits,
                trust_toward_player: initial_trust,
                relationships: FxHashMap::default(),
                memories: Vec::new(),
                known_gossip: Vec::new(),
            },
        );
    }

    pub fn set_npc_relation(&mut self, npc_a: &str, npc_b: &str, affinity: i32) {
        if let Some(a) = self.npcs.get_mut(npc_a) {
            a.relationships.insert(npc_b.to_string(), affinity);
        }
        if let Some(b) = self.npcs.get_mut(npc_b) {
            b.relationships.insert(npc_a.to_string(), affinity);
        }
    }

    /// Records an in-game action by the player and updates the corresponding NPC and faction.
    pub fn record_player_event(
        &mut self,
        target_npc: Option<&str>,
        target_faction: Option<Faction>,
        event_type: &str,
        description: &str,
        delta_trust: i32,
    ) {
        if let Some(name) = target_npc
            && let Some(npc) = self.npcs.get_mut(name)
        {
            npc.record_action(description, delta_trust, event_type);
        }

        if let Some(faction) = target_faction {
            let current = self.faction_reputation.entry(faction).or_insert(0);
            *current = (*current + delta_trust).clamp(-100, 100);
        }

        // Add to gossip feed so NPCs can exchange it
        let gossip_entry = format!("{}: {}", event_type, description);
        self.recent_gossip_feed.push(gossip_entry);
        if self.recent_gossip_feed.len() > 30 {
            self.recent_gossip_feed.remove(0);
        }
    }

    /// Autonomous Gossip Propagation Step:
    /// Simulates NPC conversations where rumors propagate across the social network.
    pub fn propagate_gossip_step(&mut self) {
        let Some(rumor) = self.recent_gossip_feed.last().cloned() else {
            return;
        };
        let npc_names: Vec<String> = self.npcs.keys().cloned().collect();

        for name in &npc_names {
            if rand::random::<f32>() < 0.65 {
                // 65% chance this NPC learns the rumor from a fellow faction member
                if let Some(npc) = self.npcs.get_mut(name) {
                    let impact = if rumor.contains("restored") || rumor.contains("saved") {
                        3
                    } else if rumor.contains("slain") || rumor.contains("stole") {
                        -4
                    } else {
                        1
                    };
                    npc.receive_gossip("Village Courier", &rumor, impact);
                }
            }
        }
    }

    /// Generates a dynamic greeting for an NPC recalling past events and current trust.
    pub fn generate_dynamic_greeting(&self, npc_name: &str) -> String {
        let Some(npc) = self.npcs.get(npc_name) else {
            return format!("Greetings, traveler. I am {}.", npc_name);
        };

        let disp = npc.disposition_label();
        let recent_mem = npc.memories.last().map(|m| m.description.as_str());

        match npc.species {
            Species::Zolyrian => match npc.trust_toward_player {
                50..=100 => format!(
                    "✨ Harmony upon your journey, honored champion! As {} of the Zolyrian Council, our elders speak of your noble deeds: {}.",
                    npc.name,
                    recent_mem.unwrap_or("your aid in restoring the ancestral shrines")
                ),
                10..=49 => format!(
                    "Greetings, traveler. I am {}. The winds bring word of your travels across our lands.",
                    npc.name
                ),
                -30..=9 => format!(
                    "Greetings, stranger. What brings you before {}? Speak plainly; our people value truth.",
                    npc.name
                ),
                _ => format!(
                    "Halt, outsider. The council remembers your transgressions ({}) and our warriors remain vigilant.",
                    recent_mem.unwrap_or("hostile actions against our people")
                ),
            },
            Species::Lithari => match npc.trust_toward_player {
                40..=100 => format!(
                    "💎 The deep crystals hum with your presence, friend of the earth. I am {}. The subterranean resonance welcomes your return ({})!",
                    npc.name,
                    recent_mem.unwrap_or("the harmonic resonance sings your praise")
                ),
                0..=39 => format!(
                    "You tread upon the ancient stone of the Lithari Sanctum. I am {}. Tread lightly, surface walker.",
                    npc.name
                ),
                _ => format!(
                    "The earth groans under your footsteps, surface dweller! We do not welcome those who bring disturbance to our caverns ({}).",
                    recent_mem.unwrap_or("unauthorized crystal extraction")
                ),
            },
            Species::Astronavi => match npc.trust_toward_player {
                40..=100 => format!(
                    "🪙 Ah, my most esteemed client! Welcome back to the Gilded Bazaar! I am {}. Our ledgers show a stellar credit rating ({})! What exotic cargo can I procure for you today?",
                    npc.name, disp
                ),
                0..=39 => format!(
                    "Welcome, traveler! Credits, tech cores, and crystal shards — everything has a price at {}'s kiosk. Let's talk business.",
                    npc.name
                ),
                _ => "Your credit line with the Astronavi Syndicate is frozen, traveler. Pay your debts before requesting premium manifests.".to_string(),
            },
        }
    }
}
