use std::io::Write;

fn main() -> Result<(), regex::Error> {
    let text = r#"Let me now save these changes to the active file:

```json
{
  "tool": "write_file",
  "arguments": {
    "path": "calc.zig",
    "content": "const std = @import(\"std\");\n"
  }
}
```

Would you like me to compile and run this calculator program to verify it works correctly?
"#;

    let re = regex::Regex::new(r"```json\s*([\s\S]*?)\s*```")?;
    let mut out = std::io::stdout();
    for cap in re.captures_iter(text) {
        let _ = writeln!(out, "MATCHED!");
        let _ = writeln!(out, "{}", &cap[1]);
        if let Ok(_v) = serde_json::from_str::<serde_json::Value>(&cap[1]) {
            let _ = writeln!(out, "PARSED JSON!");
        } else {
            let _ = writeln!(out, "FAILED TO PARSE");
        }
    }
    Ok(())
}
