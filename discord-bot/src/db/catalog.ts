import pg from 'pg';
import type { MelodySongRow, PlaylistSummary, Track } from '../types.js';

const { Pool } = pg;

export interface QueryExecutor {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: any[] }>;
}

interface CuratedPlaylistDef {
  id: number;
  name: string;
  description: string;
  totalSongs: number;
  coverUrl: string;
  query: string;
}

const SONG_COLUMNS =
  's.id, s.title, s.artist, s.album, s.language, s.duration_seconds, s.file_size_bytes, s.cover_url, s.telegram_file_id, s.r2_url, s.tg_file_path, s.tg_bot_index, s.tg_path_expires_at';

const BARE_SONG_COLUMNS =
  'id, title, artist, album, language, duration_seconds, file_size_bytes, cover_url, telegram_file_id, r2_url, tg_file_path, tg_bot_index, tg_path_expires_at';

export const CURATED_PLAYLISTS: CuratedPlaylistDef[] = [
  {
    id: 18,
    name: 'Lucky',
    description: 'Love Me Not, Sailor Song, All The Stars, Love Story, I Wanna Be Yours, Young And Beautiful, Sweater Weather, Golden Brown & chill favorites.',
    totalSongs: 14,
    coverUrl:
      'https://mosaic.scdn.co/640/ab67616d00001e0233b05d358247bbe9971370f2ab67616d00001e024ae8ff731c49965bf2083405ab67616d00001e02c027ad28821777b00dcaa888ab67616d00001e02e6065f209e0a01986206bd53',
    query: `SELECT ${SONG_COLUMNS} FROM playlist_songs ps JOIN songs s ON s.id = ps.song_id WHERE ps.playlist_id = 18 ORDER BY ps.position ASC, ps.song_id ASC`,
  },
  {
    id: 17,
    name: 'Sai Abhyankkar Essentials',
    description: 'Katchi Sera, Aasa Kooda, Sithira Puthiri, Vizhi Veekura, Oorum Blood, Pavazha Malli, God Mode & complete discography.',
    totalSongs: 76,
    coverUrl: 'https://melody-chi-nine.vercel.app/covers/sai-abhyankkar-avatar.jpg',
    query: `SELECT ${SONG_COLUMNS} FROM playlist_songs ps JOIN songs s ON s.id = ps.song_id WHERE ps.playlist_id = 17 ORDER BY ps.position ASC, ps.song_id ASC`,
  },
  {
    id: 15,
    name: 'A Hindi',
    description: 'Jhume Re Gori, Afghan Jalebi, Chikni Chameli, Dholida, Pinga, Ghoomar, Nagada Sang Dhol & Bollywood hits.',
    totalSongs: 10,
    coverUrl:
      'https://mosaic.scdn.co/640/ab67616d00001e0209da21afe2776c8de40a80c5ab67616d00001e027037561f1e7a2c5ff3cd0a38ab67616d00001e028cc367c22cb50f8e2d0f9777ab67616d00001e02d54393280e88a142bf31265f',
    query: `SELECT ${SONG_COLUMNS} FROM playlist_songs ps JOIN songs s ON s.id = ps.song_id WHERE ps.playlist_id = 15 ORDER BY ps.position ASC, ps.song_id ASC`,
  },
  {
    id: 14,
    name: 'A Telugu',
    description: 'Vennelave Vennelave, Maate Vinadhuga, Inthandham, Aeroplane, Punchiri, Pesamale, IMAYE, Katchi Sera & South melodies.',
    totalSongs: 38,
    coverUrl:
      'https://mosaic.scdn.co/640/ab67616d00001e02455b426149833ff977f81656ab67616d00001e027e23cd1ca5abcf039d176f08ab67616d00001e027fe12eefb56610912fa8f9b4ab67616d00001e0284351604b643064b97982db5',
    query: `SELECT ${SONG_COLUMNS} FROM playlist_songs ps JOIN songs s ON s.id = ps.song_id WHERE ps.playlist_id = 14 ORDER BY ps.position ASC, ps.song_id ASC`,
  },
  {
    id: 13,
    name: 'Top The Weeknd Songs',
    description: 'Blinding Lights, Starboy, Save Your Tears, Die For You, Timeless, São Paulo & global hits.',
    totalSongs: 28,
    coverUrl: 'https://melody-chi-nine.vercel.app/covers/the-weeknd-avatar.jpg',
    query: `SELECT ${SONG_COLUMNS} FROM playlist_songs ps JOIN songs s ON s.id = ps.song_id WHERE ps.playlist_id = 13 ORDER BY ps.position ASC, ps.song_id ASC`,
  },
  {
    id: 10,
    name: 'Motivation Vol. 1',
    description: 'Drake, Lil Wayne, 50 Cent, Eminem & high-energy workout bangers.',
    totalSongs: 92,
    coverUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80',
    query: `SELECT ${BARE_SONG_COLUMNS} FROM songs WHERE album = 'Motivation Vol. 1' ORDER BY id DESC`,
  },
  {
    id: 11,
    name: 'Motivation Vol. 2',
    description: 'Trophies, Steady Mobbin, We Dem Boyz, Black and Yellow workout power.',
    totalSongs: 91,
    coverUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&auto=format&fit=crop&q=80',
    query: `SELECT ${BARE_SONG_COLUMNS} FROM songs WHERE album = 'Motivation Vol. 2' ORDER BY id DESC`,
  },
  {
    id: 12,
    name: 'Brazil Phonk Essentials',
    description: 'Montagem, Automotivo, Brazilian drift phonk, funk pesado & bass boosts.',
    totalSongs: 327,
    coverUrl: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c469ab8293c7d2056b6c9df23',
    query: `SELECT ${BARE_SONG_COLUMNS} FROM songs WHERE LOWER(album) LIKE '%brazil%' OR LOWER(title) LIKE '%montagem%' OR LOWER(title) LIKE '%automotivo%' OR LOWER(album) LIKE '%phonk%' OR LOWER(language) = 'phonk' OR LOWER(title) LIKE '%phonk%' OR id IN (SELECT song_id FROM playlist_songs WHERE playlist_id = 12) ORDER BY id DESC`,
  },
  {
    id: 9,
    name: 'TikTok Phonk',
    description: 'Kordhell, DVRST, Hensonn, phonk drift and bass heavy tracks.',
    totalSongs: 323,
    coverUrl: 'https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c469ab8293c7d2056b6c9df23',
    query: `SELECT ${BARE_SONG_COLUMNS} FROM songs WHERE LOWER(album) LIKE '%phonk%' OR LOWER(album) LIKE '%brazil%' OR LOWER(language) = 'phonk' OR LOWER(title) LIKE '%phonk%' OR LOWER(title) LIKE '%montagem%' OR LOWER(title) LIKE '%automotivo%' ORDER BY id DESC`,
  },
  {
    id: 3,
    name: 'Slowed + Reverb Essentials',
    description: 'Late night slowed and reverbed vibes, lofi & atmospheric chill.',
    totalSongs: 137,
    coverUrl: 'https://melody-chi-nine.vercel.app/covers/weeknd-song-7.jpg',
    query: `SELECT ${BARE_SONG_COLUMNS} FROM songs WHERE LOWER(title) LIKE '%slowed%' OR LOWER(title) LIKE '%reverb%' OR LOWER(album) LIKE '%slowed%' ORDER BY id DESC`,
  },
  {
    id: 4,
    name: 'Sidhu Moose Wala Legends',
    description: '295, The Last Ride, Legend, Levels, So High & all iconic anthems.',
    totalSongs: 9,
    coverUrl: 'https://melody-chi-nine.vercel.app/covers/desi-295-mvs26s80.jpg',
    query: `SELECT ${BARE_SONG_COLUMNS} FROM songs WHERE LOWER(artist) LIKE '%moose wala%' ORDER BY id DESC`,
  },
  {
    id: 5,
    name: 'Yo Yo Honey Singh Blockbusters',
    description: 'Dope Shope, Blue Eyes, Desi Kalakaar, Love Dose & legendary Punjabi hits.',
    totalSongs: 10,
    coverUrl: 'https://melody-chi-nine.vercel.app/covers/desi-dope-shope-mvs2dv2r.jpg',
    query: `SELECT ${BARE_SONG_COLUMNS} FROM songs WHERE LOWER(artist) LIKE '%honey singh%' ORDER BY id DESC`,
  },
  {
    id: 6,
    name: 'The Weeknd Master Collection',
    description: 'Blinding Lights, Starboy, After Hours, Die For You & Abel classics.',
    totalSongs: 54,
    coverUrl: 'https://melody-chi-nine.vercel.app/covers/the-weeknd-avatar.jpg',
    query: `SELECT ${BARE_SONG_COLUMNS} FROM songs WHERE LOWER(artist) LIKE '%weeknd%' ORDER BY id DESC`,
  },
  {
    id: 7,
    name: 'Lana Del Rey Aesthetics',
    description: 'Summertime Sadness, Video Games, Young and Beautiful, Born to Die.',
    totalSongs: 31,
    coverUrl: 'https://melody-chi-nine.vercel.app/covers/lana-collection.jpg',
    query: `SELECT ${BARE_SONG_COLUMNS} FROM songs WHERE LOWER(artist) LIKE '%lana%' ORDER BY id DESC`,
  },
  {
    id: 8,
    name: 'Ariana Grande Top Hits',
    description: '7 rings, thank u next, Dangerous Woman, positions & pop royalty.',
    totalSongs: 60,
    coverUrl: 'https://melody-chi-nine.vercel.app/covers/ariana-7-rings-mvrzjch5.jpg',
    query: `SELECT ${BARE_SONG_COLUMNS} FROM songs WHERE LOWER(artist) LIKE '%ariana%' ORDER BY id DESC`,
  },
];

export function createDbPool(databaseUrl: string): pg.Pool {
  const pool = new Pool({
    connectionString: databaseUrl.split('?')[0],
    ssl: { rejectUnauthorized: false },
    max: 3,
    idleTimeoutMillis: 15_000,
    connectionTimeoutMillis: 10_000,
  });
  pool.on('error', (err) => {
    console.error('[DB Pool Error]', err.message);
  });
  return pool;
}

interface IndexEntry {
  id: number;
  title: string;
  artist: string;
  album: string;
  titleLower: string;
  artistLower: string;
  haystack: string;
  label: string;
}

function truncateLabel(text: string, maxLen = 100): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 1) + '…';
}

export class MelodyCatalog {
  private songIndex: IndexEntry[] = [];
  private playlistCache: PlaylistSummary[] = [];
  private indexLoadedAt = 0;
  private readonly ttlMs = 5 * 60 * 1000;

  constructor(
    private readonly db: QueryExecutor,
    private readonly melodyApiUrl: string
  ) {}

  get cachedSongCount(): number {
    return this.songIndex.length;
  }

  async refreshIndex(): Promise<number> {
    const res = await this.db.query(
      'SELECT id, title, artist, album FROM songs ORDER BY id DESC'
    );
    this.songIndex = res.rows.map((r) => {
      const title = String(r.title || '').trim();
      const artist = String(r.artist || '').trim();
      const album = String(r.album || '').trim();
      return {
        id: Number(r.id),
        title,
        artist,
        album,
        titleLower: title.toLowerCase(),
        artistLower: artist.toLowerCase(),
        haystack: `${title} ${artist} ${album}`.toLowerCase(),
        label: truncateLabel(`${title} — ${artist}`),
      };
    });
    this.playlistCache = await this.listPlaylists();
    this.indexLoadedAt = Date.now();
    return this.songIndex.length;
  }

  async ensureIndexFresh(): Promise<void> {
    if (this.songIndex.length > 0 && Date.now() - this.indexLoadedAt < this.ttlMs) return;
    await this.refreshIndex();
  }

  autocompleteSongs(rawQuery: string, limit = 25): Array<{ id: number; label: string }> {
    const q = rawQuery.trim().toLowerCase();
    if (!q) {
      return this.songIndex.slice(0, limit).map((e) => ({ id: e.id, label: e.label }));
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    const scored: Array<{ entry: IndexEntry; score: number }> = [];

    for (const entry of this.songIndex) {
      if (!tokens.every((t) => entry.haystack.includes(t))) continue;
      let score = 100;
      if (entry.titleLower === q) score = 0;
      else if (entry.titleLower.startsWith(q)) score = 10;
      else if (entry.artistLower.startsWith(q)) score = 20;
      else if (entry.titleLower.includes(q)) score = 30;
      else if (entry.artistLower.includes(q)) score = 40;
      scored.push({ entry, score });
    }

    scored.sort((a, b) => a.score - b.score || b.entry.id - a.entry.id);
    return scored.slice(0, limit).map((s) => ({ id: s.entry.id, label: s.entry.label }));
  }

  autocompletePlaylists(rawQuery: string, limit = 25): Array<{ id: number; label: string }> {
    const source =
      this.playlistCache.length > 0
        ? this.playlistCache
        : CURATED_PLAYLISTS.map((c) => ({
            id: c.id,
            name: c.name,
            description: c.description,
            totalSongs: c.totalSongs,
            coverUrl: c.coverUrl,
            isCurated: true,
          }));
    const q = rawQuery.trim().toLowerCase();
    const filtered = q
      ? source.filter(
          (p) =>
            p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
        )
      : source;
    return filtered.slice(0, limit).map((p) => ({
      id: p.id,
      label: truncateLabel(`${p.name} (${p.totalSongs} songs)`),
    }));
  }

  async getSongById(id: number): Promise<MelodySongRow | null> {
    const res = await this.db.query(
      `SELECT ${BARE_SONG_COLUMNS} FROM songs WHERE id = $1 LIMIT 1`,
      [id]
    );
    return (res.rows[0] as MelodySongRow | undefined) || null;
  }

  async searchSongs(query: string, limit = 10): Promise<MelodySongRow[]> {
    const clean = query.trim();
    if (!clean) return [];
    const pattern = `%${clean.toLowerCase()}%`;
    const res = await this.db.query(
      `SELECT ${BARE_SONG_COLUMNS} FROM songs
       WHERE LOWER(title) LIKE $1 OR LOWER(artist) LIKE $1 OR LOWER(album) LIKE $1
       ORDER BY
         CASE
           WHEN LOWER(title) = $2 THEN 0
           WHEN LOWER(title) LIKE $3 THEN 1
           WHEN LOWER(artist) LIKE $3 THEN 2
           ELSE 3
         END ASC,
         id DESC
       LIMIT $4`,
      [pattern, clean.toLowerCase(), `${clean.toLowerCase()}%`, limit]
    );
    return res.rows as MelodySongRow[];
  }

  async listPlaylists(): Promise<PlaylistSummary[]> {
    const curated: PlaylistSummary[] = CURATED_PLAYLISTS.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      totalSongs: c.totalSongs,
      coverUrl: c.coverUrl,
      isCurated: true,
    }));

    try {
      const dbRes = await this.db.query(
        `SELECT p.id, p.name, COUNT(ps.song_id)::int AS total_songs
         FROM playlists p
         LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
         GROUP BY p.id, p.name
         ORDER BY p.id DESC`
      );
      const curatedIds = new Set(curated.map((c) => c.id));
      for (const row of dbRes.rows) {
        const id = Number(row.id);
        if (curatedIds.has(id)) continue;
        const count = Number(row.total_songs || 0);
        if (count === 0) continue;
        curated.push({
          id,
          name: String(row.name || `Playlist #${id}`),
          description: `Melody community playlist (${count} tracks)`,
          totalSongs: count,
          coverUrl: null,
          isCurated: false,
        });
      }
    } catch {
      // Fall back to curated playlists if playlists table query fails
    }

    return curated;
  }

  async getPlaylistSongs(
    playlistId: number
  ): Promise<{ playlist: PlaylistSummary; songs: MelodySongRow[] } | null> {
    const curated = CURATED_PLAYLISTS.find((c) => c.id === playlistId);
    if (curated) {
      const res = await this.db.query(curated.query);
      const songs = res.rows as MelodySongRow[];
      return {
        playlist: {
          id: curated.id,
          name: curated.name,
          description: curated.description,
          totalSongs: songs.length || curated.totalSongs,
          coverUrl: curated.coverUrl,
          isCurated: true,
        },
        songs,
      };
    }

    const metaRes = await this.db.query(
      'SELECT id, name FROM playlists WHERE id = $1 LIMIT 1',
      [playlistId]
    );
    if (metaRes.rows.length === 0) return null;

    const songsRes = await this.db.query(
      `SELECT ${SONG_COLUMNS}
       FROM playlist_songs ps
       JOIN songs s ON s.id = ps.song_id
       WHERE ps.playlist_id = $1
       ORDER BY ps.position ASC, ps.song_id ASC`,
      [playlistId]
    );
    const songs = songsRes.rows as MelodySongRow[];
    return {
      playlist: {
        id: playlistId,
        name: String(metaRes.rows[0].name),
        description: `Melody playlist (${songs.length} tracks)`,
        totalSongs: songs.length,
        coverUrl: this.resolveCoverUrl(songs[0]?.cover_url || null),
        isCurated: false,
      },
      songs,
    };
  }

  async findPlaylistByNameOrId(input: string): Promise<PlaylistSummary | null> {
    const trimmed = input.trim();
    const numericId = /^\d+$/.test(trimmed) ? parseInt(trimmed, 10) : null;
    const all = await this.listPlaylists();
    if (numericId !== null) {
      const byId = all.find((p) => p.id === numericId);
      if (byId) return byId;
    }
    const lower = trimmed.toLowerCase();
    return (
      all.find((p) => p.name.toLowerCase() === lower) ||
      all.find((p) => p.name.toLowerCase().includes(lower)) ||
      null
    );
  }

  async updateTelegramPathCache(
    songId: number,
    filePath: string,
    botIndex: number
  ): Promise<void> {
    await this.db.query(
      `UPDATE songs SET tg_file_path = $1, tg_bot_index = $2, tg_path_expires_at = NOW() + INTERVAL '50 minutes' WHERE id = $3`,
      [filePath, botIndex, songId]
    );
  }

  resolveCoverUrl(raw: string | null): string | null {
    if (!raw) return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
    if (trimmed.startsWith('/')) return `${this.melodyApiUrl}${trimmed}`;
    return `${this.melodyApiUrl}/${trimmed}`;
  }

  toTrack(row: MelodySongRow, requestedBy: string, requestedById: string): Track {
    return {
      key: `melody:${row.id}`,
      source: 'melody',
      songId: row.id,
      title: row.title,
      artist: row.artist,
      album: row.album,
      durationSec: Number(row.duration_seconds || 0),
      coverUrl: this.resolveCoverUrl(row.cover_url),
      requestedBy,
      requestedById,
    };
  }
}
