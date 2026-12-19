import http from 'http';
import https from 'https';
import type { Readable } from 'stream';
import type { MelodySongRow } from '../types.js';

export interface ResolvedAudioUrl {
  url: string;
  botIndex: number | null;
  fromCache: boolean;
}

export interface OpenedStream {
  stream: Readable;
  cleanup: () => void;
}

export interface TelegramStreamOptions {
  fetchGetFile?: (botToken: string, fileId: string) => Promise<string | null>;
  onCacheUpdate?: (songId: number, filePath: string, botIndex: number) => Promise<void>;
}

const keepAliveAgent = new https.Agent({
  keepAlive: true,
  maxSockets: 16,
  timeout: 60_000,
});

function defaultFetchGetFile(botToken: string, fileId: string): Promise<string | null> {
  const url = `https://api.telegram.org/bot${botToken}/getFile?file_id=${encodeURIComponent(fileId)}`;
  return new Promise((resolve) => {
    const req = https.get(url, { agent: keepAliveAgent, timeout: 15_000 }, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          if (json?.ok && json?.result?.file_path) {
            resolve(String(json.result.file_path));
            return;
          }
        } catch {
          // ignore malformed response and let failover try next bot
        }
        resolve(null);
      });
    });
    req.on('timeout', () => {
      req.destroy();
      resolve(null);
    });
    req.on('error', () => resolve(null));
  });
}

function openHttpStream(url: string, redirectsLeft = 3): Promise<OpenedStream> {
  return new Promise((resolve, reject) => {
    const isHttps = url.startsWith('https://');
    const client = isHttps ? https : http;
    const req = client.get(
      url,
      {
        agent: isHttps ? keepAliveAgent : undefined,
        headers: { 'User-Agent': 'MelodyDiscordBot/1.0' },
        timeout: 20_000,
      },
      (res) => {
        const status = res.statusCode || 500;
        if (status >= 300 && status < 400 && res.headers.location && redirectsLeft > 0) {
          res.resume();
          openHttpStream(res.headers.location, redirectsLeft - 1).then(resolve, reject);
          return;
        }
        if (status >= 400) {
          res.resume();
          const err = new Error(`Upstream audio HTTP ${status}`);
          (err as any).statusCode = status;
          reject(err);
          return;
        }
        let cleaned = false;
        const cleanup = () => {
          if (cleaned) return;
          cleaned = true;
          try {
            res.destroy();
          } catch {}
          try {
            req.destroy();
          } catch {}
        };
        resolve({ stream: res, cleanup });
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error('Audio CDN request timeout'));
    });
    req.on('error', reject);
  });
}

export class TelegramStreamService {
  private readonly memCache = new Map<string, { url: string; botIndex: number; expiresAt: number }>();
  private readonly fetchGetFile: (botToken: string, fileId: string) => Promise<string | null>;
  private readonly onCacheUpdate?: (songId: number, filePath: string, botIndex: number) => Promise<void>;

  constructor(
    private readonly botTokens: string[],
    options: TelegramStreamOptions = {}
  ) {
    this.fetchGetFile = options.fetchGetFile || defaultFetchGetFile;
    this.onCacheUpdate = options.onCacheUpdate;
  }

  async resolveAudioUrl(song: MelodySongRow, forceRefresh = false): Promise<ResolvedAudioUrl> {
    if (song.r2_url && song.r2_url.trim()) {
      return { url: song.r2_url.trim(), botIndex: null, fromCache: true };
    }

    const fileId = (song.telegram_file_id || '').trim();
    if (!fileId) {
      throw new Error(`Song #${song.id} "${song.title}" has no audio storage reference.`);
    }

    const now = Date.now();

    if (!forceRefresh) {
      // 1. Check in-memory URL cache first
      const mem = this.memCache.get(fileId);
      if (mem && mem.expiresAt > now + 60_000) {
        return { url: mem.url, botIndex: mem.botIndex, fromCache: true };
      }

      // 2. Check DB-persisted tg_file_path cache
      if (
        song.tg_file_path &&
        song.tg_bot_index !== null &&
        song.tg_bot_index !== undefined &&
        song.tg_bot_index >= 0 &&
        song.tg_bot_index < this.botTokens.length &&
        song.tg_path_expires_at
      ) {
        const expMs = new Date(song.tg_path_expires_at).getTime();
        if (Number.isFinite(expMs) && expMs > now + 60_000) {
          const url = `https://api.telegram.org/file/bot${this.botTokens[song.tg_bot_index]}/${song.tg_file_path}`;
          this.memCache.set(fileId, { url, botIndex: song.tg_bot_index, expiresAt: expMs });
          return { url, botIndex: song.tg_bot_index, fromCache: true };
        }
      }
    }

    // 3. Build bot order: affinity bot first, then remaining bots in pool
    const order: number[] = [];
    const affinity =
      song.tg_bot_index !== null &&
      song.tg_bot_index !== undefined &&
      song.tg_bot_index >= 0 &&
      song.tg_bot_index < this.botTokens.length
        ? song.tg_bot_index
        : null;
    if (affinity !== null) order.push(affinity);
    for (let i = 0; i < this.botTokens.length; i++) {
      if (i !== affinity) order.push(i);
    }

    for (const botIdx of order) {
      const filePath = await this.fetchGetFile(this.botTokens[botIdx], fileId);
      if (!filePath) continue;

      const url = `https://api.telegram.org/file/bot${this.botTokens[botIdx]}/${filePath}`;
      const expiresAt = Date.now() + 50 * 60 * 1000;
      this.memCache.set(fileId, { url, botIndex: botIdx, expiresAt });

      if (this.onCacheUpdate) {
        await this.onCacheUpdate(song.id, filePath, botIdx).catch(() => {});
      }
      return { url, botIndex: botIdx, fromCache: false };
    }

    throw new Error(`Failed to resolve Telegram audio for #${song.id} "${song.title}" across ${this.botTokens.length} bots.`);
  }

  async openAudioStream(song: MelodySongRow): Promise<OpenedStream> {
    const resolved = await this.resolveAudioUrl(song, false);
    try {
      return await openHttpStream(resolved.url);
    } catch (err: any) {
      const status = err?.statusCode || 0;
      if (resolved.fromCache && song.telegram_file_id && (status === 400 || status === 404 || status === 403)) {
        this.memCache.delete(song.telegram_file_id);
        const fresh = await this.resolveAudioUrl(song, true);
        return await openHttpStream(fresh.url);
      }
      throw err;
    }
  }
}
