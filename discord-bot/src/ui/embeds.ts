import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js';
import type { LoopMode, QueueSnapshot, Track } from '../types.js';

export const MELODY_PURPLE = 0xa855f7;
export const MELODY_ERROR_RED = 0xef4444;
export const MELODY_ICON_URL = 'https://melody-chi-nine.vercel.app/Melody-Logo-192.png';

export function formatDuration(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds || 0));
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const rem = sec % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function buildProgressBar(elapsedSec: number, durationSec: number, width = 14): string {
  if (!durationSec || durationSec <= 0) return `\`${formatDuration(elapsedSec)} ━━━━━━━━━━━━━━ Live\``;
  const ratio = Math.max(0, Math.min(1, elapsedSec / durationSec));
  const pos = Math.min(width - 1, Math.floor(ratio * width));
  const bar = '━'.repeat(pos) + '●' + '─'.repeat(Math.max(0, width - 1 - pos));
  return `\`${formatDuration(elapsedSec)}\` ${bar} \`${formatDuration(durationSec)}\``;
}

function formatLoopLabel(loop: LoopMode): string {
  if (loop === 'track') return 'Track';
  if (loop === 'queue') return 'Queue';
  return 'Off';
}

export function buildControlRow(paused: boolean, loopMode: LoopMode): ActionRowBuilder<ButtonBuilder> {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId('melody_ctrl:toggle')
      .setLabel(paused ? 'Resume' : 'Pause')
      .setEmoji(paused ? '▶️' : '⏸️')
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId('melody_ctrl:skip')
      .setLabel('Skip')
      .setEmoji('⏭️')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('melody_ctrl:loop')
      .setLabel(`Loop: ${formatLoopLabel(loopMode)}`)
      .setEmoji('🔁')
      .setStyle(loopMode === 'off' ? ButtonStyle.Secondary : ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId('melody_ctrl:shuffle')
      .setLabel('Shuffle')
      .setEmoji('🔀')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('melody_ctrl:stop')
      .setLabel('Stop')
      .setEmoji('⏹️')
      .setStyle(ButtonStyle.Danger)
  );
}

export function buildNowPlayingPayload(snapshot: QueueSnapshot): {
  embeds: EmbedBuilder[];
  components: ActionRowBuilder<ButtonBuilder>[];
} {
  const track = snapshot.current;
  if (!track) {
    return {
      embeds: [buildInfoEmbed('Nothing Playing', 'Use `/play` or `/playlist` to start streaming Melody!')],
      components: [],
    };
  }

  const sourceBadge = track.source === 'melody' ? 'Melody • Telegram Studio' : 'YouTube Fallback';
  const nextTrack = snapshot.upcoming[0];

  const embed = new EmbedBuilder()
    .setColor(MELODY_PURPLE)
    .setAuthor({
      name: snapshot.paused ? 'Melody • Paused' : 'Melody • Now Playing',
      iconURL: MELODY_ICON_URL,
    })
    .setTitle(track.title)
    .setDescription(
      `**${track.artist}**${track.album ? ` • *${track.album}*` : ''}\n\n${buildProgressBar(snapshot.elapsedSec, track.durationSec)}`
    )
    .addFields(
      { name: 'Source', value: sourceBadge, inline: true },
      { name: 'Volume', value: `${snapshot.volume}%`, inline: true },
      { name: 'Queue', value: `${snapshot.upcoming.length} upcoming`, inline: true }
    )
    .setFooter({
      text: `Requested by ${track.requestedBy}${nextTrack ? ` • Up next: ${nextTrack.title}` : ''}`,
    });

  if (track.coverUrl) {
    embed.setThumbnail(track.coverUrl);
  }

  return {
    embeds: [embed],
    components: [buildControlRow(snapshot.paused, snapshot.loopMode)],
  };
}

export function buildQueueEmbed(snapshot: QueueSnapshot, page = 1): EmbedBuilder {
  const perPage = 10;
  const totalPages = Math.max(1, Math.ceil(snapshot.upcoming.length / perPage));
  const safePage = Math.max(1, Math.min(totalPages, page));
  const start = (safePage - 1) * perPage;
  const slice = snapshot.upcoming.slice(start, start + perPage);

  const lines: string[] = [];
  if (snapshot.current) {
    lines.push(
      `**Now Playing:** ${snapshot.current.title} — *${snapshot.current.artist}* \`[${formatDuration(snapshot.current.durationSec)}]\`\n`
    );
  }

  if (slice.length === 0) {
    lines.push('_No upcoming tracks in queue._');
  } else {
    slice.forEach((t: Track, idx: number) => {
      const num = start + idx + 1;
      lines.push(`**${num}.** ${t.title} — *${t.artist}* \`[${formatDuration(t.durationSec)}]\``);
    });
  }

  const totalDur =
    (snapshot.current?.durationSec || 0) +
    snapshot.upcoming.reduce((acc, t) => acc + (t.durationSec || 0), 0);

  return new EmbedBuilder()
    .setColor(MELODY_PURPLE)
    .setAuthor({ name: 'Melody • Queue', iconURL: MELODY_ICON_URL })
    .setDescription(lines.join('\n').slice(0, 4000))
    .setFooter({
      text: `Page ${safePage}/${totalPages} • ${snapshot.upcoming.length} upcoming • Total ${formatDuration(totalDur)} • Loop: ${formatLoopLabel(snapshot.loopMode)}`,
    });
}

export function buildInfoEmbed(title: string, description: string, thumbnailUrl?: string | null): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setColor(MELODY_PURPLE)
    .setAuthor({ name: 'Melody Music', iconURL: MELODY_ICON_URL })
    .setTitle(title)
    .setDescription(description);
  if (thumbnailUrl) embed.setThumbnail(thumbnailUrl);
  return embed;
}

export function buildErrorEmbed(message: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(MELODY_ERROR_RED)
    .setAuthor({ name: 'Melody Music', iconURL: MELODY_ICON_URL })
    .setDescription(message);
}

export function buildLyricsEmbed(title: string, artist: string, lyrics: string, coverUrl?: string | null): EmbedBuilder {
  const trimmed = lyrics.length > 3950 ? lyrics.slice(0, 3947) + '…' : lyrics;
  const embed = new EmbedBuilder()
    .setColor(MELODY_PURPLE)
    .setAuthor({ name: 'Melody • Lyrics', iconURL: MELODY_ICON_URL })
    .setTitle(`${title} — ${artist}`)
    .setDescription(trimmed);
  if (coverUrl) embed.setThumbnail(coverUrl);
  return embed;
}
