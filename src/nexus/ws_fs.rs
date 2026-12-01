use axum::extract::ws::Message;
use portable_pty::{CommandBuilder, MasterPty, PtySize, native_pty_system};
use std::io::{Read, Write};
use std::sync::Arc;

use super::server::send_nexus_response;
use super::types::{FileItem, NexusResponse, SearchMatch};

fn collect_visible_dir_items(dir_path: &str) -> std::io::Result<Vec<FileItem>> {
    let entries = std::fs::read_dir(dir_path)?;
    let mut items = Vec::new();
    for entry in entries.flatten() {
        if let Ok(name) = entry.file_name().into_string()
            && !name.starts_with('.')
        {
            items.push(FileItem {
                name,
                is_dir: entry.path().is_dir(),
            });
        }
    }
    Ok(items)
}

async fn send_done_or_err(
    ws_tx: &tokio::sync::mpsc::Sender<Message>,
    res: std::io::Result<()>,
    err_prefix: &str,
) {
    match res {
        Ok(()) => send_nexus_response(ws_tx, &NexusResponse::Done).await,
        Err(e) => {
            let msg = if err_prefix.is_empty() {
                e.to_string()
            } else {
                format!("{}: {}", err_prefix, e)
            };
            send_nexus_response(ws_tx, &NexusResponse::Error { message: msg }).await;
        }
    }
}

pub(super) async fn handle_list_files(ws_tx: &tokio::sync::mpsc::Sender<Message>, path: &str) {
    tracing::debug!("📁 [NEXUS]: ListFiles requested for path: {:?}", path);
    let dir_path = if path.is_empty() || path == "." {
        "."
    } else {
        path
    };

    let current_path = std::fs::canonicalize(dir_path)
        .unwrap_or_else(|_| std::path::PathBuf::from(dir_path))
        .to_string_lossy()
        .to_string();

    let items = match collect_visible_dir_items(dir_path) {
        Ok(items) => {
            tracing::debug!("📁 [NEXUS]: Read dir success, found {} items", items.len());
            items
        }
        Err(e) => {
            tracing::warn!("📁 [NEXUS]: Read dir failed for {:?}: {:?}", dir_path, e);
            Vec::new()
        }
    };
    let res = NexusResponse::FileTree {
        items,
        current_path,
    };
    send_nexus_response(ws_tx, &res).await;
}

pub(super) async fn handle_list_folder_items(
    ws_tx: &tokio::sync::mpsc::Sender<Message>,
    path: String,
) {
    tracing::debug!("📁 [NEXUS]: ListFolderItems requested for path: {:?}", path);
    let dir_str = if !path.starts_with('/') && std::path::Path::new(&format!("/{}", path)).exists()
    {
        format!("/{}", path)
    } else if path.is_empty() || path == "." {
        ".".to_string()
    } else {
        path.clone()
    };
    let items = collect_visible_dir_items(&dir_str).unwrap_or_default();
    tracing::debug!(
        "📁 [NEXUS]: ListFolderItems for {:?} found {} items",
        dir_str,
        items.len()
    );
    let res = NexusResponse::FolderItems { path, items };
    send_nexus_response(ws_tx, &res).await;
}

pub(super) async fn handle_read_file(ws_tx: &tokio::sync::mpsc::Sender<Message>, path: String) {
    match std::fs::read_to_string(&path) {
        Ok(content) => {
            send_nexus_response(ws_tx, &NexusResponse::FileContent { path, content }).await;
        }
        Err(e) => {
            let res = NexusResponse::Error {
                message: e.to_string(),
            };
            send_nexus_response(ws_tx, &res).await;
        }
    }
}

pub(super) async fn handle_write_file(
    ws_tx: &tokio::sync::mpsc::Sender<Message>,
    path: &str,
    content: &str,
) {
    if std::fs::write(path, content).is_ok() {
        send_nexus_response(ws_tx, &NexusResponse::Done).await;
    } else {
        let res = NexusResponse::Error {
            message: format!("Failed to write to {}", path),
        };
        send_nexus_response(ws_tx, &res).await;
    }
}

pub(super) async fn handle_create_file(ws_tx: &tokio::sync::mpsc::Sender<Message>, path: &str) {
    if let Some(parent) = std::path::Path::new(path).parent() {
        let _ = std::fs::create_dir_all(parent);
    }
    send_done_or_err(
        ws_tx,
        std::fs::File::create(path).map(|_| ()),
        "Failed to create file",
    )
    .await;
}

pub(super) async fn handle_create_folder(ws_tx: &tokio::sync::mpsc::Sender<Message>, path: &str) {
    send_done_or_err(
        ws_tx,
        std::fs::create_dir_all(path),
        "Failed to create folder",
    )
    .await;
}

pub(super) async fn handle_delete_item(ws_tx: &tokio::sync::mpsc::Sender<Message>, path: &str) {
    let target = std::path::Path::new(path);
    let result = if target.is_dir() {
        std::fs::remove_dir_all(target)
    } else {
        std::fs::remove_file(target)
    };
    send_done_or_err(ws_tx, result, "Failed to delete").await;
}

pub(super) async fn handle_rename_item(
    ws_tx: &tokio::sync::mpsc::Sender<Message>,
    old_path: &str,
    new_path: &str,
) {
    send_done_or_err(
        ws_tx,
        std::fs::rename(old_path, new_path),
        "Failed to rename",
    )
    .await;
}

fn build_pty_command() -> CommandBuilder {
    let shell = if cfg!(target_os = "windows") {
        "powershell.exe".to_string()
    } else if let Ok(s) = std::env::var("SHELL") {
        s
    } else {
        "zsh".to_string()
    };
    let mut cmd = CommandBuilder::new(&shell);
    if shell.ends_with("zsh") || shell.ends_with("bash") {
        cmd.arg("-l");
    }
    cmd.cwd(std::env::current_dir().unwrap_or_else(|_| std::path::PathBuf::from("/")));
    cmd.env("TERM", "xterm-256color");
    cmd.env("COLORTERM", "truecolor");
    if let Ok(home) = std::env::var("HOME") {
        cmd.env("HOME", &home);
    }
    if let Ok(path) = std::env::var("PATH") {
        cmd.env("PATH", &path);
    }
    cmd
}

pub(super) async fn handle_terminal_spawn(
    ws_tx: tokio::sync::mpsc::Sender<Message>,
    ws_tx_pty: tokio::sync::mpsc::Sender<Message>,
    pty_writer: Arc<tokio::sync::Mutex<Option<Box<dyn Write + Send>>>>,
    pty_pair: Arc<tokio::sync::Mutex<Option<Box<dyn MasterPty + Send>>>>,
) {
    tracing::info!("🖥️  [NEXUS]: TerminalSpawn received, opening PTY...");
    let pty_system = native_pty_system();
    let pair = match pty_system.openpty(PtySize {
        rows: 24,
        cols: 80,
        pixel_width: 0,
        pixel_height: 0,
    }) {
        Ok(p) => p,
        Err(e) => {
            let res = NexusResponse::Error {
                message: format!("Failed to open PTY: {}", e),
            };
            send_nexus_response(&ws_tx, &res).await;
            return;
        }
    };

    let cmd = build_pty_command();
    let mut child = match pair.slave.spawn_command(cmd) {
        Ok(c) => c,
        Err(e) => {
            let res = NexusResponse::Error {
                message: format!("Failed to spawn PTY: {}", e),
            };
            send_nexus_response(&ws_tx, &res).await;
            return;
        }
    };
    drop(pair.slave);

    let mut reader = match pair.master.try_clone_reader() {
        Ok(r) => r,
        Err(e) => {
            let res = NexusResponse::Error {
                message: format!("Failed to clone PTY reader: {}", e),
            };
            send_nexus_response(&ws_tx, &res).await;
            return;
        }
    };
    let writer = match pair.master.take_writer() {
        Ok(w) => w,
        Err(e) => {
            let res = NexusResponse::Error {
                message: format!("Failed to take PTY writer: {}", e),
            };
            send_nexus_response(&ws_tx, &res).await;
            return;
        }
    };

    *pty_writer.lock().await = Some(writer);
    *pty_pair.lock().await = Some(pair.master);

    std::thread::spawn(move || {
        let mut buf = [0u8; 4096];
        loop {
            match reader.read(&mut buf) {
                Ok(0) | Err(_) => break,
                Ok(n) => {
                    let data = String::from_utf8_lossy(buf.get(..n).unwrap_or(&[])).to_string();
                    let res = NexusResponse::TerminalOutput { data };
                    if let Ok(json) = serde_json::to_string(&res) {
                        let _ = ws_tx_pty.blocking_send(Message::Text(json.into()));
                    }
                }
            }
        }
    });

    std::thread::spawn(move || {
        let _ = child.wait();
    });

    tracing::info!("🖥️  [NEXUS]: PTY spawned successfully");
    send_nexus_response(&ws_tx, &NexusResponse::Done).await;
}

const SEARCH_EXTS: &[&str] = &[
    "rs", "ts", "js", "json", "toml", "css", "html", "py", "sh", "md", "yaml", "yml", "zig", "nix",
    "c", "cpp", "h",
];

fn search_with_grep(query: &str, search_path: &str) -> Option<Vec<SearchMatch>> {
    #[cfg(unix)]
    {
        if let Ok(output) = std::process::Command::new("grep")
            .args([
                "-rnI",
                "--include=*.rs",
                "--include=*.ts",
                "--include=*.js",
                "--include=*.json",
                "--include=*.toml",
                "--include=*.css",
                "--include=*.html",
                "--include=*.py",
                "--include=*.sh",
                "--include=*.md",
                "--include=*.yaml",
                "--include=*.yml",
                "--include=*.zig",
                "--include=*.nix",
                "--include=*.c",
                "--include=*.cpp",
                "--include=*.h",
                query,
                search_path,
            ])
            .output()
        {
            let mut matches = Vec::new();
            let stdout = String::from_utf8_lossy(&output.stdout);
            for line in stdout.lines().take(100) {
                let parts: Vec<&str> = line.splitn(3, ':').collect();
                if let [file, line_str, content] = parts.as_slice()
                    && let Ok(line_num) = line_str.parse::<u32>()
                {
                    matches.push(SearchMatch {
                        file: (*file).to_string(),
                        line: line_num,
                        content: content.trim().to_string(),
                    });
                }
            }
            return Some(matches);
        }
    }
    None
}

fn search_with_walkdir(query: &str, search_path: &str) -> Vec<SearchMatch> {
    let mut matches = Vec::new();
    let query_lower = query.to_lowercase();
    for entry in walkdir::WalkDir::new(search_path).into_iter().flatten() {
        if !entry.file_type().is_file() {
            continue;
        }
        let p = entry.path();
        let Some(ext) = p.extension().and_then(|s| s.to_str()) else {
            continue;
        };
        if !SEARCH_EXTS.contains(&ext) {
            continue;
        }
        let Ok(content) = std::fs::read_to_string(p) else {
            continue;
        };
        for (idx, line) in content.lines().enumerate() {
            if line.to_lowercase().contains(&query_lower) {
                matches.push(SearchMatch {
                    file: p.to_string_lossy().to_string(),
                    line: (idx + 1) as u32,
                    content: line.trim().to_string(),
                });
                if matches.len() >= 100 {
                    return matches;
                }
            }
        }
    }
    matches
}

pub(super) fn handle_search_files(
    ws_tx: tokio::sync::mpsc::Sender<Message>,
    query: String,
    path: String,
) {
    tokio::spawn(async move {
        let search_path = if path.is_empty() || path == "." {
            "."
        } else {
            &path
        };
        let matches = search_with_grep(&query, search_path)
            .unwrap_or_else(|| search_with_walkdir(&query, search_path));
        send_nexus_response(&ws_tx, &NexusResponse::SearchResults { matches }).await;
    });
}
