use std::io::Write;

fn main() {
    let json_str = r#"{"tool": "run_command", "arguments": {"command": "grep -rn \"Initiate Meltdown\" src/"}}"#;
    let mut out = std::io::stdout();
    match serde_json::from_str::<serde_json::Value>(json_str) {
        Ok(v) => {
            let _ = writeln!(out, "Success: {:?}", v);
        }
        Err(e) => {
            let _ = writeln!(out, "Error: {}", e);
        }
    }
}
