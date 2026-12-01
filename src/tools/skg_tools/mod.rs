// ==========================================
// 🌪️ SKELEGENT NATIVE TOOL IMPLEMENTATIONS
// ==========================================
// These are the modern #[skg_tool] versions of the Tempest toolset.
// They register under the SAME names as their legacy counterparts
// so the LLM's tool routing behavior is preserved.
//
// Controlled by `tool_engine = "skg"` in config.toml.
// Default: "legacy" (the original AgentTool implementations).

/// Maps Rust parameter types to JSON Schema definitions matching `#[skg_tool]`.
pub(crate) trait SkgFieldSchema {
    const REQUIRED: bool = true;
    fn schema() -> serde_json::Value;
}

macro_rules! impl_skg_primitive_schema {
    ($json_ty:literal => $($ty:ty),+ $(,)?) => {
        $(
            impl SkgFieldSchema for $ty {
                fn schema() -> serde_json::Value {
                    serde_json::json!({ "type": $json_ty })
                }
            }
        )+
    };
}

impl_skg_primitive_schema!("string" => String);
impl_skg_primitive_schema!("boolean" => bool);
impl_skg_primitive_schema!("integer" => i8, i16, i32, i64, i128, isize, u8, u16, u32, u64, u128, usize);
impl_skg_primitive_schema!("number" => f32, f64);

impl<T: SkgFieldSchema> SkgFieldSchema for Option<T> {
    const REQUIRED: bool = false;
    fn schema() -> serde_json::Value {
        T::schema()
    }
}

impl<T> SkgFieldSchema for Vec<T> {
    fn schema() -> serde_json::Value {
        serde_json::json!({})
    }
}

impl SkgFieldSchema for network::NetworkAction {
    fn schema() -> serde_json::Value {
        serde_json::json!({})
    }
}

/// JSON Schema property descriptor for a synchronous `ToolDyn` wrapper.
pub(crate) struct SyncToolField {
    pub name: &'static str,
    pub schema: fn() -> serde_json::Value,
    pub required: bool,
}

/// Builds an object JSON Schema matching `#[skg_tool]` output for synchronous tools.
pub(crate) fn sync_tool_input_schema(fields: &[SyncToolField]) -> serde_json::Value {
    let mut properties = serde_json::Map::new();
    let mut required = Vec::new();
    for field in fields {
        properties.insert(field.name.to_string(), (field.schema)());
        if field.required {
            required.push(serde_json::Value::String(field.name.to_string()));
        }
    }
    serde_json::json!({
        "type": "object",
        "properties": properties,
        "required": required,
    })
}

/// Boxed future type returned by [`skg_tool::ToolDyn::call`].
pub(crate) type ToolCallFuture<'a> = std::pin::Pin<
    Box<
        dyn std::future::Future<Output = Result<serde_json::Value, skg_tool::ToolError>>
            + Send
            + 'a,
    >,
>;

/// Wraps a zero-argument synchronous tool result into a ready boxed future.
pub(crate) fn call_sync_tool_no_args<'a>(
    res: Result<serde_json::Value, skg_tool::ToolError>,
) -> ToolCallFuture<'a> {
    Box::pin(std::future::ready(res))
}

/// Deserializes JSON input and wraps a synchronous tool result into a ready boxed future.
pub(crate) fn call_sync_tool<'a, A, F>(input: serde_json::Value, handler: F) -> ToolCallFuture<'a>
where
    A: serde::de::DeserializeOwned,
    F: FnOnce(A) -> Result<serde_json::Value, skg_tool::ToolError>,
{
    let res = serde_json::from_value::<A>(input)
        .map_err(|e| skg_tool::ToolError::InvalidInput(e.to_string()))
        .and_then(handler);
    Box::pin(std::future::ready(res))
}

/// Generates a [`skg_tool::ToolDyn`] struct wrapping a synchronous tool handler without `async fn`.
macro_rules! skg_sync_tool {
    (
        struct: $tool:ident,
        name: $name:expr,
        description: $desc:expr,
        fn: $func:ident()
    ) => {
        #[derive(Default)]
        pub struct $tool;

        impl $tool {
            pub fn new() -> Self {
                Self
            }
        }

        impl ::skg_tool::ToolDyn for $tool {
            fn name(&self) -> &str {
                $name
            }

            fn description(&self) -> &str {
                $desc
            }

            fn input_schema(&self) -> ::serde_json::Value {
                $crate::tools::skg_tools::sync_tool_input_schema(&[])
            }

            fn call(
                &self,
                _input: ::serde_json::Value,
                _ctx: &::skg_tool::ToolCallContext,
            ) -> $crate::tools::skg_tools::ToolCallFuture<'_> {
                $crate::tools::skg_tools::call_sync_tool_no_args($func())
            }
        }
    };
    (
        struct: $tool:ident,
        name: $name:expr,
        description: $desc:expr,
        fn: $func:ident(@ctx)
    ) => {
        #[derive(Default)]
        pub struct $tool;

        impl $tool {
            pub fn new() -> Self {
                Self
            }
        }

        impl ::skg_tool::ToolDyn for $tool {
            fn name(&self) -> &str {
                $name
            }

            fn description(&self) -> &str {
                $desc
            }

            fn input_schema(&self) -> ::serde_json::Value {
                $crate::tools::skg_tools::sync_tool_input_schema(&[])
            }

            fn call(
                &self,
                _input: ::serde_json::Value,
                ctx: &::skg_tool::ToolCallContext,
            ) -> $crate::tools::skg_tools::ToolCallFuture<'_> {
                $crate::tools::skg_tools::call_sync_tool_no_args($func(ctx))
            }
        }
    };
    (
        struct: $tool:ident,
        name: $name:expr,
        description: $desc:expr,
        fn: $func:ident($($param:ident: $pty:ty),+ $(,)?)
    ) => {
        #[derive(Default)]
        pub struct $tool;

        impl $tool {
            pub fn new() -> Self {
                Self
            }
        }

        impl ::skg_tool::ToolDyn for $tool {
            fn name(&self) -> &str {
                $name
            }

            fn description(&self) -> &str {
                $desc
            }

            fn input_schema(&self) -> ::serde_json::Value {
                $crate::tools::skg_tools::sync_tool_input_schema(&[
                    $(
                        $crate::tools::skg_tools::SyncToolField {
                            name: stringify!($param),
                            schema: <$pty as $crate::tools::skg_tools::SkgFieldSchema>::schema,
                            required: <$pty as $crate::tools::skg_tools::SkgFieldSchema>::REQUIRED,
                        },
                    )+
                ])
            }

            fn call(
                &self,
                input: ::serde_json::Value,
                _ctx: &::skg_tool::ToolCallContext,
            ) -> $crate::tools::skg_tools::ToolCallFuture<'_> {
                #[derive(::serde::Deserialize)]
                struct Args {
                    $($param: $pty,)+
                }
                $crate::tools::skg_tools::call_sync_tool::<Args, _>(input, |args| {
                    $func($(args.$param),+)
                })
            }
        }
    };
    (
        struct: $tool:ident,
        name: $name:expr,
        description: $desc:expr,
        fn: $func:ident($($param:ident: $pty:ty),+, @ctx $(,)?)
    ) => {
        #[derive(Default)]
        pub struct $tool;

        impl $tool {
            pub fn new() -> Self {
                Self
            }
        }

        impl ::skg_tool::ToolDyn for $tool {
            fn name(&self) -> &str {
                $name
            }

            fn description(&self) -> &str {
                $desc
            }

            fn input_schema(&self) -> ::serde_json::Value {
                $crate::tools::skg_tools::sync_tool_input_schema(&[
                    $(
                        $crate::tools::skg_tools::SyncToolField {
                            name: stringify!($param),
                            schema: <$pty as $crate::tools::skg_tools::SkgFieldSchema>::schema,
                            required: <$pty as $crate::tools::skg_tools::SkgFieldSchema>::REQUIRED,
                        },
                    )+
                ])
            }

            fn call(
                &self,
                input: ::serde_json::Value,
                ctx: &::skg_tool::ToolCallContext,
            ) -> $crate::tools::skg_tools::ToolCallFuture<'_> {
                #[derive(::serde::Deserialize)]
                struct Args {
                    $($param: $pty,)+
                }
                $crate::tools::skg_tools::call_sync_tool::<Args, _>(input, |args| {
                    $func($(args.$param),+, ctx)
                })
            }
        }
    };
}

pub mod agent_ops;
pub mod ast;
pub mod atlas;
pub mod csv;
pub mod database;
pub mod demo;
pub mod developer;
pub mod echo;
pub mod editing;
pub mod execution;
pub mod file;
pub mod git;
pub mod knowledge;
pub mod memory;
pub mod network;
pub mod network_manager;
pub mod privilege;
pub mod process;
pub mod rust;
pub mod search;
pub mod service_manager;
pub mod system;
pub mod telemetry;
pub mod terminal;
pub mod threat_scanner;
pub mod utilities;
pub mod visualization;
pub mod wasm_sandbox;
pub mod web;
