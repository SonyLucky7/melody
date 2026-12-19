import { SlashCommandBuilder } from 'discord.js';

export function parseMelodyAutocompleteValue(value: string): number | null {
  const m = value.trim().match(/^melody:(\d+)$/);
  if (!m) return null;
  const id = parseInt(m[1], 10);
  return Number.isFinite(id) && id > 0 ? id : null;
}

export const COMMAND_DEFINITIONS = [
  new SlashCommandBuilder()
    .setName('play')
    .setDescription('Play a Melody song, Spotify link, or YouTube track/search in your voice channel')
    .addStringOption((opt) =>
      opt
        .setName('query')
        .setDescription('Song name, artist, Spotify URL, or YouTube URL')
        .setRequired(true)
        .setAutocomplete(true)
    ),

  new SlashCommandBuilder()
    .setName('playlist')
    .setDescription('Queue a Melody curated or public playlist')
    .addStringOption((opt) =>
      opt
        .setName('name')
        .setDescription('Playlist name (e.g., Sai Abhyankkar Essentials, A Telugu, A Hindi)')
        .setRequired(true)
        .setAutocomplete(true)
    )
    .addBooleanOption((opt) =>
      opt.setName('shuffle').setDescription('Shuffle the playlist before queueing')
    ),

  new SlashCommandBuilder()
    .setName('queue')
    .setDescription('Show the upcoming music queue')
    .addIntegerOption((opt) =>
      opt.setName('page').setDescription('Page number (default 1)').setMinValue(1)
    ),

  new SlashCommandBuilder()
    .setName('nowplaying')
    .setDescription('Show the currently playing song and interactive Melody controls'),

  new SlashCommandBuilder()
    .setName('lyrics')
    .setDescription('Show lyrics for the current song or a custom search')
    .addStringOption((opt) =>
      opt.setName('query').setDescription('Optional song title or "Title - Artist"')
    ),

  new SlashCommandBuilder().setName('pause').setDescription('Pause playback'),
  new SlashCommandBuilder().setName('resume').setDescription('Resume paused playback'),
  new SlashCommandBuilder().setName('skip').setDescription('Skip the current track'),
  new SlashCommandBuilder().setName('stop').setDescription('Stop playback, clear queue, and leave voice'),
  new SlashCommandBuilder().setName('shuffle').setDescription('Shuffle the upcoming queue'),

  new SlashCommandBuilder()
    .setName('loop')
    .setDescription('Set repeat mode')
    .addStringOption((opt) =>
      opt
        .setName('mode')
        .setDescription('Repeat mode')
        .setRequired(true)
        .addChoices(
          { name: 'Off', value: 'off' },
          { name: 'Track (repeat current song)', value: 'track' },
          { name: 'Queue (repeat entire queue)', value: 'queue' }
        )
    ),

  new SlashCommandBuilder()
    .setName('volume')
    .setDescription('Adjust playback volume (1–150%)')
    .addIntegerOption((opt) =>
      opt
        .setName('level')
        .setDescription('Volume percentage (1 to 150)')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(150)
    ),
];
