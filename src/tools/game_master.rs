use crate::game_master::WorldSpec;
use crate::tools::{AgentTool, ToolContext};
use async_trait::async_trait;
use miette::{IntoDiagnostic, Result};
use ollama_rs::generation::tools::ToolInfo;
use schemars::JsonSchema;
use serde::Deserialize;
use serde_json::Value;

#[derive(Debug, Deserialize, JsonSchema)]
pub struct GameMasterToolArgs {
    #[schemars(
        description = "WorldSpec command containing structures, terrain, weather, celestial bodies, gravity, creatures, quests, dialogue, or player grants to send to the live game world."
    )]
    pub spec: WorldSpec,
}

/// Tool allowing Tempest AI to act as an autonomous Game Master for Tempest Rising.
/// Mutates structures, terrain, weather, gravity, celestial events, creatures,
/// player health/items, and custom quests in real time.
pub struct GameMasterTool;

#[async_trait]
impl AgentTool for GameMasterTool {
    fn name(&self) -> &'static str {
        "game_master_mutate_world"
    }

    fn description(&self) -> &'static str {
        "Acts as AI Game Master for Tempest Rising. Mutates procedural buildings/walls/blueprints (materials: ClassicBrickWall, Watchtower, Staircase, Ramp, WoodenBridge, PalisadeFence, GraniteFortressWall, LogTimberWall, CyberMetalWall), subterranean caverns and Leviathan boss encounters, custom HUD reticle modes, terrain biomes (Temperate, Arid, Tundra, Arctic, Volcanic, SkyIsland, DeepCavern), topography presets (AlpineRidges, CanyonMesas, RollingPlains, VolcanicCalderas, SkySpirePlateaus), weather kinds (Clear, Rain, HeavyRain, Thunderstorm, Snow, Blizzard, VolcanicAsh, CrystalFog), orbital decay, gravity physics, celestial events, creatures (Fox, Monster, Triangaroo, Polypug, Alien), player items/health/weapons/perks/XP, and custom quests."
    }

    fn is_modifying(&self) -> bool {
        true
    }

    fn tool_info(&self) -> ToolInfo {
        crate::tools::build_tool_info::<GameMasterToolArgs>(self)
    }

    async fn execute(&self, args: &Value, _context: ToolContext) -> Result<String> {
        let parsed: GameMasterToolArgs = serde_json::from_value(args.clone()).into_diagnostic()?;

        // Send HTTP POST request to Nexus API endpoint at http://127.0.0.1:8080/api/gamemaster
        let url = "http://127.0.0.1:8080/api/gamemaster";
        let client = reqwest::Client::new();

        match client.post(url).json(&parsed.spec).send().await {
            Ok(resp) if resp.status().is_success() => Ok(format!(
                "🎮 [GAME MASTER] Successfully mutated world with WorldSpec:\n{}",
                serde_json::to_string_pretty(&parsed.spec).unwrap_or_default()
            )),
            Ok(resp) => Err(miette::miette!(
                "Nexus server returned HTTP status {} when mutating world.",
                resp.status()
            )),
            Err(e) => Err(miette::miette!(
                "Failed to send WorldSpec to Nexus server at {}: {}. Ensure Tempest AI server is running in Web Nexus mode (`cargo run -- --web`).",
                url,
                e
            )),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_game_master_tool_info() {
        let tool = GameMasterTool;
        assert_eq!(tool.name(), "game_master_mutate_world");
        let info = tool.tool_info();
        assert_eq!(info.function.name, "game_master_mutate_world");
    }
}
