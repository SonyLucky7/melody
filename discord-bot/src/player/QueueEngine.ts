import type { LoopMode, QueueSnapshot, Track } from '../types.js';

export class QueueEngine {
  private current: Track | null = null;
  private upcoming: Track[] = [];
  private loopMode: LoopMode = 'off';
  private volume = 100;
  private paused = false;

  enqueue(tracks: Track[]): number {
    this.upcoming.push(...tracks);
    return this.upcoming.length;
  }

  advance(forceSkip = false): Track | null {
    if (this.current && this.loopMode === 'track' && !forceSkip) {
      return this.current;
    }

    if (this.current && this.loopMode === 'queue') {
      this.upcoming.push(this.current);
    }

    const nextTrack = this.upcoming.shift() || null;
    this.current = nextTrack;
    this.paused = false;
    return this.current;
  }

  shuffle(): number {
    for (let i = this.upcoming.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = this.upcoming[i];
      this.upcoming[i] = this.upcoming[j];
      this.upcoming[j] = tmp;
    }
    return this.upcoming.length;
  }

  setLoop(mode: LoopMode): LoopMode {
    this.loopMode = mode;
    return this.loopMode;
  }

  cycleLoop(): LoopMode {
    if (this.loopMode === 'off') this.loopMode = 'track';
    else if (this.loopMode === 'track') this.loopMode = 'queue';
    else this.loopMode = 'off';
    return this.loopMode;
  }

  setVolume(level: number): number {
    this.volume = Math.max(1, Math.min(150, Math.round(level)));
    return this.volume;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
  }

  getCurrent(): Track | null {
    return this.current;
  }

  getUpcoming(): Track[] {
    return this.upcoming;
  }

  getLoop(): LoopMode {
    return this.loopMode;
  }

  getVolume(): number {
    return this.volume;
  }

  isPaused(): boolean {
    return this.paused;
  }

  clear(): void {
    this.current = null;
    this.upcoming = [];
    this.paused = false;
    this.loopMode = 'off';
  }

  snapshot(elapsedSec = 0): QueueSnapshot {
    return {
      current: this.current,
      upcoming: [...this.upcoming],
      loopMode: this.loopMode,
      volume: this.volume,
      paused: this.paused,
      elapsedSec: Math.max(0, Math.floor(elapsedSec)),
    };
  }
}
