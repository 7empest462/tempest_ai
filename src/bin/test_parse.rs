use std::io::Write;
use tempest_ai::inference::parse_indexed_tool_name;

fn main() {
    for candidate in ["__idx_0__read_file", "read_file"] {
        let (actual_name, override_idx) = parse_indexed_tool_name(candidate);
        let _ = writeln!(
            std::io::stdout(),
            "input: {}, actual_name: {}, override_idx: {:?}",
            candidate,
            actual_name,
            override_idx
        );
    }
}
