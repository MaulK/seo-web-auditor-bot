import { SlashCommandBuilder } from 'discord.js';
import { validateAndNormalizeUrl } from '../utils/validator.js';
import { performAudit } from '../services/pagespeed.js';
import { compareResults } from '../services/comparator.js';
import { createComparisonEmbed, createComparisonLoadingEmbed } from '../utils/comparisonEmbedBuilder.js';
import { createErrorEmbed } from '../utils/embedBuilder.js';

export const data = new SlashCommandBuilder()
    .setName('compare')
    .setDescription('Compare SEO performance between two websites')
    .addStringOption(option =>
        option
            .setName('url1')
            .setDescription('First website URL to compare')
            .setRequired(true)
    )
    .addStringOption(option =>
        option
            .setName('url2')
            .setDescription('Second website URL to compare')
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
    const url1Input = interaction.options.getString('url1');
    const url2Input = interaction.options.getString('url2');
    const strategy = interaction.options.getString('strategy') || 'mobile';

    // Validate first URL
    const validation1 = validateAndNormalizeUrl(url1Input);
    if (!validation1.valid) {
        const errorEmbed = createErrorEmbed(`**URL 1 Error:** ${validation1.error}`);
        await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        return;
    }

    // Validate second URL
    const validation2 = validateAndNormalizeUrl(url2Input);
    if (!validation2.valid) {
        const errorEmbed = createErrorEmbed(`**URL 2 Error:** ${validation2.error}`);
        await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        return;
    }

    const url1 = validation1.url;
    const url2 = validation2.url;

    // Check if URLs are identical
    if (url1 === url2) {
        const errorEmbed = createErrorEmbed(
            'Cannot compare identical URLs. Please provide two different URLs.'
        );
        await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        return;
    }

    try {
        // Defer the reply since this will take time
        await interaction.deferReply();

        // Send loading message
        const loadingEmbed = createComparisonLoadingEmbed(url1, url2);
        await interaction.editReply({ embeds: [loadingEmbed] });

        console.log(`Starting comparison: ${url1} vs ${url2} (${strategy})`);

        // Perform concurrent audits using Promise.all
        const [audit1, audit2] = await Promise.all([
            performAudit(url1, strategy),
            performAudit(url2, strategy),
        ]);

        console.log(`Comparison completed: ${url1} vs ${url2}`);

        // Compare the results
        const comparison = compareResults(audit1, audit2);

        // Create and send comparison embed
        const comparisonEmbed = createComparisonEmbed(comparison);
        await interaction.editReply({ embeds: [comparisonEmbed] });

    } catch (error) {
        console.error('Error during comparison:', error);

        let errorMessage = 'An unexpected error occurred while performing the comparison.';

        // Check if one or both URLs failed
        if (error.message.includes('PageSpeed API Error')) {
            errorMessage = `Failed to analyze one or both URLs.\n\n**Error:** ${error.message}\n\n` +
                'Please verify both URLs are accessible and try again.';
        } else if (error.message.includes('No response')) {
            errorMessage = 'PageSpeed API is temporarily unavailable. Please try again in a few moments.';
        }

        const errorEmbed = createErrorEmbed(errorMessage);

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
