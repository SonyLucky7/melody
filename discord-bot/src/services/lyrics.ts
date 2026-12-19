export interface LyricsResult {
  lyrics: string;
  synced: boolean;
}

export function stripLrcTimestamps(lrc: string): string {
  return lrc
    .split(/\r?\n/)
    .map((line) => line.replace(/\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]\s*/g, '').trim())
    .filter(Boolean)
    .join('\n')
    .trim();
}

export class LyricsService {
  constructor(
    private readonly melodyApiUrl: string,
    private readonly fetchImpl: typeof fetch = fetch
  ) {}

  async fetchLyrics(title: string, artist: string): Promise<LyricsResult | null> {
    const url = `${this.melodyApiUrl}/api/lyrics?title=${encodeURIComponent(title)}&artist=${encodeURIComponent(artist)}`;
    try {
      const res = await this.fetchImpl(url, { signal: AbortSignal.timeout(12_000) });
      if (!res.ok) return null;
      const data: any = await res.json();
      if (!data?.found) return null;

      if (data.syncedLyrics) {
        const cleaned = stripLrcTimestamps(String(data.syncedLyrics));
        if (cleaned) return { lyrics: cleaned, synced: true };
      }
      if (data.plainLyrics) {
        const plain = String(data.plainLyrics).trim();
        if (plain) return { lyrics: plain, synced: false };
      }
      if (data.instrumental) {
        return { lyrics: '🎵 Instrumental track — no vocal lyrics.', synced: false };
      }
    } catch {
      return null;
    }
    return null;
  }
}
