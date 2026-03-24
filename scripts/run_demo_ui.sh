#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${1:-8123}"

cd "$ROOT"
exec node "$ROOT/server/demo-server.js" "$PORT"
