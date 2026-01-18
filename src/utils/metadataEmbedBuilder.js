import { EmbedBuilder } from 'discord.js';
import config from '../config/config.js';

/**
 * Gets color based on SEO score
 * @param {number} score - SEO score (0-100)
 * @returns {number} Discord embed color
 */
function getMetadataColor(score) {
    if (score >= 80) return config.bot.embedColor.success;
    if (score >= 50) return config.bot.embedColor.warning;
    return config.bot.embedColor.error;
}

/**
 * Gets status emoji based on validation
 * @param {boolean} hasIssues - Has critical issues
 * @param {boolean} hasWarnings - Has warnings
 * @returns {string} Status emoji
 */
function getStatusEmoji(hasIssues, hasWarnings) {
    if (hasIssues) return '🔴';
    if (hasWarnings) return '🟡';
    return '🟢';
}

/**
 * Formats header hierarchy for display
 * @param {Object} headers - Headers object with h1, h2, h3 arrays
 * @returns {string} Formatted header display
 */
function formatHeaders(headers) {
    const lines = [];

    if (headers.h1.length > 0) {
        lines.push(`**H1** (${headers.h1.length}):`);
        headers.h1.slice(0, 3).forEach(h => {
            const truncated = h.length > 60 ? h.substring(0, 60) + '...' : h;
            lines.push(`  • "${truncated}"`);
        });
        if (headers.h1.length > 3) {
            lines.push(`  • ... and ${headers.h1.length - 3} more`);
        }
    } else {
        lines.push('**H1**: ❌ None found');
    }

    if (headers.h2.length > 0) {
        lines.push(`\n**H2** (${headers.h2.length}):`);
        headers.h2.slice(0, 3).forEach(h => {
            const truncated = h.length > 60 ? h.substring(0, 60) + '...' : h;
            lines.push(`  • "${truncated}"`);
        });
        if (headers.h2.length > 3) {
            lines.push(`  • ... and ${headers.h2.length - 3} more`);
        }
    } else {
        lines.push('\n**H2**: None found');
    }

    if (headers.h3.length > 0) {
        lines.push(`\n**H3** (${headers.h3.length}):`);
        const preview = headers.h3.slice(0, 2).map(h =>
            h.length > 50 ? h.substring(0, 50) + '...' : h
        );
        lines.push(`  • "${preview.join('", "')}"`);
        if (headers.h3.length > 2) {
            lines.push(`  • ... and ${headers.h3.length - 2} more`);
        }
    } else {
        lines.push('\n**H3**: None found');
    }

    return lines.join('\n');
}

/**
 * Creates metadata analysis embed
 * @param {Object} analysis - Metadata analysis result
 * @returns {EmbedBuilder} Discord embed
 */
export function createMetadataEmbed(analysis) {
    const { url, title, metaDescription, headers, validation, canonical, openGraph } = analysis;

    const statusEmoji = getStatusEmoji(validation.hasIssues, validation.hasWarnings);

    const embed = new EmbedBuilder()
        .setColor(getMetadataColor(validation.score))
        .setTitle('📄 SEO Metadata Analysis')
        .setDescription(`**URL:** ${url}\n**SEO Score:** ${statusEmoji} ${validation.score}/100`)
        .setTimestamp()
        .setFooter({ text: 'SEO Metadata Extractor' });

    // Title Tag Section
    let titleStatus = '✅';
    if (!title.exists) {
        titleStatus = '❌';
    } else if (title.length < 30 || title.length > 60) {
        titleStatus = '⚠️';
    }

    const titleText = title.exists
        ? `"${title.value}"\n${titleStatus} Length: ${title.length} characters`
        : '❌ No title tag found';

    embed.addFields({
        name: '📌 Title Tag',
        value: titleText,
        inline: false,
    });

    // Meta Description Section
    let descStatus = '✅';
    if (!metaDescription.exists) {
        descStatus = '❌';
    } else if (metaDescription.length < 120 || metaDescription.length > 160) {
        descStatus = '⚠️';
    }

    const descText = metaDescription.exists
        ? `"${metaDescription.value}"\n${descStatus} Length: ${metaDescription.length} characters`
        : '❌ No meta description found';

    embed.addFields({
        name: '📝 Meta Description',
        value: descText,
        inline: false,
    });

    // Header Hierarchy Section
    embed.addFields({
        name: '📑 Header Structure',
        value: formatHeaders(headers),
        inline: false,
    });

    // Additional Metadata (if present)
    const additionalInfo = [];

    if (canonical) {
        additionalInfo.push(`**Canonical URL:** ✅ Present`);
    } else {
        additionalInfo.push(`**Canonical URL:** ⚠️ Not specified`);
    }

    if (openGraph.title || openGraph.description) {
        additionalInfo.push(`**Open Graph:** ✅ Configured`);
    } else {
        additionalInfo.push(`**Open Graph:** ⚠️ Missing`);
    }

    if (additionalInfo.length > 0) {
        embed.addFields({
            name: '🔖 Additional Metadata',
            value: additionalInfo.join('\n'),
            inline: false,
        });
    }

    // Issues and Warnings
    if (validation.issues.length > 0) {
        embed.addFields({
            name: '⛔ Critical Issues',
            value: validation.issues.map(issue => `• ${issue}`).join('\n'),
            inline: false,
        });
    }

    if (validation.warnings.length > 0) {
        embed.addFields({
            name: '⚠️ Warnings',
            value: validation.warnings.map(warning => `• ${warning}`).join('\n'),
            inline: false,
        });
    }

    // Recommendations
    if (validation.recommendations.length > 0) {
        const topRecommendations = validation.recommendations.slice(0, 5);
        embed.addFields({
            name: '💡 Recommendations',
            value: topRecommendations.map(rec => `• ${rec}`).join('\n'),
            inline: false,
        });
    }

    return embed;
}

/**
 * Creates a loading embed for metadata extraction
 * @param {string} url - URL being analyzed
 * @returns {EmbedBuilder} Discord embed
 */
export function createMetadataLoadingEmbed(url) {
    return new EmbedBuilder()
        .setColor(config.bot.embedColor.info)
        .setTitle('⏳ Extracting Metadata...')
        .setDescription(
            `Analyzing SEO metadata for: **${url}**\n\n` +
            'Fetching and parsing HTML content...'
        )
        .setTimestamp();
}

export default {
    createMetadataEmbed,
    createMetadataLoadingEmbed,
};
