#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${1:-8123}"
BASE_URL="http://127.0.0.1:${PORT}/ui/"
API_BASE="http://127.0.0.1:${PORT}"
OUTPUT_DIR="${ROOT}/screenshots"
SERVER_LOG="${ROOT}/screenshots/.demo_ui_server.log"

mkdir -p "${OUTPUT_DIR}"

cleanup() {
  if [[ -n "${SERVER_PID:-}" ]] && kill -0 "${SERVER_PID}" >/dev/null 2>&1; then
    kill "${SERVER_PID}" >/dev/null 2>&1 || true
    wait "${SERVER_PID}" 2>/dev/null || true
  fi
}

trap cleanup EXIT

if ! curl -fsS "${BASE_URL}" >/dev/null 2>&1; then
  "${ROOT}/scripts/run_demo_ui.sh" "${PORT}" >"${SERVER_LOG}" 2>&1 &
  SERVER_PID=$!

  for _ in $(seq 1 30); do
    if curl -fsS "${BASE_URL}" >/dev/null 2>&1; then
      break
    fi
    sleep 1
  done
fi

curl -fsS "${BASE_URL}" >/dev/null

curl -fsS -X POST "${API_BASE}/api/investigation/reset" >/dev/null || true
playwright screenshot --browser chromium --viewport-size "1600,1024" --wait-for-timeout 1200 "${BASE_URL}#home::baseline" "${OUTPUT_DIR}/01_home_baseline.png"
playwright screenshot --browser chromium --viewport-size "1600,1024" --wait-for-timeout 1200 "${BASE_URL}#home::shocked" "${OUTPUT_DIR}/02_home_shocked.png"
playwright screenshot --browser chromium --viewport-size "1600,1024" --wait-for-timeout 1200 "${BASE_URL}#home::mitigated" "${OUTPUT_DIR}/03_home_mitigated.png"
curl -fsS -X POST "${API_BASE}/api/investigation/run" >/dev/null
sleep 7
playwright screenshot --browser chromium --viewport-size "1600,1024" --wait-for-timeout 800 "${BASE_URL}#graph::shocked" "${OUTPUT_DIR}/04_graph_shocked.png"
playwright screenshot --browser chromium --viewport-size "1600,1024" --wait-for-timeout 1200 "${BASE_URL}#decomposition::shocked" "${OUTPUT_DIR}/05_decomposition_shocked.png"
playwright screenshot --browser chromium --viewport-size "1600,1024" --wait-for-timeout 1200 "${BASE_URL}#action::shocked" "${OUTPUT_DIR}/06_action_shocked.png"
playwright screenshot --browser chromium --viewport-size "1600,1024" --wait-for-timeout 1200 "${BASE_URL}#agent::shocked" "${OUTPUT_DIR}/07_agent_shocked.png"
playwright pdf --browser chromium --wait-for-timeout 1200 --paper-format A4 "${BASE_URL}#home::shocked" "${OUTPUT_DIR}/nordbank_control_room_home.pdf"

echo "Captured demo assets in ${OUTPUT_DIR}"
