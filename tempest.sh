#!/bin/bash
set -e  # Exit on any error

# 🌪️ Tempest AI Launch Orchestrator

COMMAND=${1:-}
shift || true

case $COMMAND in
  "build")
    echo "🌪️ Building Tempest Ecosystem..."

    echo "→ Building WASM package..."
    (cd tempest-wasm && wasm-pack build --target bundler --out-dir ../tempest-web/src/pkg)

    echo "→ Building Web frontend..."
    (cd tempest-web && npm run build)

    echo "→ Building Rust backend (main binary only)..."
    # Only build the main binary to avoid the heavy test_* binaries + LTO memory spike
    cargo build --release --bin tempest_ai -j 2 "$@"

    echo "✅ Build complete."
    ;;

  "web")
    echo "🚀 Launching Tempest Web Command Center..."

    if [ ! -d "tempest-web/dist" ] || [ ! -f "target/release/tempest_ai" ]; then
      echo "⚠️ Missing build artifacts. Running full build first..."
      "$0" build
    fi

    exec ./target/release/tempest_ai --web --port 8080 "$@"
    ;;

  "stop")
    echo "🛑 Stopping Tempest processes..."
    pkill -f tempest_ai || true
    echo "✅ Stopped."
    ;;

  "clean")
    echo "🧹 Cleaning build artifacts..."
    cargo clean
    rm -rf tempest-web/dist tempest-web/src/pkg
    echo "✅ Clean complete."
    ;;

    "dev")
    echo "🛠️  Starting Tempest AI development mode..."
    echo "   (Press Ctrl+C to stop everything)"
    echo ""

    # Make sure WASM is built at least once
    if [ ! -d "tempest-web/src/pkg" ]; then
      echo "→ Initial WASM build..."
      (cd tempest-wasm && wasm-pack build --target bundler --out-dir ../tempest-web/src/pkg)
    fi

    # Function to clean up background processes on exit
    cleanup() {
      echo ""
      echo "🛑 Shutting down dev processes..."
      kill $VITE_PID $BACKEND_PID 2>/dev/null || true
      wait $VITE_PID $BACKEND_PID 2>/dev/null || true
      echo "✅ Dev mode stopped."
      exit 0
    }
    trap cleanup INT TERM

    # Start Vite dev server
    echo "→ Starting Vite dev server..."
    (cd tempest-web && npm run dev) &
    VITE_PID=$!

    # Give Vite a moment to start
    sleep 2

    # Start Rust backend (rebuilds on changes if cargo-watch is installed)
    if command -v cargo-watch >/dev/null 2>&1; then
      echo "→ Starting backend with cargo watch..."
      cargo watch -x "run --bin tempest_ai -- --web --port 8080 $*" &
      BACKEND_PID=$!
    else
      echo "→ Starting backend (install cargo-watch for auto-rebuild)..."
      echo "   tip: cargo install cargo-watch"
      cargo run --bin tempest_ai -- --web --port 8080 "$@" &
      BACKEND_PID=$!
    fi

    # Wait for either process to exit
    wait $VITE_PID $BACKEND_PID
    ;;

  *)
    echo "Usage: ./tempest.sh <command>"
    echo ""
    echo "Commands:"
    echo "  build   Build WASM + Web + Rust backend"
    echo "  web     Launch the Web Command Center"
    echo "  stop    Stop running Tempest processes"
    echo "  clean   Remove build artifacts"
    echo ""
    echo "Example:"
    echo "  ./tempest.sh web --mlx"
    ;;
esac