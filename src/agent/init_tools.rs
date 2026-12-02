// Copyright (c) 2026 Robert Simens. All Rights Reserved.
// Licensed under the Tempest AI Source-Available License.
// See LICENSE in the project root for full license information.

use crate::memory::MemoryStore;
use parking_lot::Mutex;
use std::sync::Arc;

pub(super) fn build_legacy_tools(
    memory_store: Arc<Mutex<MemoryStore>>,
) -> Vec<Arc<dyn crate::tools::AgentTool>> {
    vec![
        Arc::new(crate::tools::file::ReadFileTool),
        Arc::new(crate::tools::file::WriteFileTool),
        Arc::new(crate::tools::file::ListDirTool),
        Arc::new(crate::tools::file::SearchFilesTool),
        Arc::new(crate::tools::file::DiffFilesTool),
        Arc::new(crate::tools::file::AppendFileTool),
        Arc::new(crate::tools::file::PatchFileTool),
        Arc::new(crate::tools::file::FindReplaceTool),
        Arc::new(crate::tools::file::CreateDirectoryTool),
        Arc::new(crate::tools::file::DeleteFileTool),
        Arc::new(crate::tools::file::RenameFileTool),
        Arc::new(crate::tools::editing::EditFileWithDiffTool),
        Arc::new(crate::tools::editing::MultiEditTool),
        Arc::new(crate::tools::editing::ReplaceFileContentTool),
        Arc::new(crate::tools::execution::RunCommandTool),
        Arc::new(crate::tools::execution::RunTestsTool),
        Arc::new(crate::tools::execution::BuildProjectTool),
        Arc::new(crate::tools::git::GitStatusTool),
        Arc::new(crate::tools::git::GitDiffTool),
        Arc::new(crate::tools::git::GitCommitTool),
        Arc::new(crate::tools::search::SemanticSearchTool),
        Arc::new(crate::tools::search::GrepSearchTool),
        Arc::new(crate::tools::memory::StoreMemoryTool::new(
            memory_store.clone(),
        )),
        Arc::new(crate::tools::memory::RecallMemoryTool::new(
            memory_store.clone(),
        )),
        Arc::new(crate::tools::agent_ops::AskUserTool),
        Arc::new(crate::tools::agent_ops::SpawnSubAgentTool),
        Arc::new(crate::tools::wasm_sandbox::WasmSafeCalculatorTool),
        Arc::new(crate::tools::threat_scanner::ThreatScannerTool),
        Arc::new(crate::tools::csv::QueryCsvTool),
        Arc::new(crate::tools::agent_ops::UpdateTaskContextTool),
        Arc::new(crate::tools::agent_ops::NoOpTool),
        Arc::new(crate::tools::create_model::CreateModelTool),
        Arc::new(crate::tools::blast_radius::BlastRadiusTool),
        #[cfg(feature = "game-master")]
        Arc::new(crate::tools::game_master::GameMasterTool),
        Arc::new(crate::tools::telemetry::SystemTelemetryTool),
        Arc::new(crate::tools::network_manager::ListSocketsTool),
        Arc::new(crate::tools::service_manager::ListServicesTool),
        Arc::new(crate::tools::developer::InitializeRustProjectTool),
        Arc::new(crate::tools::web::SearchWebTool),
        Arc::new(crate::tools::web::ReadUrlTool),
        Arc::new(crate::tools::web::HttpRequestTool),
        Arc::new(crate::tools::web::DownloadFileTool),
        Arc::new(crate::tools::web::StockScraperTool),
        Arc::new(crate::tools::process::RunBackgroundTool),
        Arc::new(crate::tools::process::ReadProcessLogsTool),
        Arc::new(crate::tools::process::KillProcessTool),
        Arc::new(crate::tools::process::WatchDirectoryTool),
        Arc::new(crate::tools::terminal::TerminalSpawnTool),
        Arc::new(crate::tools::terminal::TerminalInputTool),
        Arc::new(crate::tools::terminal::TerminalReadTool),
        Arc::new(crate::tools::terminal::TerminalCloseTool),
        Arc::new(crate::tools::utilities::ClipboardTool),
        Arc::new(crate::tools::utilities::NotifyTool),
        Arc::new(crate::tools::utilities::EnvVarTool),
        Arc::new(crate::tools::utilities::ChmodTool),
        Arc::new(crate::tools::utilities::CalculatorTool),
        Arc::new(crate::tools::knowledge::DistillKnowledgeTool),
        Arc::new(crate::tools::knowledge::SkillRecallTool),
        Arc::new(crate::tools::knowledge::RecallBrainTool),
        Arc::new(crate::tools::knowledge::ListSkillsTool),
        Arc::new(crate::tools::agent_ops::QuerySchemaTool),
        Arc::new(crate::tools::database::SqliteQueryTool),
        Arc::new(crate::tools::network::NetworkCheckTool),
        Arc::new(crate::tools::atlas::TreeTool),
        Arc::new(crate::tools::atlas::ProjectAtlasTool),
        Arc::new(crate::tools::file::ExtractAndWriteTool),
        Arc::new(crate::tools::git::GitActionTool),
        Arc::new(crate::tools::search::IndexFileSemanticallyTool),
        Arc::new(crate::tools::search::IndexFileConceptuallyTool),
        Arc::new(crate::tools::memory::MemorySearchTool::new(memory_store)),
        Arc::new(crate::tools::system::SystemdManagerTool),
        Arc::new(crate::tools::system::CurrentProcessTool),
        Arc::new(crate::tools::process::ListProcessesTool),
        Arc::new(crate::tools::privilege::RequestPrivilegesTool),
        Arc::new(crate::tools::rust::CargoAddTool),
        Arc::new(crate::tools::rust::CrateSearchTool),
        Arc::new(crate::tools::ast::AstOutlineTool),
        Arc::new(crate::tools::ast::AstQueryTool),
        Arc::new(crate::tools::ast::AstEditTool),
        Arc::new(crate::tools::visualization::GenerateGraphTool),
    ]
}

fn register_skg_core_wave(
    registry: &mut skg_tool::ToolRegistry,
    legacy_tools: &[Arc<dyn crate::tools::AgentTool>],
) {
    // 1. Register Adapted Tools (Bridge) FIRST
    for t in legacy_tools {
        registry.register(Arc::new(crate::tools::skg_adapter::SkgToolAdapter {
            inner: t.clone(),
        }));
    }

    // 2. Register Native Skelegent Tools SECOND (overriding legacy adapted tools with their native SKG versions)
    registry.register(Arc::new(crate::tools::skg_tools::echo::EchoTool::new()));
    registry.register(Arc::new(crate::tools::skg_tools::demo::DemoTool::new()));

    // File Tools
    registry.register(Arc::new(crate::tools::skg_tools::file::ReadFileTool::new()));
    registry.register(Arc::new(crate::tools::skg_tools::file::WriteFileTool::new()));
    registry.register(Arc::new(crate::tools::skg_tools::file::ListDirTool::new()));
    registry.register(Arc::new(
        crate::tools::skg_tools::file::SearchFilesTool::new(),
    ));
    registry.register(Arc::new(crate::tools::skg_tools::file::DiffFilesTool::new()));
    registry.register(Arc::new(
        crate::tools::skg_tools::file::AppendFileTool::new(),
    ));
    registry.register(Arc::new(crate::tools::skg_tools::file::PatchFileTool::new()));
    registry.register(Arc::new(
        crate::tools::skg_tools::file::FindReplaceTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::file::CreateDirectoryTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::file::DeleteFileTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::file::RenameFileTool::new(),
    ));

    // Execution & Search Tools
    registry.register(Arc::new(
        crate::tools::skg_tools::execution::RunCommandTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::execution::RunTestsTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::execution::BuildProjectTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::search::GrepSearchTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::search::SemanticSearchTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::search::IndexFileSemanticallyTool::new(),
    ));
}

fn register_skg_domain_wave(registry: &mut skg_tool::ToolRegistry) {
    // Wave 2: Git, Web, Memory Tools
    registry.register(Arc::new(crate::tools::skg_tools::git::GitStatusTool::new()));
    registry.register(Arc::new(crate::tools::skg_tools::git::GitDiffTool::new()));
    registry.register(Arc::new(crate::tools::skg_tools::git::GitCommitTool::new()));
    registry.register(Arc::new(crate::tools::skg_tools::git::GitActionTool::new()));

    registry.register(Arc::new(crate::tools::skg_tools::web::SearchWebTool::new()));
    registry.register(Arc::new(crate::tools::skg_tools::web::ReadUrlTool::new()));
    registry.register(Arc::new(
        crate::tools::skg_tools::web::RawHttpFetchTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::web::DownloadFileTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::web::GetStockPriceTool::new(),
    ));

    registry.register(Arc::new(
        crate::tools::skg_tools::memory::StoreMemoryTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::memory::RecallMemoryTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::memory::MemorySearchTool::new(),
    ));

    // Wave 3: Editing, Agent Ops, Process, Terminal Tools
    registry.register(Arc::new(
        crate::tools::skg_tools::editing::EditFileWithDiffTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::editing::MultiEditTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::editing::ReplaceFileContentTool::new(),
    ));

    registry.register(Arc::new(
        crate::tools::skg_tools::agent_ops::AskUserTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::agent_ops::SpawnSubAgentTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::agent_ops::UpdateTaskContextTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::agent_ops::QuerySchemaTool::new(),
    ));
    registry.register(Arc::new(crate::tools::skg_tools::agent_ops::NoOpTool::new()));

    registry.register(Arc::new(
        crate::tools::skg_tools::process::RunBackgroundTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::process::ReadProcessLogsTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::process::KillProcessTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::process::WatchDirectoryTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::process::ListProcessesTool::new(),
    ));

    registry.register(Arc::new(
        crate::tools::skg_tools::terminal::TerminalSpawnTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::terminal::TerminalInputTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::terminal::TerminalReadTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::terminal::TerminalCloseTool::new(),
    ));
}

fn register_skg_system_wave(registry: &mut skg_tool::ToolRegistry) {
    // Wave 4: Knowledge, Utilities, AST, Rust Tools
    registry.register(Arc::new(
        crate::tools::skg_tools::knowledge::ListSkillsTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::knowledge::RecallSkillTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::knowledge::DistillKnowledgeTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::knowledge::RecallBrainTool::new(),
    ));

    registry.register(Arc::new(
        crate::tools::skg_tools::utilities::ClipboardTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::utilities::NotifyTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::utilities::EnvVarTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::utilities::ChmodTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::utilities::CalculatorTool::new(),
    ));

    registry.register(Arc::new(crate::tools::skg_tools::ast::AstOutlineTool::new()));
    registry.register(Arc::new(crate::tools::skg_tools::ast::AstEditTool::new()));
    registry.register(Arc::new(crate::tools::skg_tools::ast::AstQueryTool::new()));

    registry.register(Arc::new(crate::tools::skg_tools::rust::CargoAddTool::new()));
    registry.register(Arc::new(
        crate::tools::skg_tools::rust::CargoSearchTool::new(),
    ));

    // Wave 6: Remaining system/development/database/visualization/safety tools
    registry.register(Arc::new(
        crate::tools::skg_tools::wasm_sandbox::WasmSafeCalcTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::threat_scanner::ThreatScanTool::new(),
    ));
    registry.register(Arc::new(crate::tools::skg_tools::csv::QueryCsvTool::new()));
    registry.register(Arc::new(
        crate::tools::skg_tools::telemetry::SystemTelemetryTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::network_manager::ListNetworkSocketsTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::service_manager::ListSystemServicesTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::developer::InitializeRustProjectTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::database::SqliteQueryTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::network::NetworkCheckTool::new(),
    ));
    registry.register(Arc::new(crate::tools::skg_tools::atlas::TreeTool::new()));
    registry.register(Arc::new(
        crate::tools::skg_tools::atlas::ProjectAtlasTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::file::ExtractAndWriteTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::system::SystemdManagerTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::system::CurrentProcessInfoTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::privilege::RequestPrivilegesTool::new(),
    ));
    registry.register(Arc::new(
        crate::tools::skg_tools::visualization::GenerateGraphTool::new(),
    ));
}

pub(super) fn register_skg_native_tools(
    legacy_tools: &[Arc<dyn crate::tools::AgentTool>],
) -> Arc<skg_tool::ToolRegistry> {
    let mut registry = skg_tool::ToolRegistry::new();
    register_skg_core_wave(&mut registry, legacy_tools);
    register_skg_domain_wave(&mut registry);
    register_skg_system_wave(&mut registry);
    Arc::new(registry)
}
