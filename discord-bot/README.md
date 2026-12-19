# Melody Discord Music Bot

24/7 Discord voice music bot powered directly by **Melody's Neon PostgreSQL catalog (953+ songs & curated playlists) + 5-bot Telegram audio storage**, with automatic **YouTube / Spotify fallback**, live **Slash Command autocomplete**, **Melody Royal Purple (`#A855F7`) interactive Now Playing buttons**, and **live `/lyrics`**.

---

## Features
- **Direct Telegram CDN Streaming**: Streams full MP3 audio straight from Melody's 5-bot Telegram pool into FFmpeg → Discord Voice (no Vercel 4.5 MB chunk limit, zero extra hosting cost).
- **Live Melody Library Sync**: Automatically reflects all curated playlists (*Sai Abhyankkar Essentials*, *A Telugu*, *A Hindi*, *Top The Weeknd Songs*, *Brazil Phonk Essentials*, *Motivation Vol. 1 & 2*, etc.) and every new song uploaded to Melody.
- **YouTube & Spotify Fallback**: Paste any YouTube or Spotify track/playlist/album link (or search any track not in Melody). Spotify links match Melody's library first before falling back to `yt-dlp`.
- **12 Slash Commands**: `/play`, `/playlist`, `/queue`, `/nowplaying`, `/lyrics`, `/pause`, `/resume`, `/skip`, `/stop`, `/shuffle`, `/loop`, `/volume`.
- **Zero Privileged Intents**: Uses only `Guilds` and `GuildVoiceStates`.
- **GCP Always Free `e2-micro` Tuned**: Runs at ~150–200 MB RAM with automatic 3-minute idle disconnect and PM2 memory guard.

---

## Step 1: Create Your Discord Bot (2 minutes)

1. Go to https://discord.com/developers/applications → **New Application** → name it **Melody**.
2. Open **OAuth2** → copy the **Client ID** (`DISCORD_CLIENT_ID`).
3. Open **Bot** → click **Reset Token** → copy the **Bot Token** (`DISCORD_TOKEN`).
   *(No privileged intents needed!)*
4. Open **OAuth2 → URL Generator**:
   - **Scopes**: check `bot` and `applications.commands`
   - **Bot Permissions**: check `Connect`, `Speak`, `View Channels`, `Send Messages`, `Embed Links`
5. Open the generated URL to invite **Melody** to your Discord server.

---

## Step 2: Deploy Free Forever on Google Cloud Always Free (`e2-micro`)

1. Open [Google Cloud Console → Compute Engine → VM Instances](https://console.cloud.google.com/compute/instances) → **Create Instance**:
   - **Region**: `us-central1`, `us-west1`, or `us-east1` *(required for Always Free)*
   - **Machine type**: `e2-micro` *(2 vCPU shared, 1 GB RAM)*
   - **Boot disk**: **Standard persistent disk** (NOT Balanced!), **30 GB** max, Ubuntu 24.04 LTS or Debian 12 *(required for Always Free)*
2. Click **SSH** on your new VM and run the 1-command bootstrap:
   ```bash
   curl -fsSL https://raw.githubusercontent.com/SonyLucky7/melody/main/discord-bot/deploy/gcp-e2-micro-setup.sh | bash
   ```
3. Paste your credentials into `.env`:
   ```bash
   nano ~/melody/discord-bot/.env
   ```
   Fill in `DISCORD_TOKEN`, `DISCORD_CLIENT_ID`, and the same `DATABASE_URL` + `TELEGRAM_BOT_TOKENS` used by Melody.
4. Register the 12 slash commands and start 24/7 with PM2:
   ```bash
   cd ~/melody/discord-bot
   npm run register
   pm2 start ecosystem.config.cjs
   pm2 save
   pm2 startup
   ```
5. Verify health locally on the VM:
   ```bash
   curl http://127.0.0.1:3001/health
   ```

---

## Local Development (Windows / macOS / Linux)

```bash
cd discord-bot
cp .env.example .env    # add DISCORD_TOKEN, DISCORD_CLIENT_ID, DATABASE_URL, TELEGRAM_BOT_TOKENS
npm install
npm run register        # registers the 12 slash commands
npm run dev             # hot-reload dev mode
```

## Docker Deployment (Optional)

```bash
cd discord-bot
cp .env.example .env
docker compose up -d --build
```
