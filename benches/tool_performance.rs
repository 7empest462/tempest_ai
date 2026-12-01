use criterion::profiler::Profiler;
use criterion::{Criterion, criterion_group, criterion_main};
use pprof::ProfilerGuard;
use serde_json::json;
use skg_tool::ToolDyn;
use std::ffi::c_int;
use std::fs::File;
use std::hint::black_box;
use std::io::Write;
use std::path::Path;
use tempest_ai::tools::{AgentTool, ToolContext};

// Imports
use tempest_ai::tools::file::ReadFileTool as LegacyReadFileTool;
use tempest_ai::tools::skg_tools::file::ReadFileTool as SkgReadFileTool;

use tempest_ai::tools::skg_tools::wasm_sandbox::WasmSafeCalcTool as SkgWasmSafeCalcTool;
use tempest_ai::tools::wasm_sandbox::WasmSafeCalculatorTool as LegacyWasmSafeCalcTool;

use tempest_ai::tools::csv::QueryCsvTool as LegacyQueryCsvTool;
use tempest_ai::tools::skg_tools::csv::QueryCsvTool as SkgQueryCsvTool;

fn bench_tool_pair<L: AgentTool, S: ToolDyn>(
    c: &mut Criterion,
    runtime: &tokio::runtime::Runtime,
    legacy_id: &str,
    legacy_tool: L,
    skg_id: &str,
    skg_tool: S,
    args: &serde_json::Value,
) {
    c.bench_function(legacy_id, |b| {
        b.to_async(runtime).iter(|| async {
            let (context, _) = ToolContext::mock_with_skg(1).unwrap();
            let result = legacy_tool.execute(args, context).await.unwrap();
            black_box(result);
        })
    });

    c.bench_function(skg_id, |b| {
        b.to_async(runtime).iter(|| async {
            let (_, skg_ctx) = ToolContext::mock_with_skg(1).unwrap();
            let result = skg_tool.call(args.clone(), &skg_ctx).await.unwrap();
            black_box(result);
        })
    });
}

fn bench_temp_file_tool_pair<L: AgentTool, S: ToolDyn>(
    c: &mut Criterion,
    legacy_id: &str,
    legacy_tool: L,
    skg_id: &str,
    skg_tool: S,
    payload: &str,
    build_args: impl FnOnce(&str) -> serde_json::Value,
) {
    let runtime = tokio::runtime::Runtime::new().unwrap();
    let temp_file = tempfile::NamedTempFile::new().unwrap();
    std::fs::write(&temp_file, payload).unwrap();
    let args = build_args(temp_file.path().to_str().unwrap());
    bench_tool_pair(c, &runtime, legacy_id, legacy_tool, skg_id, skg_tool, &args);
}

fn bench_read_file_comparison(c: &mut Criterion) {
    bench_temp_file_tool_pair(
        c,
        "legacy_read_file",
        LegacyReadFileTool,
        "skg_read_file",
        SkgReadFileTool::new(),
        "Hello, world! Benchmark comparison payload!",
        |path| json!({ "path": path }),
    );
}

fn bench_wasm_safe_calc_comparison(c: &mut Criterion) {
    let runtime = tokio::runtime::Runtime::new().unwrap();
    let args = json!({
        "lh": 42,
        "rh": 10,
        "op": "add"
    });

    bench_tool_pair(
        c,
        &runtime,
        "legacy_wasm_safe_calc",
        LegacyWasmSafeCalcTool,
        "skg_wasm_safe_calc",
        SkgWasmSafeCalcTool::new(),
        &args,
    );
}

fn bench_query_csv_comparison(c: &mut Criterion) {
    bench_temp_file_tool_pair(
        c,
        "legacy_query_csv",
        LegacyQueryCsvTool,
        "skg_query_csv",
        SkgQueryCsvTool::new(),
        "id,name,role\n1,Alice,Engineer\n2,Bob,Product",
        |csv_path| {
            json!({
                "csv_path": csv_path,
                "action": "inspect_headers"
            })
        },
    );
}

struct FlamegraphProfiler<'a> {
    frequency: c_int,
    active_profiler: Option<ProfilerGuard<'a>>,
}

impl<'a> FlamegraphProfiler<'a> {
    /// Creates a CPU sampling profiler at `frequency` Hz for Criterion `--profile-time` runs.
    fn new(frequency: c_int) -> Self {
        Self {
            frequency,
            active_profiler: None,
        }
    }
}

fn write_flamegraph(
    profiler: ProfilerGuard<'_>,
    benchmark_dir: &Path,
) -> Result<(), Box<dyn std::error::Error>> {
    std::fs::create_dir_all(benchmark_dir)?;
    let output_path = benchmark_dir.join("flamegraph.svg");
    let output_file = File::create(&output_path)?;
    let report = profiler.report().build()?;
    report.flamegraph(output_file)?;
    Ok(())
}

impl<'a> Profiler for FlamegraphProfiler<'a> {
    fn start_profiling(&mut self, _benchmark_id: &str, _benchmark_dir: &Path) {
        match ProfilerGuard::new(self.frequency) {
            Ok(guard) => self.active_profiler = Some(guard),
            Err(err) => {
                let _ = writeln!(std::io::stderr(), "Failed to start pprof profiler: {err}");
            }
        }
    }

    fn stop_profiling(&mut self, _benchmark_id: &str, benchmark_dir: &Path) {
        let Some(profiler) = self.active_profiler.take() else {
            return;
        };
        if let Err(err) = write_flamegraph(profiler, benchmark_dir) {
            let _ = writeln!(std::io::stderr(), "Failed to write pprof flamegraph: {err}");
        }
    }
}

criterion_group! {
    name = benches;
    config = Criterion::default().with_profiler(FlamegraphProfiler::new(100));
    targets = bench_read_file_comparison,
        bench_wasm_safe_calc_comparison,
        bench_query_csv_comparison
}
criterion_main!(benches);
