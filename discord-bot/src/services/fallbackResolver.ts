import { execFile, spawn } from 'child_process';
import https from 'https';
import type { Readable } from 'stream';
import { promisify } from 'util';
import type { MelodyCatalog } from '../db/catalog.js';
import type { Track } from '../types.js';

const execFileAsync = promisify(execFile);

export type ClassifiedInput =
  | { kind: 'spotify_track'; id: string }
  | { kind: 'spotify_playlist'; id: string }
  | { kind: 'spotify_album'; id: string }
  | { kind: 'youtube_url'; url: string }
  | { kind: 'search' };

export interface SpotifyTrackMeta {
  title: string;
  artist: string;
  durationSec: number;
  coverUrl: string | null;
}

export function classifyInput(raw: string): ClassifiedInput {
  const trimmed = raw.trim();

  const spTrack = trimmed.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]{22})/i);
  if (spTrack) return { kind: 'spotify_track', id: spTrack[1] };

  const spPlaylist = trimmed.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?playlist\/([A-Za-z0-9]{22})/i);
  if (spPlaylist) return { kind: 'spotify_playlist', id: spPlaylist[1] };

  const spAlbum = trimmed.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?album\/([A-Za-z0-9]{22})/i);
  if (spAlbum) return { kind: 'spotify_album', id: spAlbum[1] };

  if (/^https?:\/\/(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be)\//i.test(trimmed)) {
    return { kind: 'youtube_url', url: trimmed };
  }

  return { kind: 'search' };
}

export function parseSpotifyEmbedHtml(html: string): SpotifyTrackMeta[] {
  const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  if (!m) return [];

  try {
    const parsed = JSON.parse(m[1]);
    const entity = parsed?.props?.pageProps?.state?.data?.entity;
    if (!entity) return [];

    const imgs: Array<{ url?: string; maxWidth?: number }> =
      entity?.visualIdentity?.image || entity?.coverArt?.sources || [];
    const defaultCover =
      imgs.find((i) => (i.maxWidth || 0) >= 600)?.url || imgs[0]?.url || null;

    if (Array.isArray(entity.trackList) && entity.trackList.length > 0) {
      return entity.trackList
        .filter((t: any) => t?.title)
        .map((t: any) => ({
          title: String(t.title).replace(/\u00a0/g, ' ').trim(),
          artist: String(t.subtitle || 'Unknown Artist').replace(/\u00a0/g, ' ').trim(),
          durationSec: Math.round(Number(t.duration || 0) / 1000),
          coverUrl: defaultCover,
        }));
    }

    if (entity.name || entity.title) {
      const artists = Array.isArray(entity.artists)
        ? entity.artists.map((a: any) => String(a?.name || '').trim()).filter(Boolean).join(', ')
        : String(entity.subtitle || 'Unknown Artist');
      return [
        {
          title: String(entity.name || entity.title).replace(/\u00a0/g, ' ').trim(),
          artist: artists.replace(/\u00a0/g, ' ').trim() || 'Unknown Artist',
          durationSec: Math.round(Number(entity.duration || 0) / 1000),
          coverUrl: defaultCover,
        },
      ];
    }
  } catch {
    return [];
  }
  return [];
}

function fetchHtml(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    https
      .get(
        url,
        {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          },
          timeout: 15_000,
        },
        (res) => {
          if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            res.resume();
            fetchHtml(res.headers.location).then(resolve, reject);
            return;
          }
          let body = '';
          res.on('data', (c) => (body += c));
          res.on('end', () => resolve(body));
        }
      )
      .on('error', reject);
  });
}

export class FallbackResolver {
  constructor(private readonly ytCookiesFile: string | null = null) {}

  private buildYtDlpBaseArgs(): string[] {
    const args = ['--no-warnings'];
    if (process.env.SSL_CERT_FILE) {
      args.push('--compat-options', 'no-certifi');
    }
    if (this.ytCookiesFile) {
      args.push('--cookies', this.ytCookiesFile);
    }
    return args;
  }

  private async runYtDlpJson(target: string, maxItems = 1): Promise<any[]> {
    const args = [
      ...this.buildYtDlpBaseArgs(),
      '--flat-playlist',
      '--dump-json',
      '--playlist-end',
      String(maxItems),
      target,
    ];
    const { stdout } = await execFileAsync('yt-dlp', args, {
      timeout: 30_000,
      maxBuffer: 8 * 1024 * 1024,
    });
    return stdout
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        try {
          return JSON.parse(line);
        } catch {
          return null;
        }
      })
      .filter(Boolean);
  }

  private ytEntryToTrack(entry: any, requestedBy: string, requestedById: string): Track | null {
    const id = String(entry?.id || '').trim();
    if (!id) return null;
    const videoUrl = entry.webpage_url || `https://www.youtube.com/watch?v=${id}`;
    const thumbs: Array<{ url?: string }> = entry.thumbnails || [];
    const coverUrl =
      entry.thumbnail || thumbs[thumbs.length - 1]?.url || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

    return {
      key: `youtube:${id}`,
      source: 'youtube',
      title: String(entry.title || 'Unknown Title').trim(),
      artist: String(entry.artist || entry.channel || entry.uploader || 'YouTube').trim(),
      album: 'YouTube',
      durationSec: Math.round(Number(entry.duration || 0)),
      coverUrl,
      streamHint: videoUrl,
      requestedBy,
      requestedById,
    };
  }

  async resolveQuery(
    query: string,
    requestedBy: string,
    requestedById: string,
    catalog?: MelodyCatalog,
    maxPlaylistTracks = 50
  ): Promise<Track[]> {
    const classified = classifyInput(query);

    if (classified.kind === 'youtube_url') {
      const entries = await this.runYtDlpJson(classified.url, maxPlaylistTracks);
      return entries
        .map((e) => this.ytEntryToTrack(e, requestedBy, requestedById))
        .filter((t): t is Track => t !== null);
    }

    if (
      classified.kind === 'spotify_track' ||
      classified.kind === 'spotify_playlist' ||
      classified.kind === 'spotify_album'
    ) {
      const embedType =
        classified.kind === 'spotify_track'
          ? 'track'
          : classified.kind === 'spotify_album'
          ? 'album'
          : 'playlist';
      const html = await fetchHtml(`https://open.spotify.com/embed/${embedType}/${classified.id}`);
      const metas = parseSpotifyEmbedHtml(html).slice(0, maxPlaylistTracks);
      const tracks: Track[] = [];

      for (const meta of metas) {
        // Match against Melody DB first so Telegram CDN is used whenever available!
        if (catalog) {
          const cleanTitle = meta.title.replace(/\s*-\s*From\s*"[^"]*"/gi, '').trim();
          const hits = await catalog.searchSongs(cleanTitle, 3);
          const firstArtist = meta.artist.split(',')[0].trim().toLowerCase();
          const match = hits.find(
            (h) =>
              h.title.toLowerCase().includes(cleanTitle.toLowerCase()) &&
              (!firstArtist || h.artist.toLowerCase().includes(firstArtist.slice(0, 6)))
          );
          if (match) {
            tracks.push(catalog.toTrack(match, requestedBy, requestedById));
            continue;
          }
        }

        // Lazy YouTube search hint resolved when track starts playing (keeps playlists instant!)
        tracks.push({
          key: `youtube:search:${meta.title.toLowerCase()}:${meta.artist.toLowerCase()}`,
          source: 'youtube',
          title: meta.title,
          artist: meta.artist,
          album: 'Spotify',
          durationSec: meta.durationSec,
          coverUrl: meta.coverUrl,
          streamHint: `ytsearch1:${meta.title} ${meta.artist} official audio`,
          requestedBy,
          requestedById,
        });
      }
      return tracks;
    }

    // Plain YouTube fallback search
    const entries = await this.runYtDlpJson(`ytsearch1:${query} audio`, 1);
    return entries
      .map((e) => this.ytEntryToTrack(e, requestedBy, requestedById))
      .filter((t): t is Track => t !== null);
  }

  spawnYtDlpStream(streamHint: string): { stream: Readable; cleanup: () => void } {
    const args = [
      ...this.buildYtDlpBaseArgs(),
      '--no-playlist',
      '-f',
      'bestaudio[ext=webm]/bestaudio[ext=m4a]/bestaudio/best',
      '-o',
      '-',
      streamHint,
    ];
    const child = spawn('yt-dlp', args, { stdio: ['ignore', 'pipe', 'ignore'] });

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      try {
        if (!child.killed) child.kill('SIGKILL');
      } catch {}
    };

    return { stream: child.stdout, cleanup };
  }
}
