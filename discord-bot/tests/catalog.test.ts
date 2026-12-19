import { describe, expect, it } from 'vitest';
import { CURATED_PLAYLISTS, MelodyCatalog, type QueryExecutor } from '../src/db/catalog.js';
import type { MelodySongRow } from '../src/types.js';

const SAMPLE_SONGS: MelodySongRow[] = [
  {
    id: 891,
    title: 'Katchi Sera - From "Think Indie"',
    artist: 'Sai Abhyankkar',
    album: 'A Telugu',
    language: 'telugu',
    duration_seconds: 182,
    file_size_bytes: 4_300_000,
    cover_url: 'https://example.com/katchi.jpg',
    telegram_file_id: 'tg_891',
    r2_url: null,
    tg_file_path: null,
    tg_bot_index: 0,
    tg_path_expires_at: null,
  },
  {
    id: 907,
    title: 'Sithira Puthiri',
    artist: 'Sai Abhyankkar',
    album: 'iSaiAbhyankkar',
    language: 'tamil',
    duration_seconds: 226,
    file_size_bytes: 5_400_000,
    cover_url: '/covers/sithira.jpg',
    telegram_file_id: 'tg_907',
    r2_url: null,
    tg_file_path: null,
    tg_bot_index: 1,
    tg_path_expires_at: null,
  },
  {
    id: 10,
    title: 'Starboy',
    artist: 'The Weeknd',
    album: 'Starboy',
    language: 'english',
    duration_seconds: 230,
    file_size_bytes: 5_500_000,
    cover_url: '/covers/starboy.jpg',
    telegram_file_id: 'tg_10',
    r2_url: null,
    tg_file_path: null,
    tg_bot_index: 2,
    tg_path_expires_at: null,
  },
];

function createFakeDb(songs: MelodySongRow[] = SAMPLE_SONGS): QueryExecutor & { calls: Array<{ sql: string; params: unknown[] }> } {
  const calls: Array<{ sql: string; params: unknown[] }> = [];
  return {
    calls,
    async query(sql: string, params: unknown[] = []) {
      calls.push({ sql, params });
      if (sql.includes('FROM songs ORDER BY id DESC')) {
        return { rows: songs };
      }
      if (sql.includes('FROM playlists p')) {
        return {
          rows: [
            { id: 17, name: 'Sai Abhyankkar Essentials', total_songs: 76 },
            { id: 16, name: 'TEJA', total_songs: 5 },
          ],
        };
      }
      if (sql.includes('WHERE id = $1') && sql.includes('FROM songs')) {
        const id = Number(params[0]);
        return { rows: songs.filter((s) => s.id === id) };
      }
      if (sql.includes('WHERE ps.playlist_id = 17')) {
        return { rows: songs.filter((s) => s.artist.includes('Sai Abhyankkar')) };
      }
      if (sql.includes('UPDATE songs SET tg_file_path')) {
        return { rows: [] };
      }
      if (sql.includes('LOWER(title) LIKE $1')) {
        const needle = String(params[0]).replace(/%/g, '').toLowerCase();
        return {
          rows: songs.filter(
            (s) =>
              s.title.toLowerCase().includes(needle) ||
              s.artist.toLowerCase().includes(needle) ||
              (s.album || '').toLowerCase().includes(needle)
          ),
        };
      }
      return { rows: [] };
    },
  };
}

describe('MelodyCatalog', () => {
  it('includes Sai Abhyankkar Essentials (#17) and A Telugu (#14) in CURATED_PLAYLISTS', () => {
    const p17 = CURATED_PLAYLISTS.find((p) => p.id === 17);
    const p14 = CURATED_PLAYLISTS.find((p) => p.id === 14);
    expect(p17?.name).toBe('Sai Abhyankkar Essentials');
    expect(p14?.name).toBe('A Telugu');
  });

  it('refreshes autocomplete index and ranks prefix matches above substring matches', async () => {
    const db = createFakeDb();
    const catalog = new MelodyCatalog(db, 'https://melody-chi-nine.vercel.app');
    const count = await catalog.refreshIndex();
    expect(count).toBe(3);

    const results = catalog.autocompleteSongs('star', 10);
    expect(results[0].id).toBe(10);
    expect(results[0].label).toContain('Starboy');
    expect(results[0].label.length).toBeLessThanOrEqual(100);
  });

  it('merges curated playlists and non-duplicate DB playlists in listPlaylists', async () => {
    const db = createFakeDb();
    const catalog = new MelodyCatalog(db, 'https://melody-chi-nine.vercel.app');
    const list = await catalog.listPlaylists();

    // #17 appears once (from curated), #16 TEJA is included from DB
    expect(list.filter((p) => p.id === 17)).toHaveLength(1);
    expect(list.find((p) => p.id === 16)?.name).toBe('TEJA');
  });

  it('resolves curated playlist tracks via getPlaylistSongs and converts relative coverUrl in toTrack', async () => {
    const db = createFakeDb();
    const catalog = new MelodyCatalog(db, 'https://melody-chi-nine.vercel.app');

    const pl = await catalog.getPlaylistSongs(17);
    expect(pl).not.toBeNull();
    expect(pl!.playlist.name).toBe('Sai Abhyankkar Essentials');
    expect(pl!.songs).toHaveLength(2);

    const track = catalog.toTrack(SAMPLE_SONGS[1], 'Sony', 'u1');
    expect(track.source).toBe('melody');
    expect(track.songId).toBe(907);
    expect(track.coverUrl).toBe('https://melody-chi-nine.vercel.app/covers/sithira.jpg');
  });

  it('persists refreshed Telegram file path cache back to PostgreSQL', async () => {
    const db = createFakeDb();
    const catalog = new MelodyCatalog(db, 'https://melody-chi-nine.vercel.app');
    await catalog.updateTelegramPathCache(907, 'music/file_907.mp3', 3);

    const updateCall = db.calls.find((c) => c.sql.includes('UPDATE songs SET tg_file_path'));
    expect(updateCall).toBeDefined();
    expect(updateCall!.params).toEqual(['music/file_907.mp3', 3, 907]);
  });
});
