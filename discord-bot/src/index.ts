import 'dotenv/config';
import http from 'http';
import { ActivityType, Client, Events, GatewayIntentBits } from 'discord.js';
import { loadConfig } from './config.js';
import { createDbPool, MelodyCatalog } from './db/catalog.js';
import { PlayerManager } from './player/PlayerManager.js';
import { FallbackResolver } from './services/fallbackResolver.js';
import { LyricsService } from './services/lyrics.js';
import { TelegramStreamService } from './services/telegramStream.js';
import { handleAutocomplete, handleControlButton, handleSlashCommand } from './commands/handlers.js';

async function main(): Promise<void> {
  const config = loadConfig();
  const dbPool = createDbPool(config.databaseUrl);
  const catalog = new MelodyCatalog(dbPool, config.melodyApiUrl);

  const telegramStream = new TelegramStreamService(config.telegramBotTokens, {
    onCacheUpdate: (songId, filePath, botIndex) =>
      catalog.updateTelegramPathCache(songId, filePath, botIndex),
  });
  const fallbackResolver = new FallbackResolver(config.ytCookiesFile);
  const lyricsService = new LyricsService(config.melodyApiUrl);

  // Zero privileged intents required!
  const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates],
  });

  const players = new PlayerManager(
    client,
    catalog,
    telegramStream,
    fallbackResolver,
    config.idleDisconnectMs
  );

  const deps = { catalog, fallbackResolver, lyricsService, players };

  // Preload live catalog autocomplete index from Neon PostgreSQL
  try {
    const count = await catalog.refreshIndex();
    console.log(`[Melody Bot] Loaded ${count} songs from Neon PostgreSQL (${config.telegramBotTokens.length} Telegram bots active)`);
  } catch (err: any) {
    console.error('[Melody Bot] Initial catalog preload warning:', err?.message || err);
  }

  // Refresh catalog index periodically so newly uploaded songs appear in autocomplete automatically
  const refreshInterval = setInterval(() => {
    void catalog.refreshIndex().catch(() => {});
  }, 5 * 60 * 1000);
  refreshInterval.unref();

  client.once(Events.ClientReady, (readyClient) => {
    console.log(`[Melody Bot] Online as ${readyClient.user.tag} in ${readyClient.guilds.cache.size} server(s)!`);
    readyClient.user.setActivity('Melody Studio • /play', { type: ActivityType.Listening });
    // Clear any ghost voice session left on Discord edge from a hard restart
    for (const [, guild] of readyClient.guilds.cache) {
      if (guild.members.me?.voice.channelId) {
        console.log(`[Melody Bot] Clearing stale voice session in guild ${guild.name}...`);
        guild.shard.send({
          op: 4,
          d: { guild_id: guild.id, channel_id: null, self_mute: false, self_deaf: true },
        });
      }
    }
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    try {
      if (interaction.isAutocomplete()) {
        await handleAutocomplete(interaction, deps);
      } else if (interaction.isChatInputCommand()) {
        await handleSlashCommand(interaction, deps);
      } else if (interaction.isButton()) {
        await handleControlButton(interaction, deps);
      }
    } catch (err) {
      console.error('[Melody Bot] Interaction error:', err);
    }
  });

  // Auto-leave when all humans leave the voice channel
  client.on(Events.VoiceStateUpdate, (oldState, newState) => {
    const guildId = oldState.guild.id || newState.guild.id;
    const player = players.get(guildId);
    if (!player || !player.currentVoiceChannelId) return;

    const botChannel = (oldState.guild || newState.guild).channels.cache.get(
      player.currentVoiceChannelId
    );
    if (!botChannel || !botChannel.isVoiceBased()) return;

    const humanCount = botChannel.members.filter((m) => !m.user.bot).size;
    if (humanCount === 0) {
      player.handleEmptyVoiceChannel();
    } else {
      player.handleHumanRejoinedVoice();
    }
  });

  // Lightweight HTTP /health endpoint for GCP / Docker / uptime checks
  const startedAt = Date.now();
  const healthServer = http.createServer((req, res) => {
    if (req.url === '/health' || req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          ok: true,
          botReady: client.isReady(),
          botTag: client.user?.tag || null,
          guilds: client.guilds.cache.size,
          activeVoiceSessions: players.activeCount,
          catalogCount: catalog.cachedSongCount,
          telegramBots: config.telegramBotTokens.length,
          uptimeSec: Math.floor((Date.now() - startedAt) / 1000),
          memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
        })
      );
      return;
    }
    res.writeHead(404);
    res.end('Not Found');
  });

  healthServer.listen(config.port, '0.0.0.0', () => {
    console.log(`[Melody Bot] Health server listening on :${config.port}/health`);
  });

  const shutdown = async (signal: string) => {
    console.log(`[Melody Bot] Received ${signal}, shutting down cleanly...`);
    clearInterval(refreshInterval);
    players.destroyAll();
    healthServer.close();
    client.destroy();
    await dbPool.end().catch(() => {});
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('unhandledRejection', (err) => {
    console.error('[Melody Bot] Unhandled rejection:', err);
  });
  process.on('uncaughtException', (err) => {
    console.error('[Melody Bot] Uncaught exception:', err);
  });

  await client.login(config.discordToken);
}

main().catch((err) => {
  console.error('[Melody Bot Fatal]', err);
  process.exit(1);
});
