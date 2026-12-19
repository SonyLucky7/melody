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
  streamHint?: string;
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
