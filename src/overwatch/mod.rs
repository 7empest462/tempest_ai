//! Overwatch Context Rules Engine
//!
//! Implements Skelegent ContextOps for catching model hallucinations
//! before they reach the user. These rules apply backpressure to the agent loop
//! by injecting system corrections and forcing re-rolls when the model lies.
//!
//! Built on top of `skg_context_engine::ContextOp` and `Rule` with `Trigger::When`
//! predicates so they participate in the SKG context pipeline natively.
//!
//! ## Features
//! - **Fast-path detection**: Synchronous string-based rules for immediate interception
//! - **SKG integration**: Async context rules with priority ordering
//! - **Context scoring**: Tracks model suspicion level across multiple turns
//! - **Rate limiting**: Prevents infinite retry loops from overwatch triggers
//! - **Predicate caching**: Avoids redundant checks per turn
//! - **Error classification**: Integrates with error_classifier for recovery hints

pub mod builders;
pub mod engine;
pub mod predicates;
pub mod state;

pub use builders::*;
pub use engine::*;
pub use predicates::{escape_json_control_chars, is_complete_tool_json, repair_json_str};
pub use state::*;

#[cfg(test)]
mod tests_guards;
#[cfg(test)]
mod tests_schema;
