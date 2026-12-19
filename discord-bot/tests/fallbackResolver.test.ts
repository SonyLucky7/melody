import { describe, expect, it, vi } from 'vitest';
import { classifyInput, parseSpotifyEmbedHtml } from '../src/services/fallbackResolver.js';
import { LyricsService, stripLrcTimestamps } from '../src/services/lyrics.js';

describe('classifyInput', () => {
  it('detects Spotify track, playlist, and album URLs', () => {
    expect(
      classifyInput('https://open.spotify.com/track/4yur1GSBfuS1VADyUYocqd?si=abc')
    ).toEqual({ kind: 'spotify_track', id: '4yur1GSBfuS1VADyUYocqd' });

    expect(
      classifyInput('https://open.spotify.com/playlist/6xGogjn8CDVVl64hMjNVWk?si=123')
    ).toEqual({ kind: 'spotify_playlist', id: '6xGogjn8CDVVl64hMjNVWk' });

    expect(
      classifyInput('https://open.spotify.com/album/1234567890abcdefghijkl')
    ).toEqual({ kind: 'spotify_album', id: '1234567890abcdefghijkl' });
  });

  it('detects YouTube watch, short, and playlist URLs vs plain search queries', () => {
    expect(classifyInput('https://www.youtube.com/watch?v=PqVvrF7pwDQ')).toEqual({
      kind: 'youtube_url',
      url: 'https://www.youtube.com/watch?v=PqVvrF7pwDQ',
    });
    expect(classifyInput('https://youtu.be/PqVvrF7pwDQ?t=12')).toEqual({
      kind: 'youtube_url',
      url: 'https://youtu.be/PqVvrF7pwDQ?t=12',
    });
    expect(classifyInput('Sithira Puthiri Sai Abhyankkar')).toEqual({
      kind: 'search',
    });
  });
});

describe('parseSpotifyEmbedHtml', () => {
  it('parses Spotify embed playlist trackList and normalizes non-breaking spaces', () => {
    const nextData = {
      props: {
        pageProps: {
          state: {
            data: {
              entity: {
                name: 'Vibe',
                visualIdentity: { image: [{ url: 'https://img.scdn.co/cover640.jpg', maxWidth: 640 }] },
                trackList: [
                  { title: 'Katchi Sera', subtitle: 'Sai\u00a0Abhyankkar', duration: 182000 },
                  { title: 'Oorum Blood', subtitle: 'Sai Abhyankkar,\u00a0Paal Dabba', duration: 240000 },
                ],
              },
            },
          },
        },
      },
    };
    const html = `<html><body><script id="__NEXT_DATA__" type="application/json">${JSON.stringify(nextData)}</script></body></html>`;

    const tracks = parseSpotifyEmbedHtml(html);
    expect(tracks).toHaveLength(2);
    expect(tracks[0]).toEqual({
      title: 'Katchi Sera',
      artist: 'Sai Abhyankkar',
      durationSec: 182,
      coverUrl: 'https://img.scdn.co/cover640.jpg',
    });
    expect(tracks[1].artist).toBe('Sai Abhyankkar, Paal Dabba');
  });

  it('parses a single Spotify track embed when trackList is absent', () => {
    const nextData = {
      props: {
        pageProps: {
          state: {
            data: {
              entity: {
                name: 'Pavazha Malli',
                artists: [{ name: 'Sai Abhyankkar' }, { name: 'Shruti Haasan' }],
                duration: 253000,
                visualIdentity: { image: [{ url: 'https://img.scdn.co/pava.jpg', maxWidth: 640 }] },
              },
            },
          },
        },
      },
    };
    const html = `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify(nextData)}</script>`;

    const tracks = parseSpotifyEmbedHtml(html);
    expect(tracks).toEqual([
      {
        title: 'Pavazha Malli',
        artist: 'Sai Abhyankkar, Shruti Haasan',
        durationSec: 253,
        coverUrl: 'https://img.scdn.co/pava.jpg',
      },
    ]);
  });
});

describe('LyricsService', () => {
  it('strips LRC timestamps cleanly for readable Discord embeds', () => {
    expect(stripLrcTimestamps('[00:12.40] Line one\n[00:16.05] Line two')).toBe('Line one\nLine two');
  });

  it('fetches lyrics from Melody /api/lyrics endpoint', async () => {
    const fetchFn = vi.fn(async () => ({
      ok: true,
      async json() {
        return {
          success: true,
          found: true,
          syncedLyrics: '[00:01.00] Hello world\n[00:04.20] Second line',
          plainLyrics: null,
        };
      },
    }));

    const svc = new LyricsService('https://melody-chi-nine.vercel.app', fetchFn as any);
    const res = await svc.fetchLyrics('Starboy', 'The Weeknd');
    expect(res).toEqual({
      lyrics: 'Hello world\nSecond line',
      synced: true,
    });
    expect(fetchFn).toHaveBeenCalledOnce();
  });
});
