use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use super::social_memory::Faction;

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct DilemmaSpec {
    pub dilemma_id: String,
    pub title: String,
    pub description: String,
    pub choice_a: DilemmaChoice,
    pub choice_b: DilemmaChoice,
}

#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct DilemmaChoice {
    pub id: String,
    pub label: String,
    pub consequence_text: String,
    pub favored_faction: Option<Faction>,
    pub opposed_faction: Option<Faction>,
    pub trust_change: i32,
    pub tension_change: i32,
}
