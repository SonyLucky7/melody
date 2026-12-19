export interface BotConfig {
  discordToken: string;
  discordClientId: string;
  discordGuildId: string | null;
  databaseUrl: string;
  telegramBotTokens: string[];
  melodyApiUrl: string;
  port: number;
  ytCookiesFile: string | null;
  idleDisconnectMs: number;
}

export function loadConfig(env: Record<string, string | undefined> = process.env): BotConfig {
  const discordToken = (env.DISCORD_TOKEN || '').trim();
  if (!discordToken) throw new Error('Missing required env var: DISCORD_TOKEN');

  const discordClientId = (env.DISCORD_CLIENT_ID || '').trim();
  if (!discordClientId) throw new Error('Missing required env var: DISCORD_CLIENT_ID');

  const rawDb = (env.DATABASE_URL || '').trim();
  if (!rawDb) throw new Error('Missing required env var: DATABASE_URL');
  const databaseUrl = rawDb.split('?')[0];

  const rawBots = (env.TELEGRAM_BOT_TOKENS || env.TELEGRAM_BOT_TOKEN || '').trim();
  const telegramBotTokens = rawBots
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  if (telegramBotTokens.length === 0) {
    throw new Error('Missing required env var: TELEGRAM_BOT_TOKENS');
  }

  const melodyApiUrl = (env.MELODY_API_URL || 'https://melody-chi-nine.vercel.app')
    .trim()
    .replace(/\/+$/, '');
  const port = parseInt(env.PORT || '3001', 10) || 3001;
  const idleSeconds = parseInt(env.IDLE_DISCONNECT_SECONDS || '180', 10) || 180;
  const idleDisconnectMs = Math.max(30_000, idleSeconds * 1000);

  return {
    discordToken,
    discordClientId,
    discordGuildId: (env.DISCORD_GUILD_ID || '').trim() || null,
    databaseUrl,
    telegramBotTokens,
    melodyApiUrl,
    port,
    ytCookiesFile: (env.YT_COOKIES_FILE || '').trim() || null,
    idleDisconnectMs,
  };
}
