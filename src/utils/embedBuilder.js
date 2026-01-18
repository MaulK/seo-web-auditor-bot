import { EmbedBuilder } from 'discord.js';
import config from '../config/config.js';

/**
 * Gets emoji based on score (0-100)
 * @param {number} score - Score value
 * @returns {string} Emoji representation
 */
function getScoreEmoji(score) {
    if (score >= 90) return '🟢'; // Green circle - Good
    if (score >= 50) return '🟡'; // Yellow circle - Needs improvement
    return '🔴'; // Red circle - Poor
}

/**
 * Gets color based on overall performance score
 * @param {number} score - Performance score
 * @returns {number} Discord embed color
 */
function getEmbedColor(score) {
    if (score >= 90) return config.bot.embedColor.success;
    if (score >= 50) return config.bot.embedColor.warning;
    return config.bot.embedColor.error;
}

/**
 * Formats Core Web Vitals metric with emoji
 * @param {Object} metric - Metric object with score and value
 * @returns {string} Formatted metric string
 */
function formatMetric(metric) {
    const emoji = getScoreEmoji(metric.score * 100);
    return `${emoji} ${metric.value}`;
}

/**
 * Creates a Discord embed for audit results
 * @param {Object} auditResults - Formatted audit results from PageSpeed service
 * @returns {EmbedBuilder} Discord embed
 */
export function createAuditEmbed(auditResults) {
    const { url, strategy, scores, coreWebVitals, metrics } = auditResults;

    const embed = new EmbedBuilder()
        .setColor(getEmbedColor(scores.performance))
        .setTitle('🔍 SEO Audit Report')
        .setDescription(`**Analyzed URL:** ${url}\n**Strategy:** ${strategy.toUpperCase()}`)
        .setTimestamp()
        .setFooter({ text: 'Powered by Google PageSpeed Insights' });

    // Category Scores Section
    embed.addFields({
        name: '📊 Category Scores',
        value: [
            `${getScoreEmoji(scores.performance)} **Performance:** ${scores.performance}/100`,
            `${getScoreEmoji(scores.seo)} **SEO:** ${scores.seo}/100`,
            `${getScoreEmoji(scores.accessibility)} **Accessibility:** ${scores.accessibility}/100`,
            `${getScoreEmoji(scores.bestPractices)} **Best Practices:** ${scores.bestPractices}/100`,
        ].join('\n'),
        inline: false,
    });

    // Core Web Vitals Section
    embed.addFields({
        name: '⚡ Core Web Vitals',
        value: [
            `**LCP (Largest Contentful Paint):** ${formatMetric(coreWebVitals.lcp)}`,
            `**TBT (Total Blocking Time):** ${formatMetric(coreWebVitals.tbt)}`,
            `**CLS (Cumulative Layout Shift):** ${formatMetric(coreWebVitals.cls)}`,
        ].join('\n'),
        inline: false,
    });

    // Additional Metrics Section
    embed.addFields({
        name: '📈 Additional Metrics',
        value: [
            `**FCP (First Contentful Paint):** ${formatMetric(coreWebVitals.fcp)}`,
            `**Speed Index:** ${formatMetric(coreWebVitals.speedIndex)}`,
            `**Time to Interactive:** ${metrics.timeToInteractive}`,
            `**Server Response Time:** ${metrics.serverResponseTime}`,
        ].join('\n'),
        inline: false,
    });

    // Recommendations based on scores
    const recommendations = [];
    if (scores.performance < 90) {
        recommendations.push('• Optimize images and enable compression');
    }
    if (scores.seo < 90) {
        recommendations.push('• Improve meta descriptions and structured data');
    }
    if (scores.accessibility < 90) {
        recommendations.push('• Add alt text to images and improve contrast');
    }
    if (scores.bestPractices < 90) {
        recommendations.push('• Update to HTTPS and fix security issues');
    }

    if (recommendations.length > 0) {
        embed.addFields({
            name: '💡 Quick Recommendations',
            value: recommendations.join('\n'),
            inline: false,
        });
    }

    return embed;
}

/**
 * Creates an error embed
 * @param {string} message - Error message
 * @returns {EmbedBuilder} Discord embed
 */
export function createErrorEmbed(message) {
    return new EmbedBuilder()
        .setColor(config.bot.embedColor.error)
        .setTitle('❌ Error')
        .setDescription(message)
        .setTimestamp();
}

/**
 * Creates a loading/processing embed
 * @param {string} url - URL being analyzed
 * @returns {EmbedBuilder} Discord embed
 */
export function createLoadingEmbed(url) {
    return new EmbedBuilder()
        .setColor(config.bot.embedColor.info)
        .setTitle('⏳ Analyzing Website...')
        .setDescription(
            `Performing SEO audit on: **${url}**\n\n` +
            'This may take 30-60 seconds. Please wait...'
        )
        .setTimestamp();
}

export default {
    createAuditEmbed,
    createErrorEmbed,
    createLoadingEmbed,
};
