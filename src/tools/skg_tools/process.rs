// ==========================================
// ⚙️ SKG PROCESS TOOLS — Native Skelegent Implementations
// ==========================================
// Replaces the legacy AgentTool process tools.

use skg_tool::ToolError;
use std::collections::HashMap;
use std::io::{BufReader, Read};
use std::process::{Command, Stdio};
use std::sync::{Arc, Mutex, OnceLock};

type ProcessLogs = Arc<Mutex<String>>;

fn process_registry() -> &'static Mutex<HashMap<String, ProcessLogs>> {
    static REGISTRY: OnceLock<Mutex<HashMap<String, ProcessLogs>>> = OnceLock::new();
    REGISTRY.get_or_init(|| Mutex::new(HashMap::new()))
}

// ── run_background ─────────────────────────────────────────────────────────────

skg_sync_tool! {
    struct: RunBackgroundTool,
    name: "run_background",
    description: "Spawns a long-running bash/zsh command in the background (like starting a web server). Returns a process_id immediately. Use read_process_logs to check its output.",
    fn: run_background(command: String)
}

pub fn run_background(command: String) -> Result<serde_json::Value, ToolError> {
    let mut child_cmd = if cfg!(target_os = "windows") {
        let mut c = Command::new("cmd");
        c.arg("/C").arg(&command);
        c
    } else {
        let current_path = std::env::var("PATH").unwrap_or_default();
        let new_path = format!("/opt/homebrew/bin:/usr/local/bin:{}", current_path);
        let mut c = Command::new("sh");
        c.env("PATH", new_path);
        c.arg("-c").arg(&command);
        c
    };

    let mut child = child_cmd
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|e| ToolError::ExecutionFailed(format!("Failed to spawn process: {}", e)))?;

    let process_id = child.id().to_string();

    // Setup shared log buffer
    let logs = Arc::new(Mutex::new(String::new()));

    let stdout = child
        .stdout
        .take()
        .ok_or_else(|| ToolError::ExecutionFailed("Failed to open stdout".to_string()))?;
    let stderr = child
        .stderr
        .take()
        .ok_or_else(|| ToolError::ExecutionFailed("Failed to open stderr".to_string()))?;

    let logs_clone1 = Arc::clone(&logs);
    std::thread::spawn(move || {
        let mut reader = BufReader::new(stdout);
        let mut buf = [0; 1024];
        while let Ok(n) = reader.read(&mut buf) {
            if n == 0 {
                break;
            }
            if let Ok(mut l) = logs_clone1.lock() {
                l.push_str(&String::from_utf8_lossy(buf.get(..n).unwrap_or(&[])));
            }
        }
    });

    let logs_clone2 = Arc::clone(&logs);
    std::thread::spawn(move || {
        let mut reader = BufReader::new(stderr);
        let mut buf = [0; 1024];
        while let Ok(n) = reader.read(&mut buf) {
            if n == 0 {
                break;
            }
            if let Ok(mut l) = logs_clone2.lock() {
                l.push_str(&String::from_utf8_lossy(buf.get(..n).unwrap_or(&[])));
            }
        }
    });

    process_registry()
        .lock()
        .map_err(|_| ToolError::ExecutionFailed("Registry Poisoned".to_string()))?
        .insert(process_id.clone(), logs);

    Ok(serde_json::Value::String(format!(
        "Background process spawned successfully with ID: {}",
        process_id
    )))
}

// ── read_process_logs ──────────────────────────────────────────────────────────

skg_sync_tool! {
    struct: ReadProcessLogsTool,
    name: "read_process_logs",
    description: "Reads the stdout and stderr of a background process using its process_id.",
    fn: read_process_logs(process_id: String)
}

pub fn read_process_logs(process_id: String) -> Result<serde_json::Value, ToolError> {
    let registry = process_registry()
        .lock()
        .map_err(|_| ToolError::ExecutionFailed("Registry Poisoned".to_string()))?;

    if let Some(logs) = registry.get(&process_id) {
        let log_text = logs
            .lock()
            .map_err(|_| ToolError::ExecutionFailed("Logs Poisoned".to_string()))?
            .clone();

        if log_text.is_empty() {
            Ok(serde_json::Value::String(
                "Process has produced no output yet.".to_string(),
            ))
        } else {
            let max_len = 4000;
            if log_text.len() > max_len {
                let safe_start = log_text
                    .char_indices()
                    .rev()
                    .nth(max_len)
                    .map(|(i, _)| i)
                    .unwrap_or(0);
                Ok(serde_json::Value::String(format!(
                    "...[truncated]...\n{}",
                    log_text.get(safe_start..).unwrap_or(&log_text)
                )))
            } else {
                Ok(serde_json::Value::String(log_text))
            }
        }
    } else {
        Ok(serde_json::Value::String(format!(
            "Error: No background process found with ID '{}'",
            process_id
        )))
    }
}

// ── kill_process ───────────────────────────────────────────────────────────────

skg_sync_tool! {
    struct: KillProcessTool,
    name: "kill_process",
    description: "Kill a running background process by its process ID.",
    fn: kill_process(
        pid: String,
        signal: Option<String>,
    )
}

pub fn kill_process(pid: String, signal: Option<String>) -> Result<serde_json::Value, ToolError> {
    let signal_owned = signal.unwrap_or_else(|| "TERM".to_string());
    let signal_str = signal_owned.as_str();

    #[cfg(unix)]
    let output = std::process::Command::new("kill")
        .args([&format!("-{}", signal_str), &pid])
        .output()
        .map_err(|e| ToolError::ExecutionFailed(format!("Failed to run kill command: {}", e)))?;

    #[cfg(not(unix))]
    let output = std::process::Command::new("taskkill")
        .args(["/F", "/PID", &pid])
        .output()
        .map_err(|e| ToolError::ExecutionFailed(format!("Failed to run taskkill: {}", e)))?;

    if output.status.success() {
        process_registry()
            .lock()
            .map_err(|_| ToolError::ExecutionFailed("Registry Poisoned".to_string()))?
            .remove(&pid);
        Ok(serde_json::Value::String(format!(
            "✅ Sent {} signal to process {}",
            signal_str, pid
        )))
    } else {
        let err = String::from_utf8_lossy(&output.stderr);
        Ok(serde_json::Value::String(format!(
            "❌ Failed to kill process {}: {}",
            pid,
            err.trim()
        )))
    }
}

// ── watch_directory ────────────────────────────────────────────────────────────

skg_sync_tool! {
    struct: WatchDirectoryTool,
    name: "watch_directory",
    description: "Starts a persistent background daemon that watches a directory for file modifications. When you make changes to files, it will instantly run the 'trigger_command' provided.",
    fn: watch_directory(
        path: String,
        trigger_command: String,
    )
}

pub fn watch_directory(
    path: String,
    trigger_command: String,
) -> Result<serde_json::Value, ToolError> {
    use notify::Watcher;

    let path_expanded = shellexpand::tilde(&path).to_string();
    let success_msg = format!(
        "Successfully spawned File-Watching Daemon on directory: '{}'. It will automatically execute '{}' upon any file modifications.",
        path_expanded, trigger_command
    );

    std::thread::spawn(move || {
        let (tx, rx) = std::sync::mpsc::channel();

        let mut watcher = match notify::recommended_watcher(tx) {
            Ok(w) => w,
            Err(e) => {
                tracing::error!("Failed to initialize watcher: {}", e);
                return;
            }
        };

        if let Err(e) = watcher.watch(
            std::path::Path::new(&path_expanded),
            notify::RecursiveMode::Recursive,
        ) {
            tracing::error!("Failed to watch path {}: {}", path_expanded, e);
            return;
        }

        let mut last_trigger = std::time::Instant::now();

        loop {
            match rx.recv() {
                Ok(Ok(event)) => {
                    if let notify::EventKind::Modify(_) = event.kind
                        && last_trigger.elapsed() > std::time::Duration::from_millis(1500)
                    {
                        let mut trigger_cmd = if cfg!(target_os = "windows") {
                            let mut c = std::process::Command::new("cmd");
                            c.arg("/C").arg(&trigger_command);
                            c
                        } else {
                            let mut c = std::process::Command::new("sh");
                            c.arg("-c").arg(&trigger_command);
                            c
                        };
                        let _ = trigger_cmd.current_dir(&path_expanded).spawn();
                        last_trigger = std::time::Instant::now();
                    }
                }
                Ok(Err(e)) => tracing::warn!("Watch error: {:?}", e),
                Err(_) => break,
            }
        }
    });

    Ok(serde_json::Value::String(success_msg))
}

// ── list_processes ────────────────────────────────────────────────────────────

skg_sync_tool! {
    struct: ListProcessesTool,
    name: "list_processes",
    description: "Lists running system processes with PID, name, CPU usage, and memory. Supports an optional filter.",
    fn: list_processes(filter: Option<String>)
}

pub fn list_processes(filter: Option<String>) -> Result<serde_json::Value, ToolError> {
    let filter_lower = filter.map(|f| f.to_lowercase());

    let mut sys = sysinfo::System::new_all();
    sys.refresh_all();

    let mut processes: Vec<_> = sys.processes().values().collect();
    processes.sort_by(|a, b| {
        b.cpu_usage()
            .partial_cmp(&a.cpu_usage())
            .unwrap_or(std::cmp::Ordering::Equal)
            .then_with(|| a.name().cmp(b.name()))
    });

    let mut table = String::new();
    table.push_str("| PID | Name | CPU (%) | Memory (MB) |\n");
    table.push_str("|---|---|---|---|\n");

    let mut count = 0;
    for proc in processes {
        let name = proc.name().to_string_lossy();
        if let Some(f) = &filter_lower
            && !name.to_lowercase().contains(f)
        {
            continue;
        }

        let mem_mb = proc.memory() as f64 / 1024.0 / 1024.0;
        table.push_str(&format!(
            "| {} | {} | {:.1}% | {:.1} MB |\n",
            proc.pid(),
            name,
            proc.cpu_usage(),
            mem_mb
        ));
        count += 1;

        if filter_lower.is_none() && count >= 50 {
            table.push_str(&format!("| ... | and {} more processes. Use the 'filter' parameter to narrow down. | ... | ... |\n", sys.processes().len() - 50));
            break;
        }
    }

    if count == 0 {
        if let Some(f) = &filter_lower {
            Ok(serde_json::Value::String(format!(
                "No processes found matching filter: '{}'",
                f
            )))
        } else {
            Ok(serde_json::Value::String(
                "No running processes found.".to_string(),
            ))
        }
    } else {
        Ok(serde_json::Value::String(table))
    }
}
