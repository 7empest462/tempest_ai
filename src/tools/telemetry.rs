use super::{AgentTool, ToolContext};
use async_trait::async_trait;
use miette::Result;
use ollama_rs::generation::tools::ToolInfo;
use schemars::JsonSchema;
use serde::Deserialize;
use serde_json::Value;
use sysinfo::{Components, System};

#[cfg(target_os = "macos")]
use tempest_monitor::macos_helper::get_macos_gpu_info;

#[derive(Deserialize, JsonSchema)]
pub struct SystemTelemetryArgs {
    /// If true, only returns a high-level dashboard (CPU, RAM, GPU temp, Top 5) and skips the full sensor list.
    pub summary_only: Option<bool>,
    /// If true, performs a deep 3D topology sweep including disks and network interfaces (replaces system_oracle_3d).
    pub extensive: Option<bool>,
}

pub(crate) fn read_gpu_temp_str(components: &Components) -> String {
    #[cfg(target_os = "macos")]
    {
        // Apple Silicon GPU sensors often use TG0p, TG1p, TG0D, TG1D, Ts0P, Tp0P, Tp09
        const PRIORITY_KEYS: [&str; 9] = [
            "TG0p", "TG0D", "TG0P", "TG1p", "TG1D", "Ts0P", "Tp0P", "Tp09", "TA0p",
        ];
        PRIORITY_KEYS
            .iter()
            .find_map(|key| {
                components
                    .iter()
                    .find(|c| c.label() == *key)
                    .and_then(|c| c.temperature())
                    .filter(|&t| t > 0.0)
                    .map(|t| format!("{t:.1} °C"))
            })
            .unwrap_or_else(|| "Unknown".to_string())
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = components;
        "Unknown".to_string()
    }
}

pub(crate) fn format_sensor_label(raw_label: &str) -> String {
    #[cfg(target_os = "macos")]
    if raw_label.len() == 4 {
        return format!(
            "{} ({})",
            tempest_monitor::macos_helper::decode_smc_label(raw_label),
            raw_label
        );
    }
    raw_label.to_string()
}

pub struct SystemTelemetryTool;

#[async_trait]
impl AgentTool for SystemTelemetryTool {
    fn name(&self) -> &'static str {
        "system_telemetry"
    }
    fn description(&self) -> &'static str {
        "Performs a COMPLETE SYSTEM DIAGNOSTIC SCAN (Hardware, GPU, Services, Network, SSD). This is your primary tool for all 'checks' and 'scans'. Use extensive=true for deep sweeps."
    }

    fn tool_info(&self) -> ToolInfo {
        crate::tools::build_tool_info::<SystemTelemetryArgs>(self)
    }

    async fn execute(&self, args: &Value, context: ToolContext) -> Result<String> {
        let typed_args: SystemTelemetryArgs =
            serde_json::from_value(args.clone()).unwrap_or(SystemTelemetryArgs {
                summary_only: Some(false),
                extensive: Some(false),
            });
        let summary_only = typed_args.summary_only.unwrap_or(false);
        let extensive = typed_args.extensive.unwrap_or(false);
        let is_root = context.is_root.load(std::sync::atomic::Ordering::SeqCst);

        Ok(build_system_telemetry_report(
            summary_only,
            extensive,
            is_root,
        ))
    }
}

pub(crate) fn build_system_telemetry_report(
    summary_only: bool,
    extensive: bool,
    is_root: bool,
) -> String {
    let mut sys = System::new_with_specifics(sysinfo::RefreshKind::everything());
    sys.refresh_all();
    let components = Components::new_with_refreshed_list();

    let load = System::load_average();
    let total_mem = sys.total_memory() as f64 / 1024.0 / 1024.0 / 1024.0;
    let used_mem = sys.used_memory() as f64 / 1024.0 / 1024.0 / 1024.0;
    let gpu_temp_str = read_gpu_temp_str(&components);

    let mut report = format!(
        "--- [ TEMPEST MONITOR DASHBOARD ] ---\n\
         - CPU: {:.1}% avg (Load: {} {} {})\n\
         - RAM: {:.2} GB / {:.2} GB ({:.1}%)\n\
         - GPU Temperature: {}\n",
        sys.global_cpu_usage(),
        load.one,
        load.five,
        load.fifteen,
        used_mem,
        total_mem,
        (used_mem / total_mem * 100.0),
        gpu_temp_str
    );

    if !is_root {
        report.push_str("⚠️  Note: Restricted privileges. Run as sudo for full GPU/SMC matrix.\n");
    }

    if !summary_only {
        append_sensor_list(&mut report, &components, extensive);
        append_gpu_telemetry(&mut report);
    }

    if extensive {
        append_extensive_topology(&mut report, &sys);
    }

    append_top_processes(&mut report, if extensive { 30 } else { 5 });
    report
}

fn append_sensor_list(report: &mut String, components: &Components, extensive: bool) {
    report.push_str("\n- Full Sensor List:\n");
    let total_sensors = components.len();
    let mut sensor_list = components
        .iter()
        .filter(|c| c.temperature().unwrap_or(0.0) > 0.0)
        .collect::<Vec<_>>();

    // 🔥 Priority: Sort by temperature descending to catch overheating first
    sensor_list.sort_by(|a, b| {
        b.temperature()
            .unwrap_or(0.0)
            .partial_cmp(&a.temperature().unwrap_or(0.0))
            .unwrap_or(std::cmp::Ordering::Equal)
    });

    let sensor_limit = 15;
    let show_count = std::cmp::min(sensor_list.len(), sensor_limit);
    if show_count == 0 {
        report.push_str("  - [NONE DETECTED]\n");
        return;
    }

    for sensor in sensor_list.iter().take(show_count) {
        let raw_label = sensor.label();
        let label = format_sensor_label(raw_label);
        if extensive {
            report.push_str(&format!(
                "  - {}: {:.1} °C [Raw: {}]\n",
                label,
                sensor.temperature().unwrap_or(0.0),
                raw_label
            ));
        } else {
            report.push_str(&format!(
                "  - {}: {:.1} °C\n",
                label,
                sensor.temperature().unwrap_or(0.0)
            ));
        }
    }
    if total_sensors > sensor_limit {
        report.push_str("  ... [TRUNCATED] Critical thermal sensors prioritized above.\n");
    }
}

fn append_gpu_telemetry(report: &mut String) {
    #[cfg(target_os = "macos")]
    {
        let tel = get_macos_gpu_info(false);
        report.push_str(&format!(
            "- GPU (Native): {}\n  - Usage: {:.1}%\n  - GPU Power: {} mW\n  - Package Power: {} mW\n",
            tel.model,
            tel.usage_pct,
            tel.power_mw.map(|v: f64| v.to_string()).unwrap_or_else(|| "-".to_string()),
            tel.package_power_mw.map(|v: f64| v.to_string()).unwrap_or_else(|| "-".to_string())
        ));
    }

    #[cfg(target_os = "linux")]
    {
        let tel = tempest_monitor::linux_helper::collect_gpu_telemetry();
        report.push_str(&format!(
            "- GPU (Unified): {} [Driver: {}]\n  - Load: {:.1}%\n",
            tel.model, tel.driver, tel.usage_pct
        ));
        if let Some(t) = tel.temp_c {
            report.push_str(&format!("  - Temp: {} °C\n", t));
        }
        if let Some(clk) = tel.clock_mhz {
            report.push_str(&format!("  - Clock: {} MHz\n", clk));
        }
        if let (Some(used), Some(total)) = (tel.vram_used, tel.vram_total) {
            let u_gb = used as f64 / 1024.0 / 1024.0 / 1024.0;
            let t_gb = total as f64 / 1024.0 / 1024.0 / 1024.0;
            report.push_str(&format!(
                "  - VRAM: {:.2} GB / {:.2} GB ({:.1}%)\n",
                u_gb,
                t_gb,
                (u_gb / t_gb * 100.0)
            ));
        }
        if !tel.nvidia_info.is_empty() {
            report.push_str("  - NVIDIA Cluster Details:\n");
            for gpu in tel.nvidia_info {
                report.push_str(&format!(
                    "    - {}: Temp {} °C, Memory {:.1}%, Power {} mW\n",
                    gpu.name, gpu.temperature, gpu.memory_used_pct, gpu.power_usage_mw
                ));
            }
        }
    }

    #[cfg(not(any(target_os = "macos", target_os = "linux")))]
    let _ = report;
}

fn append_extensive_topology(report: &mut String, sys: &System) {
    use sysinfo::{Disks, Networks};
    report.push_str("\n--- [ EXTENSIVE TOPOLOGY ] ---\n");

    let services = tempest_monitor::system_helper::get_services();
    let running = services.iter().filter(|s| s.pid.is_some()).count();
    let errors = services
        .iter()
        .filter(|s| {
            if cfg!(target_os = "macos") {
                s.status != 0
                    && s.status != 1
                    && s.status != 78
                    && s.status != -9
                    && s.status != -15
            } else {
                s.status != 0
            }
        })
        .count();

    report.push_str(&format!(
        "\n💼 SERVICES: {} Total | {} Running | {} Potential Errors\n",
        services.len(),
        running,
        errors
    ));

    let sockets = tempest_monitor::system_helper::get_sockets(sys);
    let listening = sockets.iter().filter(|s| s.state == "LISTEN").count();
    let established = sockets.iter().filter(|s| s.state == "ESTABLISHED").count();
    report.push_str(&format!(
        "🕸️  SOCKETS: {} Listening | {} Established\n",
        listening, established
    ));

    report.push_str("\n💾 DISKS\n");
    let disks = Disks::new_with_refreshed_list();
    for disk in &disks {
        report.push_str(&format!(
            "  - {:?} [{:?}] | Mounted at: {:?} | {} / {} GB\n",
            disk.name(),
            disk.kind(),
            disk.mount_point(),
            (disk.total_space() - disk.available_space()) / 1_000_000_000,
            disk.total_space() / 1_000_000_000
        ));
    }

    report.push_str("\n📡 NETWORKS\n");
    let networks = Networks::new_with_refreshed_list();
    for (name, data) in &networks {
        report.push_str(&format!(
            "  - {}: MAC {} | Tx: {}B, Rx: {}B\n",
            name,
            data.mac_address(),
            data.total_transmitted(),
            data.total_received()
        ));
    }
}

fn append_top_processes(report: &mut String, proc_count: usize) {
    report.push_str(&format!(
        "\n💡 Top {} Processes (Memory Hogs):\n",
        proc_count
    ));

    let top_mem = tempest_monitor::process_helper::get_top_memory_processes(proc_count);
    for p in top_mem {
        let mb = p.memory_bytes / 1024 / 1024;
        report.push_str(&format!(
            "  - {} (PID: {}): {} MB | {:.1}% CPU\n",
            p.name, p.pid, mb, p.cpu_usage
        ));
    }
}
