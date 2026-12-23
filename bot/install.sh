#!/usr/bin/env bash
# Installs the bot as a service on this machine. Run it again after a git pull to update.
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v node >/dev/null || ! node -e '
  const [a, b] = process.versions.node.split(".").map(Number);
  process.exit(a > 22 || (a === 22 && b >= 18) ? 0 : 1)'; then
  echo "Node 22.18 or newer is needed. See bot/README.md for the install command."
  exit 1
fi

npm ci --omit=dev --no-fund --no-audit

if [ ! -f .env ]; then
  cp .env.example .env
  chmod 600 .env
  echo "Created bot/.env. Fill it in (nano .env), then run ./install.sh again."
  exit 0
fi
chmod 600 .env

sudo tee /etc/systemd/system/streamer-notis.service >/dev/null <<UNIT
[Unit]
Description=Streamer Notis Discord bot
Wants=network-online.target
After=network-online.target
StartLimitIntervalSec=0

[Service]
User=$(id -un)
WorkingDirectory=$(pwd)
ExecStart=$(command -v node) --env-file=.env src/index.ts
Restart=always
RestartSec=15
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full

[Install]
WantedBy=multi-user.target
UNIT

sudo systemctl daemon-reload
sudo systemctl enable streamer-notis
sudo systemctl restart streamer-notis
sleep 5
systemctl --no-pager --lines=10 status streamer-notis || true
