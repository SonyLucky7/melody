import {
  type AutocompleteInteraction,
  type ButtonInteraction,
  type ChatInputCommandInteraction,
  type GuildMember,
  MessageFlags,
  PermissionsBitField,
} from 'discord.js';
import type { MelodyCatalog } from '../db/catalog.js';
import type { PlayerManager } from '../player/PlayerManager.js';
import { classifyInput, type FallbackResolver } from '../services/fallbackResolver.js';
import type { LyricsService } from '../services/lyrics.js';
import type { LoopMode, Track } from '../types.js';
import {
  buildErrorEmbed,
  buildInfoEmbed,
  buildLyricsEmbed,
  buildNowPlayingPayload,
  buildQueueEmbed,
  formatDuration,
} from '../ui/embeds.js';
import { parseMelodyAutocompleteValue } from './definitions.js';

export interface HandlerDeps {
  catalog: MelodyCatalog;
  fallbackResolver: FallbackResolver;
  lyricsService: LyricsService;
  players: PlayerManager;
}

function getMemberVoiceChannel(member: GuildMember | null) {
  return member?.voice?.channel || null;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function handleAutocomplete(
  interaction: AutocompleteInteraction,
  deps: HandlerDeps
): Promise<void> {
  const focused = interaction.options.getFocused(true);
  await deps.catalog.ensureIndexFresh().catch(() => {});

  if (interaction.commandName === 'play' && focused.name === 'query') {
    const matches = deps.catalog.autocompleteSongs(String(focused.value || ''), 25);
    await interaction.respond(
      matches.map((m) => ({ name: m.label, value: `melody:${m.id}` }))
    );
    return;
  }

  if (interaction.commandName === 'playlist' && focused.name === 'name') {
    const matches = deps.catalog.autocompletePlaylists(String(focused.value || ''), 25);
    await interaction.respond(
      matches.map((m) => ({ name: m.label, value: `melody:${m.id}` }))
    );
    return;
  }

  await interaction.respond([]);
}

export async function handleSlashCommand(
  interaction: ChatInputCommandInteraction,
  deps: HandlerDeps
): Promise<void> {
  if (!interaction.inCachedGuild()) {
    await interaction.reply({
      embeds: [buildErrorEmbed('Melody music commands can only be used inside a Discord server.')],
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const guildId = interaction.guildId;
  const member = interaction.member;
  const userVoice =
    interaction.guild.voiceStates.cache.get(interaction.user.id)?.channel ||
    getMemberVoiceChannel(member);
  let existingPlayer = deps.players.get(guildId);
  if (existingPlayer && !existingPlayer.isReady()) {
    existingPlayer.destroy();
    existingPlayer = undefined;
  }

  const ensureSameVoice = async (): Promise<boolean> => {
    if (!userVoice) {
      await interaction.reply({
        embeds: [buildErrorEmbed('Join a voice channel first to control Melody.')],
        flags: MessageFlags.Ephemeral,
      });
      return false;
    }
    if (
      existingPlayer &&
      existingPlayer.isReady() &&
      existingPlayer.currentVoiceChannelId &&
      existingPlayer.currentVoiceChannelId !== userVoice.id
    ) {
      await interaction.reply({
        embeds: [buildErrorEmbed(`I'm currently playing in <#${existingPlayer.currentVoiceChannelId}>. Join that channel to control playback.`)],
        flags: MessageFlags.Ephemeral,
      });
      return false;
    }
    return true;
  };

  switch (interaction.commandName) {
    case 'play': {
      if (!(await ensureSameVoice()) || !userVoice) return;

      const botMember = interaction.guild.members.me;
      const perms = botMember ? userVoice.permissionsFor(botMember) : null;
      if (
        perms &&
        (!perms.has(PermissionsBitField.Flags.Connect) || !perms.has(PermissionsBitField.Flags.Speak))
      ) {
        await interaction.reply({
          embeds: [buildErrorEmbed('I need **Connect** and **Speak** permissions in your voice channel.')],
          flags: MessageFlags.Ephemeral,
        });
        return;
      }

      await interaction.deferReply();
      const rawQuery = interaction.options.getString('query', true).trim();
      const requester = member.displayName || interaction.user.username;
      const requesterId = interaction.user.id;

      try {
        let tracks: Track[] = [];
        const directId = parseMelodyAutocompleteValue(rawQuery);

        if (directId !== null) {
          const song = await deps.catalog.getSongById(directId);
          if (song) tracks = [deps.catalog.toTrack(song, requester, requesterId)];
        } else {
          const classified = classifyInput(rawQuery);
          if (classified.kind === 'search') {
            // Melody DB first!
            const hits = await deps.catalog.searchSongs(rawQuery, 1);
            if (hits.length > 0) {
              tracks = [deps.catalog.toTrack(hits[0], requester, requesterId)];
            } else {
              tracks = await deps.fallbackResolver.resolveQuery(
                rawQuery,
                requester,
                requesterId,
                deps.catalog
              );
            }
          } else {
            tracks = await deps.fallbackResolver.resolveQuery(
              rawQuery,
              requester,
              requesterId,
              deps.catalog
            );
          }
        }

        if (tracks.length === 0) {
          await interaction.editReply({
            embeds: [buildErrorEmbed(`Couldn't find any playable audio for **${rawQuery}**.`)],
          });
          return;
        }

        const player = deps.players.getOrCreate(guildId);
        player.setTextChannel(interaction.channelId);
        await player.connect(userVoice.id, interaction.guild.voiceAdapterCreator, userVoice.bitrate);
        const { startedImmediately, queuedCount } = await player.enqueueAndPlay(tracks, {
          suppressFirstCard: true,
        });

        if (startedImmediately) {
          await interaction.editReply(buildNowPlayingPayload(player.getSnapshot()));
        } else if (queuedCount === 1) {
          const t = tracks[0];
          const srcLabel = t.source === 'melody' ? 'Melody Studio (Telegram)' : 'YouTube Fallback';
          await interaction.editReply({
            embeds: [
              buildInfoEmbed(
                'Added to Queue',
                `**${t.title}** — *${t.artist}* \`[${formatDuration(t.durationSec)}]\`\nSource: ${srcLabel}`,
                t.coverUrl
              ),
            ],
          });
        } else {
          await interaction.editReply({
            embeds: [
              buildInfoEmbed(
                'Playlist Queued',
                `Added **${queuedCount} tracks** to the queue! First up: **${tracks[0].title}** — *${tracks[0].artist}*`,
                tracks[0].coverUrl
              ),
            ],
          });
        }
      } catch (err: any) {
        console.error('[Command /play Error]', err);
        await interaction.editReply({
          embeds: [buildErrorEmbed(`Failed to play track: ${String(err?.message || err).slice(0, 180)}`)],
        });
      }
      return;
    }

    case 'playlist': {
      if (!(await ensureSameVoice()) || !userVoice) return;
      await interaction.deferReply();

      const rawName = interaction.options.getString('name', true).trim();
      const shouldShuffle = interaction.options.getBoolean('shuffle') || false;
      const requester = member.displayName || interaction.user.username;
      const requesterId = interaction.user.id;

      try {
        const directId = parseMelodyAutocompleteValue(rawName);
        const summary =
          directId !== null
            ? { id: directId }
            : await deps.catalog.findPlaylistByNameOrId(rawName);

        if (!summary) {
          await interaction.editReply({
            embeds: [buildErrorEmbed(`No Melody playlist found matching **${rawName}**.`)],
          });
          return;
        }

        const loaded = await deps.catalog.getPlaylistSongs(summary.id);
        if (!loaded || loaded.songs.length === 0) {
          await interaction.editReply({
            embeds: [buildErrorEmbed('That playlist currently has no songs.')],
          });
          return;
        }

        let tracks = loaded.songs.map((s) => deps.catalog.toTrack(s, requester, requesterId));
        if (shouldShuffle) tracks = shuffleArray(tracks);

        const player = deps.players.getOrCreate(guildId);
        player.setTextChannel(interaction.channelId);
        await player.connect(userVoice.id, interaction.guild.voiceAdapterCreator, userVoice.bitrate);
        const { startedImmediately } = await player.enqueueAndPlay(tracks, {
          suppressFirstCard: true,
        });

        if (startedImmediately) {
          await interaction.editReply(buildNowPlayingPayload(player.getSnapshot()));
        } else {
          await interaction.editReply({
            embeds: [
              buildInfoEmbed(
                `Queued Playlist: ${loaded.playlist.name}`,
                `Added **${tracks.length} songs**${shouldShuffle ? ' (shuffled)' : ''} from Melody's live library.\n${loaded.playlist.description}`,
                loaded.playlist.coverUrl
              ),
            ],
          });
        }
      } catch (err: any) {
        console.error('[Command /playlist Error]', err);
        await interaction.editReply({
          embeds: [buildErrorEmbed(`Failed to load playlist: ${String(err?.message || err).slice(0, 180)}`)],
        });
      }
      return;
    }

    case 'queue': {
      if (!existingPlayer || !existingPlayer.queue.getCurrent()) {
        await interaction.reply({
          embeds: [buildInfoEmbed('Queue is Empty', 'Use `/play` or `/playlist` to queue Melody tracks.')],
          flags: MessageFlags.Ephemeral,
        });
        return;
      }
      const page = interaction.options.getInteger('page') || 1;
      await interaction.reply({ embeds: [buildQueueEmbed(existingPlayer.getSnapshot(), page)] });
      return;
    }

    case 'nowplaying': {
      if (!existingPlayer || !existingPlayer.queue.getCurrent()) {
        await interaction.reply({
          embeds: [buildInfoEmbed('Nothing Playing', 'Use `/play` or `/playlist` to start music.')],
          flags: MessageFlags.Ephemeral,
        });
        return;
      }
      await interaction.reply(buildNowPlayingPayload(existingPlayer.getSnapshot()));
      return;
    }

    case 'lyrics': {
      await interaction.deferReply();
      const customQuery = interaction.options.getString('query')?.trim();
      let title = '';
      let artist = '';
      let coverUrl: string | null = null;

      if (customQuery) {
        const parts = customQuery.split(/\s*[-–—]\s*/);
        title = parts[0] || customQuery;
        artist = parts[1] || '';
      } else {
        const cur = existingPlayer?.queue.getCurrent();
        if (!cur) {
          await interaction.editReply({
            embeds: [buildErrorEmbed('Nothing is playing right now — pass a `query` to search lyrics directly.')],
          });
          return;
        }
        title = cur.title;
        artist = cur.artist;
        coverUrl = cur.coverUrl || null;
      }

      const result = await deps.lyricsService.fetchLyrics(title, artist);
      if (!result) {
        await interaction.editReply({
          embeds: [buildErrorEmbed(`Couldn't find lyrics for **${title}**${artist ? ` by *${artist}*` : ''}.`)],
        });
        return;
      }
      await interaction.editReply({
        embeds: [buildLyricsEmbed(title, artist || 'Unknown Artist', result.lyrics, coverUrl)],
      });
      return;
    }

    case 'pause': {
      if (!(await ensureSameVoice())) return;
      if (!existingPlayer || !existingPlayer.queue.getCurrent()) {
        await interaction.reply({ embeds: [buildErrorEmbed('Nothing is currently playing.')], flags: MessageFlags.Ephemeral });
        return;
      }
      existingPlayer.pause();
      await interaction.reply({ embeds: [buildInfoEmbed('Paused', `Paused **${existingPlayer.queue.getCurrent()?.title}**.`)] });
      return;
    }

    case 'resume': {
      if (!(await ensureSameVoice())) return;
      if (!existingPlayer || !existingPlayer.queue.getCurrent()) {
        await interaction.reply({ embeds: [buildErrorEmbed('Nothing is currently paused.')], flags: MessageFlags.Ephemeral });
        return;
      }
      existingPlayer.resume();
      await interaction.reply({ embeds: [buildInfoEmbed('Resumed', `Resumed **${existingPlayer.queue.getCurrent()?.title}**.`)] });
      return;
    }

    case 'skip': {
      if (!(await ensureSameVoice())) return;
      if (!existingPlayer || !existingPlayer.queue.getCurrent()) {
        await interaction.reply({ embeds: [buildErrorEmbed('Nothing to skip.')], flags: MessageFlags.Ephemeral });
        return;
      }
      const skipped = await existingPlayer.skip();
      await interaction.reply({
        embeds: [buildInfoEmbed('Skipped', `Skipped **${skipped?.title || 'current track'}**.`)],
      });
      return;
    }

    case 'stop': {
      if (!(await ensureSameVoice())) return;
      if (!existingPlayer) {
        await interaction.reply({ embeds: [buildErrorEmbed('Not connected to a voice channel.')], flags: MessageFlags.Ephemeral });
        return;
      }
      existingPlayer.stop();
      await interaction.reply({
        embeds: [buildInfoEmbed('Stopped', 'Cleared the queue and disconnected from voice.')],
      });
      return;
    }

    case 'shuffle': {
      if (!(await ensureSameVoice())) return;
      if (!existingPlayer || existingPlayer.queue.getUpcoming().length < 2) {
        await interaction.reply({
          embeds: [buildErrorEmbed('Need at least 2 upcoming songs in queue to shuffle.')],
          flags: MessageFlags.Ephemeral,
        });
        return;
      }
      const count = existingPlayer.shuffle();
      await interaction.reply({ embeds: [buildInfoEmbed('Shuffled', `Shuffled **${count}** upcoming songs.`)] });
      return;
    }

    case 'loop': {
      if (!(await ensureSameVoice())) return;
      if (!existingPlayer) {
        await interaction.reply({ embeds: [buildErrorEmbed('Start playing music first.')], flags: MessageFlags.Ephemeral });
        return;
      }
      const mode = interaction.options.getString('mode', true) as LoopMode;
      existingPlayer.setLoop(mode);
      await interaction.reply({ embeds: [buildInfoEmbed('Loop Mode Updated', `Repeat mode set to **${mode.toUpperCase()}**.`)] });
      return;
    }

    case 'volume': {
      if (!(await ensureSameVoice())) return;
      if (!existingPlayer) {
        await interaction.reply({ embeds: [buildErrorEmbed('Start playing music first.')], flags: MessageFlags.Ephemeral });
        return;
      }
      const level = interaction.options.getInteger('level', true);
      const applied = existingPlayer.setVolume(level);
      await interaction.reply({ embeds: [buildInfoEmbed('Volume Updated', `Playback volume set to **${applied}%**.`)] });
      return;
    }
  }
}

export async function handleControlButton(
  interaction: ButtonInteraction,
  deps: HandlerDeps
): Promise<void> {
  if (!interaction.customId.startsWith('melody_ctrl:')) return;
  if (!interaction.inCachedGuild()) return;

  const player = deps.players.get(interaction.guildId);
  if (!player || !player.queue.getCurrent()) {
    await interaction.reply({
      embeds: [buildErrorEmbed('No active Melody session in this server.')],
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const userVoice = getMemberVoiceChannel(interaction.member);
  if (!userVoice || (player.currentVoiceChannelId && userVoice.id !== player.currentVoiceChannelId)) {
    await interaction.reply({
      embeds: [buildErrorEmbed('Join the same voice channel as Melody to use playback buttons.')],
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const action = interaction.customId.split(':')[1];
  switch (action) {
    case 'toggle': {
      player.togglePause();
      await interaction.update(buildNowPlayingPayload(player.getSnapshot()));
      return;
    }
    case 'skip': {
      await interaction.deferUpdate();
      await player.skip();
      return;
    }
    case 'loop': {
      player.cycleLoop();
      await interaction.update(buildNowPlayingPayload(player.getSnapshot()));
      return;
    }
    case 'shuffle': {
      const n = player.shuffle();
      await interaction.update(buildNowPlayingPayload(player.getSnapshot()));
      await interaction.followUp({
        embeds: [buildInfoEmbed('Queue Shuffled', n >= 2 ? `Shuffled **${n}** upcoming tracks.` : 'Not enough upcoming tracks to shuffle.')],
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    case 'stop': {
      player.stop();
      await interaction.update({
        embeds: [buildInfoEmbed('Stopped', 'Playback stopped and disconnected from voice.')],
        components: [],
      });
      return;
    }
  }
}
