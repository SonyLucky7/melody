import { API_BASE } from './api';

export interface LyricLine {
  timeSec: number;
  text: string;
}

export interface SongLyricsResult {
  synced: LyricLine[];
  plain: string[];
  instrumental: boolean;
}

const memoryCache = new Map<string, SongLyricsResult>();

export function parseLrc(lrc: string): LyricLine[] {
  if (!lrc) return [];
  const lines: LyricLine[] = [];
  const regex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]\s*(.*)/;

  for (const raw of lrc.split(/\r?\n/)) {
    const m = regex.exec(raw.trim());
    if (!m) continue;
    const min = parseInt(m[1], 10);
    const sec = parseInt(m[2], 10);
    const fracStr = m[3] || '0';
    const frac = parseInt(fracStr.padEnd(3, '0').slice(0, 3), 10) / 1000;
    const text = (m[4] || '').trim();
    if (!text) continue;
    lines.push({ timeSec: min * 60 + sec + frac, text });
  }
  return lines.sort((a, b) => a.timeSec - b.timeSec);
}

export function findActiveLyricIndex(lines: LyricLine[], currentSec: number): number {
  if (!lines.length) return -1;
  let active = 0;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].timeSec <= currentSec + 0.25) {
      active = i;
    } else {
      break;
    }
  }
  return active;
}

export async function fetchSongLyrics(
  title: string,
  artist: string,
  duration?: number
): Promise<SongLyricsResult> {
  const key = `${title.toLowerCase().trim()}|${artist.toLowerCase().trim()}`;
  const cached = memoryCache.get(key);
  if (cached) return cached;

  const empty: SongLyricsResult = { synced: [], plain: [], instrumental: false };
  if (!title.trim()) return empty;

  try {
    const params = new URLSearchParams({ title, artist });
    if (duration && duration > 10) params.set('duration', String(Math.round(duration)));

    const res = await fetch(`${API_BASE}/api/lyrics?${params.toString()}`);
    if (!res.ok) {
      memoryCache.set(key, empty);
      return empty;
    }
    const json = await res.json();
    const synced = json?.syncedLyrics ? parseLrc(json.syncedLyrics) : [];
    const plain = json?.plainLyrics
      ? String(json.plainLyrics)
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
      : [];
    const result: SongLyricsResult = {
      synced,
      plain,
      instrumental: Boolean(json?.instrumental),
    };
    memoryCache.set(key, result);
    return result;
  } catch {
    return empty;
  }
}
