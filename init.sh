#!/usr/bin/env bash
# init.sh — build and start the dev environment, then check it answers. Safe to run twice.
set -euo pipefail
cd "$(dirname "$0")"
docker compose up -d --build --wait --renew-anon-volumes
curl -fsS http://localhost:3000/health > /dev/null
echo "ready: http://localhost:3000"
