#!/usr/bin/env bash
# ==============================================================================
# Melody Discord Music Bot — Google Cloud Always Free (e2-micro) Bootstrap Script
# Tested on Ubuntu 22.04 / 24.04 & Debian 12 (1 GB RAM e2-micro)
# ==============================================================================
set -euo pipefail

echo "=== 1/6: Ensuring 1 GB swapfile safeguard (protects 1 GB RAM e2-micro during builds) ==="
if ! swapon --show | grep -q '/swapfile'; then
  sudo fallocate -l 1G /swapfile || sudo dd if=/dev/zero of=/swapfile bs=1M count=1024
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
  echo "Swapfile created and enabled."
else
  echo "Swapfile already active."
fi

echo "=== 2/6: Installing FFmpeg, Python3, Git, and curl ==="
sudo apt-get update -y
sudo apt-get install -y ffmpeg python3 git curl ca-certificates

echo "=== 3/6: Installing latest yt-dlp binary ==="
sudo curl -fsSL https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp
sudo chmod a+rx /usr/local/bin/yt-dlp
yt-dlp --version

echo "=== 4/6: Installing Node.js 20 LTS ==="
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi
node -v
npm -v

echo "=== 5/6: Installing PM2 process manager ==="
sudo npm install -g pm2

echo "=== 6/6: Cloning/Updating Melody repo and building discord-bot ==="
APP_DIR="${HOME}/melody"
if [ ! -d "${APP_DIR}" ]; then
  git clone https://github.com/SonyLucky7/melody.git "${APP_DIR}"
else
  cd "${APP_DIR}" && git pull --ff-only
fi

cd "${APP_DIR}/discord-bot"
npm ci
npm run build

if [ ! -f .env ]; then
  cp .env.example .env
  echo ""
  echo "======================================================================"
  echo " Setup complete! Next 3 commands to go live 24/7:"
  echo "   1) nano ~/melody/discord-bot/.env   (paste DISCORD_TOKEN, DISCORD_CLIENT_ID, DATABASE_URL, TELEGRAM_BOT_TOKENS)"
  echo "   2) cd ~/melody/discord-bot && npm run register"
  echo "   3) pm2 start ecosystem.config.cjs && pm2 save && pm2 startup"
  echo "======================================================================"
else
  npm run register
  pm2 reload ecosystem.config.cjs || pm2 start ecosystem.config.cjs
  pm2 save
  echo "Melody Discord Bot updated and running 24/7 via PM2!"
fi
