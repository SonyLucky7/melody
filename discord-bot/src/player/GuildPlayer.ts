import {
  AudioPlayer,
  AudioPlayerStatus,
  AudioResource,
  createAudioPlayer,
  createAudioResource,
  entersState,
  joinVoiceChannel,
  NoSubscriberBehavior,
  StreamType,
  VoiceConnection,
  VoiceConnectionStatus,
} from '@discordjs/voice';
import { spawn, type ChildProcess } from 'child_process';
import type { DiscordGatewayAdapterCreator } from '@discordjs/voice';
import type { Client, TextBasedChannel } from 'discord.js';
import type { MelodyCatalog } from '../db/catalog.js';
import type { FallbackResolver } from '../services/fallbackResolver.js';
import type { TelegramStreamService } from '../services/telegramStream.js';
import type { LoopMode, QueueSnapshot, Track } from '../types.js';
import { buildErrorEmbed, buildInfoEmbed, buildNowPlayingPayload } from '../ui/embeds.js';
import { clampOpusBitrate, resolveFfmpegBinary } from './audioConfig.js';
import { QueueEngine } from './QueueEngine.js';

export interface GuildPlayerDeps {
  client: Client;
  catalog: MelodyCatalog;
  telegramStream: TelegramStreamService;
  fallbackResolver: FallbackResolver;
  idleDisconnectMs: number;
  onDestroy: (guildId: string) => void;
}

export class GuildPlayer {
  readonly queue = new QueueEngine();
  private readonly audioPlayer: AudioPlayer;
  private connection: VoiceConnection | null = null;
  private currentResource: AudioResource | null = null;
  private activeFfmpeg: ChildProcess | null = null;
  private activeUpstreamCleanup: (() => void) | null = null;
  private idleTimer: NodeJS.Timeout | null = null;
  private playToken = 0;
  private consecutiveErrors = 0;
  private suppressIdleAdvance = false;
  private destroyed = false;
  private textChannelId: string | null = null;
  private voiceChannelId: string | null = null;
  private channelBitrate = 96_000;
  private lastNowPlayingMessageId: string | null = null;

  constructor(
    readonly guildId: string,
    private readonly deps: GuildPlayerDeps
  ) {
    this.audioPlayer = createAudioPlayer({
      behaviors: { noSubscriber: NoSubscriberBehavior.Pause },
    });

    this.audioPlayer.on('stateChange', (oldState, newState) => {
      console.log(`[GuildPlayer ${this.guildId}] Audio: ${oldState.status} -> ${newState.status}`);
    });

    this.audioPlayer.on(AudioPlayerStatus.Idle, () => {
      if (this.destroyed || this.suppressIdleAdvance) return;
      this.cleanupActiveStream();
      void this.playNext(false);
    });

    this.audioPlayer.on('error', (err) => {
      console.error(`[GuildPlayer ${this.guildId}] AudioPlayer error:`, err.message);
      this.cleanupActiveStream();
      this.consecutiveErrors++;
      if (this.consecutiveErrors >= 3) {
        void this.sendChannelNotice(
          buildErrorEmbed('Stopped playback after 3 consecutive stream errors. Please try `/play` again.')
        );
        this.queue.clear();
        this.scheduleIdleDisconnect();
        return;
      }
      void this.playNext(true);
    });
  }

  get currentVoiceChannelId(): string | null {
    return this.voiceChannelId;
  }

  isReady(): boolean {
    return !this.destroyed && this.connection?.state.status === VoiceConnectionStatus.Ready;
  }

  setTextChannel(channelId: string): void {
    this.textChannelId = channelId;
  }

  async connect(
    voiceChannelId: string,
    adapterCreator: DiscordGatewayAdapterCreator,
    channelBitrate?: number | null
  ): Promise<void> {
    this.channelBitrate = clampOpusBitrate(channelBitrate);
    if (
      this.connection &&
      this.voiceChannelId === voiceChannelId &&
      this.connection.state.status === VoiceConnectionStatus.Ready
    ) {
      return;
    }

    if (this.connection && this.connection.state.status !== VoiceConnectionStatus.Destroyed) {
      try {
        this.connection.destroy();
      } catch {}
      this.connection = null;
    }

    this.voiceChannelId = voiceChannelId;
    const conn = joinVoiceChannel({
      channelId: voiceChannelId,
      guildId: this.guildId,
      adapterCreator,
      selfDeaf: true,
    });
    this.connection = conn;

    conn.on('error', (err) => {
      console.error(`[GuildPlayer ${this.guildId}] VoiceConnection error:`, err.message);
    });

    conn.on('stateChange', (oldState, newState) => {
      console.log(`[GuildPlayer ${this.guildId}] Voice: ${oldState.status} -> ${newState.status}`);
    });

    conn.on(VoiceConnectionStatus.Disconnected, async () => {
      try {
        await Promise.race([
          entersState(conn, VoiceConnectionStatus.Signalling, 5_000),
          entersState(conn, VoiceConnectionStatus.Connecting, 5_000),
        ]);
      } catch {
        if (!this.destroyed) {
          this.destroy();
        }
      }
    });

    conn.on(VoiceConnectionStatus.Destroyed, () => {
      if (!this.destroyed && this.connection === conn) {
        this.destroy();
      }
    });

    try {
      try {
        await entersState(conn, VoiceConnectionStatus.Ready, 12_000);
      } catch {
        // Retry once with rejoin() in case Discord held a stale voice session after a bot restart
        console.warn(`[GuildPlayer ${this.guildId}] Voice handshake timed out in state=${conn.state.status}; retrying rejoin...`);
        conn.rejoin({ channelId: voiceChannelId, selfDeaf: true, selfMute: false });
        await entersState(conn, VoiceConnectionStatus.Ready, 12_000);
      }
      conn.subscribe(this.audioPlayer);
    } catch (err) {
      try {
        if (conn.state.status !== VoiceConnectionStatus.Destroyed) conn.destroy();
      } catch {}
      this.connection = null;
      this.voiceChannelId = null;
      this.destroy();
      throw new Error('Could not connect to the voice channel in time. Please try `/play` again.');
    }
  }

  async enqueueAndPlay(
    tracks: Track[],
    options: { suppressFirstCard?: boolean } = {}
  ): Promise<{ startedImmediately: boolean; queuedCount: number }> {
    this.clearIdleTimer();
    this.queue.enqueue(tracks);
    if (!this.queue.getCurrent() && this.audioPlayer.state.status === AudioPlayerStatus.Idle) {
      await this.playNext(false, options.suppressFirstCard);
      return { startedImmediately: true, queuedCount: tracks.length };
    }
    return { startedImmediately: false, queuedCount: tracks.length };
  }

  async playNext(forceSkip: boolean, suppressCard = false): Promise<void> {
    if (this.destroyed) return;
    const token = ++this.playToken;
    this.cleanupActiveStream();

    const track = this.queue.advance(forceSkip);
    if (!track) {
      this.currentResource = null;
      this.scheduleIdleDisconnect();
      return;
    }

    this.clearIdleTimer();

    try {
      let upstream: { stream: NodeJS.ReadableStream; cleanup: () => void };

      if (track.source === 'melody' && track.songId) {
        const songRow = await this.deps.catalog.getSongById(track.songId);
        if (!songRow) throw new Error(`Melody song #${track.songId} not found in database.`);
        upstream = await this.deps.telegramStream.openAudioStream(songRow);
      } else {
        const hint = track.streamHint || `ytsearch1:${track.title} ${track.artist} official audio`;
        upstream = this.deps.fallbackResolver.spawnYtDlpStream(hint);
      }

      if (token !== this.playToken || this.destroyed) {
        upstream.cleanup();
        return;
      }

      const ffmpegBin = resolveFfmpegBinary();
      const ffmpeg = spawn(
        ffmpegBin,
        [
          '-loglevel',
          'error',
          '-i',
          'pipe:0',
          '-analyzeduration',
          '0',
          '-f',
          's16le',
          '-ar',
          '48000',
          '-ac',
          '2',
          'pipe:1',
        ],
        { stdio: ['pipe', 'pipe', 'ignore'] }
      );

      this.activeUpstreamCleanup = upstream.cleanup;
      this.activeFfmpeg = ffmpeg;

      // Guard pipe errors cleanly so fast skips never crash Node with EPIPE
      ffmpeg.stdin.on('error', () => {});
      ffmpeg.stdout.on('error', () => {});
      ffmpeg.on('error', (err) => {
        console.error(`[GuildPlayer ${this.guildId}] FFmpeg spawn error:`, err.message);
      });
      upstream.stream.on('error', () => {
        try {
          ffmpeg.stdin.end();
        } catch {}
      });

      upstream.stream.pipe(ffmpeg.stdin);

      const resource = createAudioResource(ffmpeg.stdout, {
        inputType: StreamType.Raw,
        inlineVolume: true,
      });
      try {
        resource.encoder?.setBitrate(this.channelBitrate);
        resource.encoder?.setFEC(true);
        resource.encoder?.setPLP(0.05);
      } catch {}
      resource.volume?.setVolume(this.queue.getVolume() / 100);
      this.currentResource = resource;
      this.consecutiveErrors = 0;

      this.audioPlayer.play(resource);
      if (!suppressCard) {
        await this.postNowPlayingCard();
      }
    } catch (err: any) {
      console.error(`[GuildPlayer ${this.guildId}] Failed to start "${track.title}":`, err?.message || err);
      this.cleanupActiveStream();
      this.consecutiveErrors++;
      await this.sendChannelNotice(
        buildErrorEmbed(`Skipped **${track.title}** — stream unavailable (${String(err?.message || 'error').slice(0, 100)}).`)
      );
      if (this.consecutiveErrors < 3 && !this.destroyed && token === this.playToken) {
        void this.playNext(true);
      } else {
        this.queue.clear();
        this.scheduleIdleDisconnect();
      }
    }
  }

  togglePause(): boolean {
    if (this.audioPlayer.state.status === AudioPlayerStatus.Paused) {
      this.audioPlayer.unpause();
      this.queue.setPaused(false);
      return false;
    }
    this.audioPlayer.pause(true);
    this.queue.setPaused(true);
    return true;
  }

  pause(): boolean {
    if (this.audioPlayer.state.status !== AudioPlayerStatus.Playing) return false;
    this.audioPlayer.pause(true);
    this.queue.setPaused(true);
    return true;
  }

  resume(): boolean {
    if (this.audioPlayer.state.status !== AudioPlayerStatus.Paused) return false;
    this.audioPlayer.unpause();
    this.queue.setPaused(false);
    return true;
  }

  async skip(): Promise<Track | null> {
    const skipped = this.queue.getCurrent();
    if (!skipped) return null;
    this.suppressIdleAdvance = true;
    this.cleanupActiveStream();
    this.audioPlayer.stop(true);
    this.suppressIdleAdvance = false;
    await this.playNext(true);
    return skipped;
  }

  setVolume(level: number): number {
    const clamped = this.queue.setVolume(level);
    this.currentResource?.volume?.setVolume(clamped / 100);
    return clamped;
  }

  setLoop(mode: LoopMode): LoopMode {
    return this.queue.setLoop(mode);
  }

  cycleLoop(): LoopMode {
    return this.queue.cycleLoop();
  }

  shuffle(): number {
    return this.queue.shuffle();
  }

  getSnapshot(): QueueSnapshot {
    const elapsedSec = this.currentResource ? Math.floor(this.currentResource.playbackDuration / 1000) : 0;
    return this.queue.snapshot(elapsedSec);
  }

  handleEmptyVoiceChannel(): void {
    this.scheduleIdleDisconnect();
  }

  handleHumanRejoinedVoice(): void {
    if (this.queue.getCurrent()) {
      this.clearIdleTimer();
    }
  }

  stop(): void {
    this.playToken++;
    this.suppressIdleAdvance = true;
    this.queue.clear();
    this.cleanupActiveStream();
    this.audioPlayer.stop(true);
    this.destroy();
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.suppressIdleAdvance = true;
    this.playToken++;
    this.clearIdleTimer();
    this.cleanupActiveStream();
    this.queue.clear();
    try {
      this.audioPlayer.stop(true);
    } catch {}
    try {
      if (this.connection && this.connection.state.status !== VoiceConnectionStatus.Destroyed) {
        this.connection.destroy();
      }
    } catch {}
    this.connection = null;
    this.voiceChannelId = null;
    this.deps.onDestroy(this.guildId);
  }

  private cleanupActiveStream(): void {
    if (this.activeUpstreamCleanup) {
      try {
        this.activeUpstreamCleanup();
      } catch {}
      this.activeUpstreamCleanup = null;
    }
    if (this.activeFfmpeg) {
      try {
        this.activeFfmpeg.stdin?.end();
      } catch {}
      try {
        if (!this.activeFfmpeg.killed) this.activeFfmpeg.kill('SIGKILL');
      } catch {}
      this.activeFfmpeg = null;
    }
  }

  private scheduleIdleDisconnect(): void {
    this.clearIdleTimer();
    this.idleTimer = setTimeout(() => {
      if (this.destroyed) return;
      void this.sendChannelNotice(
        buildInfoEmbed('Disconnected (Idle)', 'Left the voice channel after inactivity to save resources.')
      );
      this.destroy();
    }, this.deps.idleDisconnectMs);
  }

  private clearIdleTimer(): void {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
  }

  private async getTextChannel(): Promise<TextBasedChannel | null> {
    if (!this.textChannelId) return null;
    try {
      const ch = await this.deps.client.channels.fetch(this.textChannelId);
      if (ch && ch.isTextBased() && 'send' in ch) return ch;
    } catch {}
    return null;
  }

  private async postNowPlayingCard(): Promise<void> {
    const ch = await this.getTextChannel();
    if (!ch || !('send' in ch)) return;
    try {
      // Remove buttons from previous Now Playing card to avoid stale controls
      if (this.lastNowPlayingMessageId) {
        try {
          const prev = await ch.messages.fetch(this.lastNowPlayingMessageId);
          await prev.edit({ components: [] }).catch(() => {});
        } catch {}
      }
      const payload = buildNowPlayingPayload(this.getSnapshot());
      const sent = await ch.send(payload);
      this.lastNowPlayingMessageId = sent.id;
    } catch (err: any) {
      console.warn(`[GuildPlayer ${this.guildId}] Could not post Now Playing card:`, err?.message || err);
    }
  }

  private async sendChannelNotice(embed: ReturnType<typeof buildInfoEmbed>): Promise<void> {
    const ch = await this.getTextChannel();
    if (!ch || !('send' in ch)) return;
    try {
      await ch.send({ embeds: [embed] });
    } catch {}
  }
}
