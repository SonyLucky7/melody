# Melody Discord Music Bot — Design Spec

**Date:** 2026-12-19
**Status:** Draft for approval
**Location:** `discord-bot/` (standalone TypeScript service in the `melody` monorepo)
**Primary Target Host:** Google Cloud Always Free `e2-micro` Linux VM (1 GB RAM, `us-central1` / `us-west1` / `us-east1`), plus local Windows/Linux dev and Docker compatibility.

---

## 1. Goal & Scope

Build a 24/7 Discord voice music bot for Melody that:
1. Uses the **exact same Neon PostgreSQL database and 5-bot Telegram audio storage** as Melody Web, Android Mobile, and Melody TV (all 953+ songs and curated playlists live-synced automatically).
2. Streams Melody songs directly from Telegram's CDN (`api.telegram.org/file/bot...`) into FFmpeg → Discord Voice (bypassing Vercel's 4.5 MB chunk limit and avoiding Vercel bandwidth usage).
3. Falls back smoothly to **YouTube / Spotify URL & search streaming** via `yt-dlp` when a requested song isn't in Melody's library (stream-only fallback — does not pollute the curated Melody database).
4. Provides modern Discord **Slash Commands** (with live autocomplete from Melody's catalog) and **Melody Royal Purple (`#A855F7`) interactive Now Playing cards** with control buttons.
5. Stays lightweight (<200 MB RAM idle/active streaming) so it runs reliably 24/7 on a **1 GB RAM GCP `e2-micro`** VM.

**Out of scope (YAGNI):** Web dashboard, DJ role permission management panel, prefix commands (`!play`), audio filters/EQ, auto-importing fallback YouTube tracks into Melody's PostgreSQL DB.

---

## 2. Architecture & Directory Layout

```text
discord-bot/
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── .env.example
├── Dockerfile                   # Optional containerized deployment (Node 20 + FFmpeg + yt-dlp)
├── docker-compose.yml
├── ecosystem.config.cjs         # PM2 production config tailored for 1 GB RAM GCP e2-micro
├── deploy/
│   └── gcp-e2-micro-setup.sh    # Idempotent Ubuntu/Debian bootstrap (swap, Node 20, FFmpeg, yt-dlp, PM2)
├── src/
│   ├── index.ts                 # Bootstrap: config, DB pool, Discord Client, HTTP /health server, graceful shutdown
│   ├── config.ts                # Typed env loader & startup validation
│   ├── types.ts                 # Shared Track, PlaylistSummary, LoopMode, QueueSnapshot interfaces
│   ├── db/
│   │   └── catalog.ts           # Neon PostgreSQL queries (songs search, autocomplete, playlists, tg_file_path cache updates)
│   ├── services/
│   │   ├── telegramStream.ts    # 5-bot pool getFile() resolver + bot affinity + direct HTTPS MP3 readable stream
│   │   ├── fallbackResolver.ts  # Spotify public embed metadata resolver + yt-dlp search & audio stream spawner
│   │   └── lyrics.ts            # Lyrics lookup via Melody /api/lyrics with LRCLIB fallback
│   ├── player/
│   │   ├── GuildPlayer.ts       # Per-guild VoiceConnection, AudioPlayer, queue, loop, shuffle, volume, auto-leave
│   │   └── PlayerManager.ts     # Map<guildId, GuildPlayer> lifecycle & voice state listeners
│   ├── ui/
│   │   └── embeds.ts            # Melody Royal Purple (#A855F7) embeds, progress bar, queue formatter, button rows
│   └── commands/
│       ├── definitions.ts       # 12 SlashCommandBuilder definitions
│       ├── register.ts          # Standalone CLI script to deploy global or guild slash commands
│       └── handlers.ts          # Slash command, autocomplete, and button interaction router
└── tests/
    ├── catalog.test.ts          # Search ranking, curated playlist mapping, SQL parameter safety
    ├── telegramStream.test.ts   # Bot affinity selection, cache expiry, 5-bot failover behavior
    ├── fallbackResolver.test.ts # Spotify/YouTube URL detection, embed JSON parsing, query cleanup
    └── guildPlayer.test.ts      # Queue add/skip/shuffle, loop modes (off/track/queue), auto-leave state
```

---

## 3. Data Flow & Audio Pipeline

### 3.1 Melody Catalog & Playlist Access (`src/db/catalog.ts`)
- Connects directly to the existing Neon PostgreSQL database (`DATABASE_URL`, `ssl: { rejectUnauthorized: false }`, small pool `max: 3` to stay friendly to Neon & `e2-micro` RAM).
- Queries the existing `songs`, `playlists`, and `playlist_songs` tables plus the same curated playlist definitions (`#17 Sai Abhyankkar Essentials`, `#15 A Hindi`, `#14 A Telugu`, `#13 Top The Weeknd Songs`, `#12 Brazil Phonk Essentials`, `#10/#11 Motivation Vol. 1 & 2`, `#9 TikTok Phonk`, `#3 Slowed + Reverb`, `#4 Sidhu Moose Wala`, `#5 Yo Yo Honey Singh`, `#6 The Weeknd`, `#7 Lana Del Rey`, `#8 Ariana Grande`) and any public DB playlists.
- Keeps a lightweight in-memory autocomplete index (refreshed every 5 minutes, ~953 rows ≈ <500 KB RAM) so Discord slash-command autocomplete responds in **<15 ms** (well under Discord's 3-second autocomplete deadline).

### 3.2 Direct Telegram Audio Streaming (`src/services/telegramStream.ts`)
- Uses `TELEGRAM_BOT_TOKENS` (comma-separated 5-bot pool, same as `server/.env` and Vercel).
- For a Melody song:
  1. Checks `r2_url` first (future-proof if tracks are later synced to Cloudflare R2).
  2. Checks cached `tg_file_path` + `tg_bot_index` + `tg_path_expires_at` (valid if >60 seconds remaining).
  3. On cache miss/expiry, calls Telegram `getFile?file_id=...` starting with the track's affinity bot (`tg_bot_index`) and failing over across all remaining bots in the pool. Writes refreshed `tg_file_path`, `tg_bot_index`, and `NOW() + INTERVAL '50 minutes'` back to PostgreSQL (shared with Melody Web/Android/TV!).
  4. Opens a streaming HTTPS GET to `https://api.telegram.org/file/bot<token>/<file_path>` and pipes the raw MP3 stream directly into FFmpeg (`-i pipe:0 -f s16le -ar 48000 -ac 2 pipe:1`) → `@discordjs/voice` `AudioResource` (with `inlineVolume: true`).
  5. Zero full-file buffering in Node RAM — constant ~15–25 MB per active voice stream.
  6. If Telegram returns HTTP 400/404 on a stale cached path before audio starts, invalidates the cached path once and retries via fresh `getFile`.

### 3.3 YouTube & Spotify Fallback (`src/services/fallbackResolver.ts`)
- Triggered when `/play <query>` receives:
  - A `youtube.com` / `youtu.be` URL (track or playlist, capped at 50 tracks per queue command to protect `e2-micro` resources),
  - A `open.spotify.com/track/...` or `open.spotify.com/playlist/...` or `open.spotify.com/album/...` URL (metadata parsed from `open.spotify.com/embed/...` `__NEXT_DATA__` JSON — zero Spotify API credentials required; matches each track against Melody DB first before falling back to YouTube!), or
  - A text search with zero matches in Melody's PostgreSQL catalog.
- Uses `yt-dlp` (`--no-playlist -f bestaudio/best -o -`) piped into FFmpeg → Discord Voice. Supports optional `YT_COOKIES_FILE` env var if YouTube datacenter challenges ever appear on cloud IPs.

### 3.4 Guild Player & Voice Lifecycle (`src/player/GuildPlayer.ts`)
- One `GuildPlayer` instance per Discord server (`guildId`), managed by `PlayerManager`.
- State: `queue: Track[]`, `current: Track | null`, `loopMode: 'off' | 'track' | 'queue'`, `volume: number` (default `100`, range `1–150`), `paused: boolean`, `textChannelId: string`.
- **Voice reliability:** Handles `VoiceConnectionStatus.Disconnected` with Discord's recommended 5-second reconnect race before destroying; kills any active `yt-dlp` / FFmpeg child processes immediately on skip, stop, error, or disconnect (zero zombie processes!).
- **Auto-leave:** Starts a 3-minute idle timer when the queue empties or when all human members leave the voice channel; cancels automatically if a new song is queued or someone rejoins.
- **Error recovery:** On stream error, logs the error, posts a concise red embed notice in the channel, cleans up child processes, and advances to the next track in the queue (stops cleanly after 3 consecutive errors to avoid infinite error loops).

---

## 4. Slash Commands & Interactive Purple UI

### 4.1 Commands (12 Slash Commands)
| Command | Arguments | Behavior |
|---|---|---|
| `/play` | `query` (string, autocomplete) | Plays/queues Melody song (autocomplete picks exact `id`), Spotify/YouTube URL, or YouTube search fallback. |
| `/playlist` | `name` (string, autocomplete), `shuffle` (boolean, optional) | Queues an entire Melody curated or public playlist (optionally shuffled). |
| `/queue` | `page` (int, optional) | Shows current song + paginated upcoming queue (10 per page) + total duration + loop status. |
| `/nowplaying` | — | Re-posts the interactive Melody purple Now Playing embed with live elapsed progress bar. |
| `/lyrics` | `query` (string, optional) | Displays lyrics for the current track (or custom query) via Melody's `/api/lyrics` (LRCLIB fallback), split cleanly under Discord's 4096-char embed limit. |
| `/pause` | — | Pauses playback. |
| `/resume` | — | Resumes playback. |
| `/skip` | — | Skips the current track immediately. |
| `/stop` | — | Clears queue, kills active stream, disconnects from voice. |
| `/shuffle` | — | Fisher-Yates shuffles upcoming queue tracks. |
| `/loop` | `mode` (`off` \| `track` \| `queue`) | Sets repeat mode. |
| `/volume` | `level` (`1`–`150`) | Adjusts live playback volume. |

### 4.2 Interactive Now Playing Embed (`src/ui/embeds.ts`)
- Color: Melody signature Royal Purple **`0xA855F7`**.
- Fields: Artwork thumbnail, Title, Artist, Album/Playlist, Duration, Source badge (`Melody • Telegram` or `YouTube Fallback`), Requested by user, Up Next preview.
- **5 Action Buttons** (`customId` prefixed `melody_ctrl:`):
  - `⏯ Pause / Resume`
  - `⏭ Skip`
  - `🔁 Loop` (cycles `Off → Track → Queue`)
  - `🔀 Shuffle`
  - `⏹ Stop`
- Permission guard: Button clicks verify the clicker is in the **same voice channel** as the bot; otherwise replies with an ephemeral warning.

### 4.3 Required Discord Intents (Zero Privileged Intents)
- `GatewayIntentBits.Guilds`
- `GatewayIntentBits.GuildVoiceStates`
- Bot permissions: `Connect`, `Speak`, `Send Messages`, `Embed Links` (`View Channel`).

---

## 5. Cloud Deployment on GCP Always Free `e2-micro`

- **Memory budget:** PM2 launches Node with `--max-old-space-size=384`, `max_memory_restart: '512M'`, and `gcp-e2-micro-setup.sh` provisions a **1 GB swapfile** on disk so `npm ci` / TypeScript builds and occasional spikes never OOM on the 1 GB VM.
- **Health endpoint:** Lightweight `http.createServer` listening on `process.env.PORT || 3001` serving `GET /health` with JSON `{ ok, botReady, guilds, activeVoiceSessions, catalogCount, uptimeSec }`.
- **Environment variables (`.env`, gitignored):**
  - `DISCORD_TOKEN` — Bot token from Discord Developer Portal
  - `DISCORD_CLIENT_ID` — Application ID for slash command registration
  - `DISCORD_GUILD_ID` *(optional)* — Instant per-server slash command registration during testing (omit for global registration across all servers)
  - `DATABASE_URL` — Same Neon PostgreSQL URL used by Melody
  - `TELEGRAM_BOT_TOKENS` — Same comma-separated 5-bot token list used by Melody
  - `MELODY_API_URL` *(default `https://melody-chi-nine.vercel.app`)* — Used for `/lyrics`
  - `PORT` *(default `3001`)*
  - `YT_COOKIES_FILE` *(optional)* — Path to Netscape cookies file for YouTube fallback if needed

---

## 6. Verification & Testing Plan

1. **Automated Unit Tests (`vitest`):**
   - `catalog.test.ts`: Autocomplete matching, search fallback ordering, curated playlist ID resolution.
   - `telegramStream.test.ts`: Cached path reuse, expired path refresh, affinity-first 5-bot failover on error.
   - `fallbackResolver.test.ts`: YouTube/Spotify URL classification, Spotify embed `__NEXT_DATA__` parsing.
   - `guildPlayer.test.ts`: Queue operations, Fisher-Yates shuffle, loop (`off` / `track` / `queue`), idle disconnect timer, consecutive error cap.
2. **TypeScript Build & Live DB/Telegram Smoke Test:**
   - `npm run build` (`tsc`) passes with 0 errors.
   - Non-destructive smoke check confirming live Neon PostgreSQL connection (953 songs, 14 curated playlists) and Telegram `getFile` resolution for a real track.
3. **Live Discord Voice Verification (once user supplies `DISCORD_TOKEN` + `DISCORD_CLIENT_ID`):**
   - Register slash commands (`npm run register`), start bot, join a Discord voice channel, test `/play`, `/playlist`, buttons, `/lyrics`, and `/stop`.
