import { Client, Collection, Events, GatewayIntentBits } from 'discord.js';
import config from './config/config.js';
import * as auditCommand from './commands/audit.js';
import * as compareCommand from './commands/compare.js';
import * as metadataCommand from './commands/metadata.js';

// Create Discord client with necessary intents
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
    ],
});

// Set up commands collection
client.commands = new Collection();
client.commands.set(auditCommand.data.name, auditCommand);
client.commands.set(compareCommand.data.name, compareCommand);
client.commands.set(metadataCommand.data.name, metadataCommand);

// Ready event - fires when bot successfully connects to Discord
client.once(Events.ClientReady, (readyClient) => {
    console.log(`✅ Bot is ready! Logged in as ${readyClient.user.tag}`);
    console.log(`📊 Serving ${readyClient.guilds.cache.size} guild(s)`);

    // Set bot activity status
    readyClient.user.setActivity('SEO Audits', { type: 'WATCHING' });
});

// Interaction event - handles slash commands
client.on(Events.InteractionCreate, async (interaction) => {
    // Only handle command interactions
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);

    if (!command) {
        console.error(`No command matching ${interaction.commandName} was found.`);
        return;
    }

    try {
        console.log(
            `🔧 Command "${interaction.commandName}" executed by ${interaction.user.tag} ` +
            `in ${interaction.guild?.name || 'DM'}`
        );

        await command.execute(interaction);

    } catch (error) {
        console.error(`Error executing command ${interaction.commandName}:`, error);

        const errorMessage = {
            content: '❌ There was an error while executing this command!',
            ephemeral: true,
        };

        // Send error message to user
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp(errorMessage);
        } else {
            await interaction.reply(errorMessage);
        }
    }
});

// Error handling for client errors
client.on(Events.Error, (error) => {
    console.error('❌ Discord client error:', error);
});

// Graceful shutdown handling
process.on('SIGINT', async () => {
    console.log('\n👋 Shutting down bot gracefully...');
    client.destroy();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n👋 Shutting down bot gracefully...');
    client.destroy();
    process.exit(0);
});

// Login to Discord
console.log('🚀 Starting SEO Web Auditor Bot...');
client.login(config.discord.token).catch((error) => {
    console.error('❌ Failed to login to Discord:', error.message);
    process.exit(1);
});
