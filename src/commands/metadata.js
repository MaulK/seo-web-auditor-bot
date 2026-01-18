import { SlashCommandBuilder } from 'discord.js';
import { validateAndNormalizeUrl } from '../utils/validator.js';
import { analyzeMetadata } from '../services/metadataExtractor.js';
import { createMetadataEmbed, createMetadataLoadingEmbed } from '../utils/metadataEmbedBuilder.js';
import { createErrorEmbed } from '../utils/embedBuilder.js';

export const data = new SlashCommandBuilder()
    .setName('metadata')
    .setDescription('Extract and analyze SEO metadata from a website')
    .addStringOption(option =>
        option
            .setName('url')
            .setDescription('The website URL to analyze')
            .setRequired(true)
    );

export async function execute(interaction) {
    const urlInput = interaction.options.getString('url');

    // Validate and normalize the URL
    const validation = validateAndNormalizeUrl(urlInput);

    if (!validation.valid) {
        const errorEmbed = createErrorEmbed(validation.error);
        await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        return;
    }

    const url = validation.url;

    try {
        // Defer the reply
        await interaction.deferReply();

        // Send loading message
        const loadingEmbed = createMetadataLoadingEmbed(url);
        await interaction.editReply({ embeds: [loadingEmbed] });

        console.log(`Starting metadata extraction for ${url}`);

        // Analyze metadata
        const analysis = await analyzeMetadata(url);

        console.log(`Metadata extraction completed for ${url}`);

        // Create and send metadata embed
        const metadataEmbed = createMetadataEmbed(analysis);
        await interaction.editReply({ embeds: [metadataEmbed] });

    } catch (error) {
        console.error('Error during metadata extraction:', error);

        let errorMessage = error.message || 'An unexpected error occurred while extracting metadata.';

        // Provide context-specific error messages
        if (error.message.includes('HTTP 403') || error.message.includes('HTTP 401')) {
            errorMessage = `Access denied to **${url}**.\n\nThe website may be blocking automated requests. Try accessing it manually to verify.`;
        } else if (error.message.includes('HTTP 404')) {
            errorMessage = `Page not found: **${url}**\n\nPlease verify the URL is correct.`;
        } else if (error.message.includes('blocking requests')) {
            errorMessage = `Unable to fetch **${url}**.\n\nThe site may be using bot protection or is temporarily unavailable.`;
        }

        const errorEmbed = createErrorEmbed(
            `Failed to extract metadata from **${url}**\n\n**Error:** ${errorMessage}`
        );

        if (interaction.deferred) {
            await interaction.editReply({ embeds: [errorEmbed] });
        } else {
            await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }
    }
}

export default {
    data,
    execute,
};
