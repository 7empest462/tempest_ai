use std::io::Write;
use tempest_ai::inference::parse_indexed_tool_name;

fn main() {
    let (actual_name, override_idx) = parse_indexed_tool_name("__idx_0__read_file");
    let _ = writeln!(
        std::io::stdout(),
        "actual_name: '{}', override_idx: {:?}",
        actual_name,
        override_idx
    );
}
