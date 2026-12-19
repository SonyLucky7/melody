import { describe, expect, it } from 'vitest';
import { clampOpusBitrate, resolveFfmpegBinary } from '../src/player/audioConfig.js';
import { QueueEngine } from '../src/player/QueueEngine.js';
import { buildNowPlayingPayload, buildQueueEmbed, formatDuration, MELODY_PURPLE } from '../src/ui/embeds.js';
import type { Track } from '../src/types.js';

function makeTrack(id: number, title: string): Track {
  return {
    key: `melody:${id}`,
    source: 'melody',
    songId: id,
    title,
    artist: 'Sai Abhyankkar',
    album: 'Think Indie',
    durationSec: 210,
    coverUrl: 'https://example.com/cover.jpg',
    requestedBy: 'Sony',
    requestedById: 'u1',
  };
}

describe('QueueEngine', () => {
  it('plays tracks in FIFO order when loopMode is off', () => {
    const q = new QueueEngine();
    q.enqueue([makeTrack(1, 'Katchi Sera'), makeTrack(2, 'Aasa Kooda')]);

    expect(q.advance()?.title).toBe('Katchi Sera');
    expect(q.advance()?.title).toBe('Aasa Kooda');
    expect(q.advance()).toBeNull();
  });

  it('replays current track when loopMode is track, unless forceSkip is true', () => {
    const q = new QueueEngine();
    q.enqueue([makeTrack(1, 'Katchi Sera'), makeTrack(2, 'Aasa Kooda')]);

    expect(q.advance()?.title).toBe('Katchi Sera');
    q.setLoop('track');

    // Natural track end replays Katchi Sera
    expect(q.advance(false)?.title).toBe('Katchi Sera');
    // Explicit /skip advances to Aasa Kooda
    expect(q.advance(true)?.title).toBe('Aasa Kooda');
  });

  it('rotates finished tracks to end of queue when loopMode is queue', () => {
    const q = new QueueEngine();
    q.enqueue([makeTrack(1, 'One'), makeTrack(2, 'Two')]);
    q.setLoop('queue');

    expect(q.advance()?.title).toBe('One');
    expect(q.advance()?.title).toBe('Two');
    expect(q.advance()?.title).toBe('One');
  });

  it('cycles loop mode off -> track -> queue -> off', () => {
    const q = new QueueEngine();
    expect(q.cycleLoop()).toBe('track');
    expect(q.cycleLoop()).toBe('queue');
    expect(q.cycleLoop()).toBe('off');
  });

  it('shuffles upcoming tracks without dropping or duplicating items', () => {
    const q = new QueueEngine();
    const tracks = Array.from({ length: 12 }, (_, i) => makeTrack(i + 1, `Track ${i + 1}`));
    q.enqueue(tracks);
    q.advance(); // Track 1 is current, 2..12 upcoming

    q.shuffle();
    const snap = q.snapshot();
    expect(snap.upcoming).toHaveLength(11);
    const keys = snap.upcoming.map((t) => t.key).sort();
    const expectedKeys = tracks.slice(1).map((t) => t.key).sort();
    expect(keys).toEqual(expectedKeys);
  });
});

describe('Melody Purple Embeds', () => {
  it('formats durations cleanly and renders Melody Royal Purple Now Playing payload with 5 buttons', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(185)).toBe('3:05');

    const payload = buildNowPlayingPayload({
      current: makeTrack(891, 'Katchi Sera'),
      upcoming: [makeTrack(896, 'Aasa Kooda')],
      loopMode: 'off',
      volume: 100,
      paused: false,
      elapsedSec: 65,
    });

    const embedJson = payload.embeds[0].toJSON();
    expect(embedJson.color).toBe(MELODY_PURPLE);
    expect(embedJson.title).toContain('Katchi Sera');

    const rowJson = payload.components[0].toJSON() as any;
    expect(rowJson.components).toHaveLength(5);
    expect(rowJson.components.map((b: any) => b.custom_id)).toEqual([
      'melody_ctrl:toggle',
      'melody_ctrl:skip',
      'melody_ctrl:loop',
      'melody_ctrl:shuffle',
      'melody_ctrl:stop',
    ]);
  });

  it('renders paginated queue embed cleanly', () => {
    const embed = buildQueueEmbed(
      {
        current: makeTrack(1, 'Katchi Sera'),
        upcoming: [makeTrack(2, 'Aasa Kooda'), makeTrack(3, 'Sithira Puthiri')],
        loopMode: 'queue',
        volume: 100,
        paused: false,
        elapsedSec: 30,
      },
      1
    );
    const json = embed.toJSON();
    expect(json.color).toBe(MELODY_PURPLE);
    expect(json.description).toContain('Aasa Kooda');
    expect(json.description).toContain('Sithira Puthiri');
  });
});

describe('HD Opus Audio Config', () => {
  it('clamps Discord voice channel bitrate cleanly between 64k and 384k with 96k default', () => {
    expect(clampOpusBitrate(undefined)).toBe(96_000);
    expect(clampOpusBitrate(32_000)).toBe(64_000);
    expect(clampOpusBitrate(96_000)).toBe(96_000);
    expect(clampOpusBitrate(256_000)).toBe(256_000);
    expect(clampOpusBitrate(512_000)).toBe(384_000);
  });

  it('prefers explicit ffmpeg-static path when file exists and falls back to system ffmpeg', () => {
    expect(resolveFfmpegBinary('/app/node_modules/ffmpeg-static/ffmpeg', () => true)).toBe(
      '/app/node_modules/ffmpeg-static/ffmpeg'
    );
    expect(resolveFfmpegBinary('/missing/ffmpeg', () => false)).toBe('ffmpeg');
    expect(resolveFfmpegBinary(null)).toBe('ffmpeg');
    expect(resolveFfmpegBinary('')).toBe('ffmpeg');
  });
});
