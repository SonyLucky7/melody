# Melody Discord Music Bot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 24/7 Discord voice music bot in `discord-bot/` that streams Melody's live Neon PostgreSQL + 5-bot Telegram catalog directly into Discord voice channels, with YouTube/Spotify fallback, Melody Royal Purple (`#A855F7`) interactive controls, live autocomplete, and 1-command GCP Always Free `e2-micro` deployment.

**Architecture:** Standalone TypeScript service (`discord.js` v14 + `@discordjs/voice` + `pg` + FFmpeg + `yt-dlp`) organized into isolated modules: `config`, `db/catalog`, `services/telegramStream`, `services/fallbackResolver`, `services/lyrics`, `player/GuildPlayer`, `ui/embeds`, `commands/*`, and `index.ts` (with an HTTP `/health` endpoint). Streams MP3 audio directly from Telegram's CDN or `yt-dlp` stdout into FFmpeg → Opus without buffering whole files in memory.

**Tech Stack:** Node.js 20+, TypeScript 5, `discord.js` v14, `@discordjs/voice`, `opusscript`, `libsodium-wrappers`, `pg`, `dotenv`, `vitest`, FFmpeg, `yt-dlp`, PM2 / Docker.

**Spec:** `docs/superpowers/specs/2026-12-19-melody-discord-bot-design.md`

## Global Constraints

- Node.js 20+, TypeScript strict mode, ESM (`"type": "module"`).
- Memory budget for GCP Always Free `e2-micro` (1 GB RAM): `--max-old-space-size=384`, `pg.Pool({ max: 3 })`, zero full-file MP3 buffering in RAM, immediate child-process cleanup (`ffmpeg`/`yt-dlp`) on skip/stop/error/disconnect.
- Brand color: Melody Royal Purple `0xA855F7` (no neon lime/yellow).
- Zero privileged Discord intents (`GatewayIntentBits.Guilds` and `GatewayIntentBits.GuildVoiceStates` only).
- Fallback YouTube/Spotify playback is stream-only (never inserts tracks into Melody's PostgreSQL `songs` table).
- Never commit `.env` or real tokens; `.env.example` documents all variables.

---

### Task 1: Workspace Scaffold, Types, and Config Validation

**Files:**
- Create: `discord-bot/package.json`
- Create: `discord-bot/tsconfig.json`
- Create: `discord-bot/vitest.config.ts`
- Create: `discord-bot/.env.example`
- Create: `discord-bot/src/types.ts`
- Create: `discord-bot/src/config.ts`
- Test: `discord-bot/tests/config.test.ts`

**Interfaces:**
- Produces:
  - `src/types.ts`: `Track`, `MelodySongRow`, `PlaylistSummary`, `LoopMode`, `QueueSnapshot`
  - `src/config.ts`: `BotConfig`, `loadConfig(env?: Record<string, string | undefined>): BotConfig`

- [ ] **Step 1: Create `discord-bot/package.json`, `tsconfig.json`, `vitest.config.ts`, `.env.example`, and `src/types.ts`**

`discord-bot/package.json`:
```json
{
  "name": "melody-discord-bot",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "tsx watch src/index.ts",
    "register": "tsx src/commands/register.ts",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@discordjs/voice": "^0.18.0",
    "discord.js": "^14.16.3",
    "dotenv": "^16.4.7",
    "libsodium-wrappers": "^0.7.15",
    "opusscript": "^0.1.1",
    "pg": "^8.13.1"
  },
  "devDependencies": {
    "@types/node": "^22.10.0",
    "@types/pg": "^8.11.10",
    "tsx": "^4.19.2",
    "typescript": "^5.7.2",
    "vitest": "^2.1.8"
  }
}
```

`discord-bot/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "sourceMap": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

`discord-bot/vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
```

`discord-bot/src/types.ts`:
```ts
export type TrackSource = 'melody' | 'youtube';
export type LoopMode = 'off' | 'track' | 'queue';

export interface MelodySongRow {
  id: number;
  title: string;
  artist: string;
  album: string | null;
  language: string | null;
  duration_seconds: number;
  file_size_bytes: number | null;
  cover_url: string | null;
  telegram_file_id: string | null;
  r2_url: string | null;
  tg_file_path: string | null;
  tg_bot_index: number | null;
  tg_path_expires_at: string | Date | null;
}

export interface Track {
  key: string;
  source: TrackSource;
  songId?: number;
  title: string;
  artist: string;
  album?: string | null;
  durationSec: number;
  coverUrl?: string | null;
  streamHint?: string; // YouTube video URL for fallback tracks
  requestedBy: string;
  requestedById: string;
}

export interface PlaylistSummary {
  id: number;
  name: string;
  description: string;
  totalSongs: number;
  coverUrl: string | null;
  isCurated: boolean;
}

export interface QueueSnapshot {
  current: Track | null;
  upcoming: Track[];
  loopMode: LoopMode;
  volume: number;
  paused: boolean;
  elapsedSec: number;
}
```

- [ ] **Step 2: Install npm dependencies in `discord-bot/`**

Run: `Set-Location discord-bot; npm install`
Expected: `node_modules/` installed cleanly with 0 errors.

- [ ] **Step 3: Write failing config tests in `discord-bot/tests/config.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config.js';

describe('loadConfig', () => {
  it('parses valid environment variables and sanitizes DATABASE_URL query params', () => {
    const cfg = loadConfig({
      DISCORD_TOKEN: 'tok_abc',
      DISCORD_CLIENT_ID: '123456',
      DISCORD_GUILD_ID: '999',
      DATABASE_URL: 'postgresql://user:pass@host/db?sslmode=require',
      TELEGRAM_BOT_TOKENS: 'bot1:aaa, bot2:bbb , ',
      MELODY_API_URL: 'https://melody-chi-nine.vercel.app/',
      PORT: '4000',
    });

    expect(cfg.discordToken).toBe('tok_abc');
    expect(cfg.discordClientId).toBe('123456');
    expect(cfg.discordGuildId).toBe('999');
    expect(cfg.databaseUrl).toBe('postgresql://user:pass@host/db');
    expect(cfg.telegramBotTokens).toEqual(['bot1:aaa', 'bot2:bbb']);
    expect(cfg.melodyApiUrl).toBe('https://melody-chi-nine.vercel.app');
    expect(cfg.port).toBe(4000);
  });

  it('throws clear error when required secrets are missing', () => {
    expect(() => loadConfig({})).toThrow(/DISCORD_TOKEN/);
    expect(() =>
      loadConfig({
        DISCORD_TOKEN: 'x',
        DISCORD_CLIENT_ID: 'y',
        DATABASE_URL: 'postgresql://a/b',
      })
    ).toThrow(/TELEGRAM_BOT_TOKENS/);
  });
});
```

- [ ] **Step 4: Run test to verify RED**

Run: `Set-Location discord-bot; npx vitest run tests/config.test.ts`
Expected: FAIL (`Cannot find module '../src/config.js'`).

- [ ] **Step 5: Implement `discord-bot/src/config.ts`**

```ts
export interface BotConfig {
  discordToken: string;
  discordClientId: string;
  discordGuildId: string | null;
  databaseUrl: string;
  telegramBotTokens: string[];
  melodyApiUrl: string;
  port: number;
  ytCookiesFile: string | null;
  idleDisconnectMs: number;
}

export function loadConfig(env: Record<string, string | undefined> = process.env): BotConfig {
  const discordToken = (env.DISCORD_TOKEN || '').trim();
  if (!discordToken) throw new Error('Missing required env var: DISCORD_TOKEN');

  const discordClientId = (env.DISCORD_CLIENT_ID || '').trim();
  if (!discordClientId) throw new Error('Missing required env var: DISCORD_CLIENT_ID');

  const rawDb = (env.DATABASE_URL || '').trim();
  if (!rawDb) throw new Error('Missing required env var: DATABASE_URL');
  const databaseUrl = rawDb.split('?')[0];

  const rawBots = (env.TELEGRAM_BOT_TOKENS || env.TELEGRAM_BOT_TOKEN || '').trim();
  const telegramBotTokens = rawBots
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  if (telegramBotTokens.length === 0) {
    throw new Error('Missing required env var: TELEGRAM_BOT_TOKENS');
  }

  const melodyApiUrl = (env.MELODY_API_URL || 'https://melody-chi-nine.vercel.app')
    .trim()
    .replace(/\/+$/, '');
  const port = parseInt(env.PORT || '3001', 10) || 3001;
  const idleDisconnectMs = Math.max(30_000, (parseInt(env.IDLE_DISCONNECT_SECONDS || '180', 10) || 180) * 1000);

  return {
    discordToken,
    discordClientId,
    discordGuildId: (env.DISCORD_GUILD_ID || '').trim() || null,
    databaseUrl,
    telegramBotTokens,
    melodyApiUrl,
    port,
    ytCookiesFile: (env.YT_COOKIES_FILE || '').trim() || null,
    idleDisconnectMs,
  };
}
```

- [ ] **Step 6: Run test to verify GREEN and commit**

Run: `Set-Location discord-bot; npx vitest run tests/config.test.ts`
Expected: PASS (2 tests).
Commit: `git add discord-bot; git commit -m "feat(discord-bot): scaffold workspace, types, and validated config"`

---

### Task 2: Melody PostgreSQL Catalog, Curated Playlists & Autocomplete Index

**Files:**
- Create: `discord-bot/src/db/catalog.ts`
- Test: `discord-bot/tests/catalog.test.ts`

**Interfaces:**
- Consumes: `MelodySongRow`, `PlaylistSummary`, `Track` from `../types.js`
- Produces:
  - `CURATED_PLAYLISTS`: same 14 curated Melody playlists (`#17 Sai Abhyankkar Essentials` .. `#3 Slowed + Reverb`)
  - `QueryExecutor`: `{ query: (sql: string, params?: unknown[]) => Promise<{ rows: any[] }> }`
  - `MelodyCatalog`:
    - `refreshIndex(): Promise<number>`
    - `autocompleteSongs(query: string, limit?: number): Array<{ id: number; label: string }>`
    - `autocompletePlaylists(query: string, limit?: number): Array<{ id: number; label: string }>`
    - `getSongById(id: number): Promise<MelodySongRow | null>`
    - `searchSongs(query: string, limit?: number): Promise<MelodySongRow[]>`
    - `listPlaylists(): Promise<PlaylistSummary[]>`
    - `getPlaylistSongs(playlistId: number): Promise<{ playlist: PlaylistSummary; songs: MelodySongRow[] } | null>`
    - `updateTelegramPathCache(songId: number, filePath: string, botIndex: number): Promise<void>`
    - `toTrack(row: MelodySongRow, requestedBy: string, requestedById: string): Track`

- [ ] **Step 1: Write failing tests in `discord-bot/tests/catalog.test.ts`**

Test:
1. `autocompleteSongs` ranks exact/prefix matches ahead of substring matches and trims labels to Discord's 100-char limit.
2. `autocompletePlaylists` matches curated playlists (`Sai Abhyankkar Essentials`, `A Telugu`, `A Hindi`) and public DB playlists without duplicate IDs.
3. `getPlaylistSongs` executes the curated playlist SQL query when given a curated ID (`17`, `14`) and returns `PlaylistSummary` + rows.
4. `toTrack` resolves relative `/covers/...` URLs against `melodyApiUrl`.

- [ ] **Step 2: Run test to verify RED**

Run: `Set-Location discord-bot; npx vitest run tests/catalog.test.ts`
Expected: FAIL (`Cannot find module '../src/db/catalog.js'`).

- [ ] **Step 3: Implement `discord-bot/src/db/catalog.ts`**

Implement `CURATED_PLAYLISTS`, `createDbPool(databaseUrl)`, and `MelodyCatalog` with parameterized SQL queries, 5-minute TTL autocomplete cache, and `updateTelegramPathCache`.

- [ ] **Step 4: Run test to verify GREEN and commit**

Run: `Set-Location discord-bot; npx vitest run tests/catalog.test.ts`
Expected: PASS (all tests green).
Commit: `git add discord-bot/src/db/catalog.ts discord-bot/tests/catalog.test.ts; git commit -m "feat(discord-bot): add Neon PostgreSQL catalog and autocomplete index"`

---

### Task 3: Direct 5-Bot Telegram CDN Audio Resolver & Streamer

**Files:**
- Create: `discord-bot/src/services/telegramStream.ts`
- Test: `discord-bot/tests/telegramStream.test.ts`

**Interfaces:**
- Consumes: `MelodySongRow` from `../types.js`, `MelodyCatalog.updateTelegramPathCache`
- Produces:
  - `TelegramStreamService`:
    - `resolveAudioUrl(song: MelodySongRow, forceRefresh?: boolean): Promise<{ url: string; botIndex: number | null; fromCache: boolean }>`
    - `openAudioStream(song: MelodySongRow): Promise<{ stream: Readable; cleanup: () => void }>`

- [ ] **Step 1: Write failing tests in `discord-bot/tests/telegramStream.test.ts`**

Test:
1. Returns `r2_url` directly when present without calling Telegram `getFile`.
2. Reuses cached `tg_file_path` when `tg_path_expires_at` is >60s in the future.
3. Starts `getFile` with `song.tg_bot_index` affinity bot and fails over to remaining bots when the affinity bot returns an error, persisting the working bot/path via `onCacheUpdate`.
4. Throws clear error when all bots fail.

- [ ] **Step 2: Run test to verify RED**

Run: `Set-Location discord-bot; npx vitest run tests/telegramStream.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `discord-bot/src/services/telegramStream.ts`**

Use injectable `fetchGetFile` + `https.Agent({ keepAlive: true, maxSockets: 16 })`, full retry once on HTTP 400/404 stale path when opening the HTTPS audio stream, and immediate `req.destroy()` in `cleanup()`.

- [ ] **Step 4: Run test to verify GREEN and commit**

Run: `Set-Location discord-bot; npx vitest run tests/telegramStream.test.ts`
Expected: PASS.
Commit: `git add discord-bot/src/services/telegramStream.ts discord-bot/tests/telegramStream.test.ts; git commit -m "feat(discord-bot): add direct 5-bot Telegram CDN audio stream service"`

---

### Task 4: YouTube / Spotify Fallback Resolver & Lyrics Service

**Files:**
- Create: `discord-bot/src/services/fallbackResolver.ts`
- Create: `discord-bot/src/services/lyrics.ts`
- Test: `discord-bot/tests/fallbackResolver.test.ts`

**Interfaces:**
- Consumes: `Track` from `../types.js`
- Produces:
  - `classifyInput(query: string): { kind: 'spotify_track' | 'spotify_playlist' | 'spotify_album' | 'youtube_url' | 'search'; id?: string; url?: string }`
  - `parseSpotifyEmbedHtml(html: string): Array<{ title: string; artist: string; durationSec: number; coverUrl: string | null }>`
  - `FallbackResolver`:
    - `resolveQuery(query: string, requestedBy: string, requestedById: string, maxPlaylistTracks?: number): Promise<Track[]>`
    - `spawnYtDlpStream(videoUrl: string): { stream: Readable; cleanup: () => void }`
  - `LyricsService`:
    - `fetchLyrics(title: string, artist: string): Promise<{ lyrics: string; synced: boolean } | null>`

- [ ] **Step 1: Write failing tests in `discord-bot/tests/fallbackResolver.test.ts`**

Test:
1. `classifyInput` accurately distinguishes Spotify track/playlist/album URLs, YouTube `watch?v=` / `youtu.be/` / playlist URLs, and plain text queries.
2. `parseSpotifyEmbedHtml` extracts single tracks and playlist `trackList` entries from `__NEXT_DATA__` JSON (handling non-breaking spaces `\u00a0` in artist subtitles).
3. `LyricsService.fetchLyrics` cleans `(From "...")` / `[Official Video]` tags and returns plain or LRC-stripped lyrics from `/api/lyrics`.

- [ ] **Step 2: Run test to verify RED**

Run: `Set-Location discord-bot; npx vitest run tests/fallbackResolver.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `discord-bot/src/services/fallbackResolver.ts` and `discord-bot/src/services/lyrics.ts`**

Include `--compat-options no-certifi` fallback handling on Windows/proxy environments when `SSL_CERT_FILE` is set, optional `--cookies <YT_COOKIES_FILE>`, and safe child-process termination (`kill('SIGKILL')` in `cleanup()`).

- [ ] **Step 4: Run test to verify GREEN and commit**

Run: `Set-Location discord-bot; npx vitest run tests/fallbackResolver.test.ts`
Expected: PASS.
Commit: `git add discord-bot/src/services/fallbackResolver.ts discord-bot/src/services/lyrics.ts discord-bot/tests/fallbackResolver.test.ts; git commit -m "feat(discord-bot): add Spotify/YouTube fallback resolver and lyrics service"`

---

### Task 5: Per-Guild Voice Player, Queue Engine & Melody Purple Embeds

**Files:**
- Create: `discord-bot/src/player/QueueEngine.ts`
- Create: `discord-bot/src/player/GuildPlayer.ts`
- Create: `discord-bot/src/player/PlayerManager.ts`
- Create: `discord-bot/src/ui/embeds.ts`
- Test: `discord-bot/tests/guildPlayer.test.ts`

**Interfaces:**
- Consumes: `Track`, `LoopMode`, `QueueSnapshot`, `MelodyCatalog`, `TelegramStreamService`, `FallbackResolver`
- Produces:
  - `QueueEngine`: pure testable queue state machine (`enqueue`, `next`, `shuffle`, `setLoop`, `cycleLoop`, `clear`, `snapshot`)
  - `GuildPlayer`: Discord voice connection, FFmpeg transcoder piping (`-i pipe:0 -f s16le -ar 48000 -ac 2 pipe:1`), `AudioPlayer`, volume, pause/resume, skip, stop, idle auto-leave, consecutive error guard
  - `PlayerManager`: `get(guildId)`, `getOrCreate(guildId, ...)`, `destroy(guildId)`, `destroyAll()`, `activeCount`
  - `embeds.ts`: `MELODY_PURPLE = 0xA855F7`, `buildNowPlayingPayload(snapshot)`, `buildQueueEmbed(snapshot, page)`, `buildInfoEmbed(...)`, `buildErrorEmbed(...)`, `buildLyricsEmbed(...)`

- [ ] **Step 1: Write failing tests in `discord-bot/tests/guildPlayer.test.ts`**

Test:
1. `QueueEngine` FIFO order for `loop='off'`.
2. `loop='track'` replays the exact current track on `next()` without consuming upcoming tracks, while `skip` (`forceSkip=true`) advances to the next track.
3. `loop='queue'` rotates finished tracks to the back of the queue.
4. `shuffle()` preserves all upcoming track keys without dropping or duplicating items.
5. `buildNowPlayingPayload` uses Melody Royal Purple `0xA855F7`, displays the 5 control buttons (`melody_ctrl:toggle`, `skip`, `loop`, `shuffle`, `stop`), and formats progress bar accurately.

- [ ] **Step 2: Run test to verify RED**

Run: `Set-Location discord-bot; npx vitest run tests/guildPlayer.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `QueueEngine.ts`, `embeds.ts`, `GuildPlayer.ts`, and `PlayerManager.ts`**

Ensure FFmpeg is spawned with `stdio: ['pipe', 'pipe', 'ignore']` so stderr never stalls the pipe, upstream stream errors cleanly abort FFmpeg without crashing Node, and `cleanupActiveProcess()` kills both upstream (`yt-dlp` / Telegram HTTPS request) and FFmpeg deterministically.

- [ ] **Step 4: Run test to verify GREEN and commit**

Run: `Set-Location discord-bot; npx vitest run tests/guildPlayer.test.ts`
Expected: PASS.
Commit: `git add discord-bot/src/player discord-bot/src/ui discord-bot/tests/guildPlayer.test.ts; git commit -m "feat(discord-bot): add per-guild voice player, queue engine, and purple UI embeds"`

---

### Task 6: Slash Commands, Bot Entrypoint, Health Server & GCP `e2-micro` Deployment

**Files:**
- Create: `discord-bot/src/commands/definitions.ts`
- Create: `discord-bot/src/commands/register.ts`
- Create: `discord-bot/src/commands/handlers.ts`
- Create: `discord-bot/src/index.ts`
- Create: `discord-bot/ecosystem.config.cjs`
- Create: `discord-bot/Dockerfile`
- Create: `discord-bot/docker-compose.yml`
- Create: `discord-bot/deploy/gcp-e2-micro-setup.sh`
- Create: `discord-bot/README.md`
- Test: `discord-bot/tests/commands.test.ts`

**Interfaces:**
- Consumes: `BotConfig`, `MelodyCatalog`, `TelegramStreamService`, `FallbackResolver`, `LyricsService`, `PlayerManager`, `embeds`
- Produces:
  - 12 Discord Slash Commands registered globally or to `DISCORD_GUILD_ID`
  - Interactive button router (`melody_ctrl:*`) with same-voice-channel guard
  - HTTP `/health` endpoint on `config.port`
  - One-command GCP Always Free `e2-micro` bootstrap script & step-by-step Discord + GCP guide

- [ ] **Step 1: Write failing command definition & router tests in `discord-bot/tests/commands.test.ts`**

Test:
1. All 12 expected slash commands (`play`, `playlist`, `queue`, `nowplaying`, `lyrics`, `pause`, `resume`, `skip`, `stop`, `shuffle`, `loop`, `volume`) are defined with valid JSON payloads and autocomplete enabled on `play.query` and `playlist.name`.
2. `/play` parses autocomplete `melody:<id>` values directly to `catalog.getSongById(id)`.

- [ ] **Step 2: Run test to verify RED**

Run: `Set-Location discord-bot; npx vitest run tests/commands.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `definitions.ts`, `register.ts`, `handlers.ts`, `index.ts`, and GCP deployment files**

- [ ] **Step 4: Run full test suite + TypeScript production build + Live Neon DB & Telegram Smoke Check**

Run:
1. `Set-Location discord-bot; npm test` — ALL unit tests PASS.
2. `Set-Location discord-bot; npm run build` — 0 TypeScript errors.
3. Live non-destructive smoke script connecting `MelodyCatalog` + `TelegramStreamService` using `server/.env`'s `DATABASE_URL` + `TELEGRAM_BOT_TOKENS` (read-only) to confirm 953 songs load, autocomplete works in <15 ms, Playlist `#17` & `#14` load, and Telegram `getFile` resolves a live playable MP3 URL!

- [ ] **Step 5: Commit and verify clean git status**

Commit: `git add discord-bot; git commit -m "feat(discord-bot): add slash commands, health server, and GCP e2-micro deploy kit"`
