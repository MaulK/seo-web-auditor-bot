import { REST, Routes } from 'discord.js';
import config from './config/config.js';
import * as auditCommand from './commands/audit.js';
import * as compareCommand from './commands/compare.js';
import * as metadataCommand from './commands/metadata.js';

// Array of command data
const commands = [
    auditCommand.data.toJSON(),
    compareCommand.data.toJSON(),
    metadataCommand.data.toJSON(),
];

// Create REST client
const rest = new REST().setToken(config.discord.token);

/**
 * Deploys slash commands to Discord
 */
async function deployCommands() {
    try {
        console.log('🚀 Started refreshing application (/) commands.');

        let route;
        let scope;

        // Deploy to specific guild (faster, for development) or globally
        if (config.discord.guildId) {
            route = Routes.applicationGuildCommands(config.discord.clientId, config.discord.guildId);
            scope = `guild ${config.discord.guildId}`;
        } else {
            route = Routes.applicationCommands(config.discord.clientId);
            scope = 'globally';
        }

        // Register commands
        const data = await rest.put(route, { body: commands });

        console.log(`✅ Successfully reloaded ${data.length} application (/) commands ${scope}.`);

        // List deployed commands
        console.log('\n📋 Deployed commands:');
        data.forEach(cmd => {
            console.log(`   - /${cmd.name}: ${cmd.description}`);
        });

        if (config.discord.guildId) {
            console.log('\n⚡ Commands deployed to specific guild (instant update)');
        } else {
            console.log('\n⏳ Commands deployed globally (may take up to 1 hour to propagate)');
        }

    } catch (error) {
        console.error('❌ Error deploying commands:', error);

        if (error.code === 50001) {
            console.error('\n⚠️  Missing Access: Bot may not have access to the guild specified.');
        } else if (error.code === 20012) {
            console.error('\n⚠️  Invalid Token: Check your DISCORD_TOKEN in .env file.');
        }

        process.exit(1);
    }
}

// Run deployment
deployCommands();
