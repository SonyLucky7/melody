import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { loadConfig } from '../config.js';
import { COMMAND_DEFINITIONS } from './definitions.js';

async function registerCommands(): Promise<void> {
  const config = loadConfig();
  const rest = new REST({ version: '10' }).setToken(config.discordToken);
  const body = COMMAND_DEFINITIONS.map((c) => c.toJSON());

  if (config.discordGuildId) {
    console.log(`[Register] Registering ${body.length} guild commands to guild ${config.discordGuildId}...`);
    await rest.put(
      Routes.applicationGuildCommands(config.discordClientId, config.discordGuildId),
      { body }
    );
    console.log(`[Register] Registered ${body.length} guild commands instantly!`);
  } else {
    console.log(`[Register] Registering ${body.length} global slash commands...`);
    await rest.put(Routes.applicationCommands(config.discordClientId), { body });
    console.log(`[Register] Registered ${body.length} global commands!`);
  }
}

registerCommands().catch((err) => {
  console.error('[Register Fatal]', err);
  process.exit(1);
});
