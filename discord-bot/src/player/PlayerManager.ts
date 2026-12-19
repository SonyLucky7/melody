import type { Client } from 'discord.js';
import type { MelodyCatalog } from '../db/catalog.js';
import type { FallbackResolver } from '../services/fallbackResolver.js';
import type { TelegramStreamService } from '../services/telegramStream.js';
import { GuildPlayer } from './GuildPlayer.js';

export class PlayerManager {
  private readonly players = new Map<string, GuildPlayer>();

  constructor(
    private readonly client: Client,
    private readonly catalog: MelodyCatalog,
    private readonly telegramStream: TelegramStreamService,
    private readonly fallbackResolver: FallbackResolver,
    private readonly idleDisconnectMs: number
  ) {}

  get activeCount(): number {
    return this.players.size;
  }

  get(guildId: string): GuildPlayer | undefined {
    return this.players.get(guildId);
  }

  getOrCreate(guildId: string): GuildPlayer {
    let player = this.players.get(guildId);
    if (!player) {
      player = new GuildPlayer(guildId, {
        client: this.client,
        catalog: this.catalog,
        telegramStream: this.telegramStream,
        fallbackResolver: this.fallbackResolver,
        idleDisconnectMs: this.idleDisconnectMs,
        onDestroy: (id) => {
          this.players.delete(id);
        },
      });
      this.players.set(guildId, player);
    }
    return player;
  }

  destroy(guildId: string): void {
    const p = this.players.get(guildId);
    if (p) p.destroy();
  }

  destroyAll(): void {
    for (const p of [...this.players.values()]) {
      p.destroy();
    }
    this.players.clear();
  }
}
