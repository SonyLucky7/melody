import { describe, expect, it, vi } from 'vitest';
import { TelegramStreamService } from '../src/services/telegramStream.js';
import type { MelodySongRow } from '../src/types.js';

function makeSong(overrides: Partial<MelodySongRow> = {}): MelodySongRow {
  return {
    id: 907,
    title: 'Sithira Puthiri',
    artist: 'Sai Abhyankkar',
    album: 'Think Indie',
    language: 'tamil',
    duration_seconds: 226,
    file_size_bytes: 5_438_210,
    cover_url: null,
    telegram_file_id: 'CQAC_TEST_FILE_ID',
    r2_url: null,
    tg_file_path: null,
    tg_bot_index: 2,
    tg_path_expires_at: null,
    ...overrides,
  };
}

describe('TelegramStreamService', () => {
  it('returns r2_url directly when available without calling Telegram getFile', async () => {
    const fetchGetFile = vi.fn();
    const svc = new TelegramStreamService(['b0', 'b1'], { fetchGetFile });

    const res = await svc.resolveAudioUrl(makeSong({ r2_url: 'https://cdn.melody.example/907.mp3' }));
    expect(res).toEqual({
      url: 'https://cdn.melody.example/907.mp3',
      botIndex: null,
      fromCache: true,
    });
    expect(fetchGetFile).not.toHaveBeenCalled();
  });

  it('reuses unexpired cached tg_file_path from DB without calling getFile', async () => {
    const fetchGetFile = vi.fn();
    const svc = new TelegramStreamService(['tok0', 'tok1', 'tok2'], { fetchGetFile });
    const future = new Date(Date.now() + 20 * 60 * 1000);

    const res = await svc.resolveAudioUrl(
      makeSong({ tg_file_path: 'music/cached.mp3', tg_bot_index: 2, tg_path_expires_at: future })
    );
    expect(res.url).toBe('https://api.telegram.org/file/bottok2/music/cached.mp3');
    expect(res.botIndex).toBe(2);
    expect(res.fromCache).toBe(true);
    expect(fetchGetFile).not.toHaveBeenCalled();
  });

  it('starts with affinity bot, fails over across pool, and persists updated cache path', async () => {
    const attemptedTokens: string[] = [];
    const fetchGetFile = vi.fn(async (token: string) => {
      attemptedTokens.push(token);
      if (token === 'tok2') return null; // affinity bot fails
      if (token === 'tok0') return 'music/fresh_907.mp3';
      return null;
    });
    const onCacheUpdate = vi.fn(async () => {});

    const svc = new TelegramStreamService(['tok0', 'tok1', 'tok2'], {
      fetchGetFile,
      onCacheUpdate,
    });

    const res = await svc.resolveAudioUrl(makeSong({ tg_bot_index: 2 }));
    expect(attemptedTokens[0]).toBe('tok2');
    expect(res.url).toBe('https://api.telegram.org/file/bottok0/music/fresh_907.mp3');
    expect(res.botIndex).toBe(0);
    expect(res.fromCache).toBe(false);
    expect(onCacheUpdate).toHaveBeenCalledWith(907, 'music/fresh_907.mp3', 0);
  });

  it('throws clear error when all bots fail to resolve file_id', async () => {
    const fetchGetFile = vi.fn(async () => null);
    const svc = new TelegramStreamService(['tok0', 'tok1'], { fetchGetFile });

    await expect(svc.resolveAudioUrl(makeSong())).rejects.toThrow(/Failed to resolve Telegram audio/);
    expect(fetchGetFile).toHaveBeenCalledTimes(2);
  });
});
