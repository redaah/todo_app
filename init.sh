#!/usr/bin/env bash
# init.sh — build and start the dev environment, then check it answers. Safe to run twice.
# Host port: APP_PORT (default 5173). If 5173 is taken: APP_PORT=5174 ./init.sh
set -euo pipefail
cd "$(dirname "$0")"
APP_PORT="${APP_PORT:-5173}"
export APP_PORT
docker compose up -d --build --wait --renew-anon-volumes
curl -fsS "http://localhost:${APP_PORT}/health.json" > /dev/null
echo "ready: http://localhost:${APP_PORT}"
