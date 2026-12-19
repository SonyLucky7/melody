import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config.js';

describe('loadConfig', () => {
  it('parses valid environment variables and sanitizes DATABASE_URL query params', () => {
    const cfg = loadConfig({
      DISCORD_TOKEN: 'tok_abc',
      DISCORD_CLIENT_ID: '123456',
      DISCORD_GUILD_ID: '999',
      DATABASE_URL: 'postgresql://user:pass@host/db?sslmode=require',
      TELEGRAM_BOT_TOKENS: 'bot1:aaa, bot2:bbb , ',
      MELODY_API_URL: 'https://melody-chi-nine.vercel.app/',
      PORT: '4000',
      IDLE_DISCONNECT_SECONDS: '120',
    });

    expect(cfg.discordToken).toBe('tok_abc');
    expect(cfg.discordClientId).toBe('123456');
    expect(cfg.discordGuildId).toBe('999');
    expect(cfg.databaseUrl).toBe('postgresql://user:pass@host/db');
    expect(cfg.telegramBotTokens).toEqual(['bot1:aaa', 'bot2:bbb']);
    expect(cfg.melodyApiUrl).toBe('https://melody-chi-nine.vercel.app');
    expect(cfg.port).toBe(4000);
    expect(cfg.idleDisconnectMs).toBe(120_000);
  });

  it('throws clear error when required secrets are missing', () => {
    expect(() => loadConfig({})).toThrow(/DISCORD_TOKEN/);
    expect(() =>
      loadConfig({
        DISCORD_TOKEN: 'x',
        DISCORD_CLIENT_ID: 'y',
        DATABASE_URL: 'postgresql://a/b',
      })
    ).toThrow(/TELEGRAM_BOT_TOKENS/);
  });

  it('uses sensible defaults for optional settings', () => {
    const cfg = loadConfig({
      DISCORD_TOKEN: 'tok',
      DISCORD_CLIENT_ID: 'cid',
      DATABASE_URL: 'postgresql://a/b',
      TELEGRAM_BOT_TOKEN: 'single_bot',
    });
    expect(cfg.telegramBotTokens).toEqual(['single_bot']);
    expect(cfg.discordGuildId).toBeNull();
    expect(cfg.melodyApiUrl).toBe('https://melody-chi-nine.vercel.app');
    expect(cfg.port).toBe(3001);
    expect(cfg.idleDisconnectMs).toBe(180_000);
    expect(cfg.ytCookiesFile).toBeNull();
  });
});
