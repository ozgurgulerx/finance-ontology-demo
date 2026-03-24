#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEMO_PORT="${DEMO_PORT:-8123}"
FRONTEND_PORT="${FRONTEND_PORT:-3000}"

cleanup() {
  if [[ -n "${SERVER_PID:-}" ]]; then
    kill "${SERVER_PID}" 2>/dev/null || true
  fi
}

trap cleanup EXIT INT TERM

cd "$ROOT"
node "$ROOT/server/demo-server.js" "$DEMO_PORT" &
SERVER_PID=$!

cd "$ROOT/frontend"
DEMO_SERVER_URL="http://127.0.0.1:${DEMO_PORT}" npm run dev -- --hostname 127.0.0.1 --port "${FRONTEND_PORT}"
