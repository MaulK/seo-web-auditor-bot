import { SlashCommandBuilder } from 'discord.js';
import { validateAndNormalizeUrl } from '../utils/validator.js';
import { performAudit } from '../services/pagespeed.js';
import { createAuditEmbed, createErrorEmbed, createLoadingEmbed } from '../utils/embedBuilder.js';

export const data = new SlashCommandBuilder()
    .setName('audit')
    .setDescription('Perform an SEO audit on a website')
    .addStringOption(option =>
        option
            .setName('url')
            .setDescription('The website URL to audit')
            .setRequired(true)
    )
    .addStringOption(option =>
        option
            .setName('strategy')
            .setDescription('Device strategy for the audit')
            .setRequired(false)
            .addChoices(
                { name: 'Mobile', value: 'mobile' },
                { name: 'Desktop', value: 'desktop' }
            )
    );

export async function execute(interaction) {
    const urlInput = interaction.options.getString('url');
    const strategy = interaction.options.getString('strategy') || 'mobile';

    // Validate and normalize the URL
    const validation = validateAndNormalizeUrl(urlInput);

    if (!validation.valid) {
        const errorEmbed = createErrorEmbed(validation.error);
        await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        return;
    }

    const url = validation.url;

    try {
        // Defer the reply since PageSpeed API can take 30-60 seconds
        // This prevents Discord's 3-second timeout error
        const loadingEmbed = createLoadingEmbed(url);
        await interaction.deferReply();

        // Send initial loading message
        await interaction.editReply({ embeds: [loadingEmbed] });

        console.log(`Starting audit for ${url} (${strategy})`);

        // Perform the audit (async operation)
        const auditResults = await performAudit(url, strategy);

        console.log(`Audit completed for ${url}`);

        // Create and send the audit results embed
        const auditEmbed = createAuditEmbed(auditResults);
        await interaction.editReply({ embeds: [auditEmbed] });

    } catch (error) {
        console.error('Error during audit:', error);

        const errorMessage = error.message || 'An unexpected error occurred while performing the audit.';
        const errorEmbed = createErrorEmbed(
            `Failed to audit **${url}**\n\n**Error:** ${errorMessage}\n\n` +
            'Please verify the URL is accessible and try again.'
        );

        // Check if we already deferred the reply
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
