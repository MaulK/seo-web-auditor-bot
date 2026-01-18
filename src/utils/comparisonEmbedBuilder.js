import { EmbedBuilder } from 'discord.js';
import config from '../config/config.js';

/**
 * Gets winner emoji
 * @param {string} winner - 'url1', 'url2', or 'tie'
 * @param {string} current - Current URL identifier
 * @returns {string} Emoji
 */
function getWinnerEmoji(winner, current) {
    if (winner === 'tie') return '⚖️';
    return winner === current ? '🏆' : '';
}

/**
 * Gets score emoji based on value
 * @param {number} score - Score value (0-100)
 * @returns {string} Emoji representation
 */
function getScoreEmoji(score) {
    if (score >= 90) return '🟢';
    if (score >= 50) return '🟡';
    return '🔴';
}

/**
 * Formats a comparison value with winner indicator
 * @param {number} value - Value to format
 * @param {string} winner - Winner identifier
 * @param {string} current - Current identifier
 * @returns {string} Formatted string
 */
function formatComparisonValue(value, winner, current) {
    const emoji = getWinnerEmoji(winner, current);
    return `${value} ${emoji}`;
}

/**
 * Gets color based on overall winner
 * @param {string} winner - Winner identifier
 * @returns {number} Discord embed color
 */
function getComparisonColor(winner) {
    if (winner === 'tie') return config.bot.embedColor.info;
    return config.bot.embedColor.success;
}

/**
 * Creates a comparison embed for two audit results
 * @param {Object} comparison - Comparison data from comparator service
 * @returns {EmbedBuilder} Discord embed
 */
export function createComparisonEmbed(comparison) {
    const { url1, url2, overallWinner, performanceDiff, categories, coreWebVitals, strategy } = comparison;

    const embed = new EmbedBuilder()
        .setColor(getComparisonColor(overallWinner))
        .setTitle('📊 SEO Performance Comparison')
        .setTimestamp()
        .setFooter({ text: 'Powered by Google PageSpeed Insights' });

    // Overall Winner Section
    let overallText = '';
    if (overallWinner === 'tie') {
        overallText = `⚖️ **TIE** - Both sites have similar performance\n\n`;
    } else {
        const winnerUrl = overallWinner === 'url1' ? url1 : url2;
        const winnerScore = overallWinner === 'url1' ? categories.performance.score1 : categories.performance.score2;
        const loserScore = overallWinner === 'url1' ? categories.performance.score2 : categories.performance.score1;
        const diff = Math.abs(performanceDiff);

        overallText = `🏆 **WINNER:** ${winnerUrl}\n` +
            `**Performance:** ${winnerScore} vs ${loserScore} (+${diff} points)\n\n`;
    }

    embed.setDescription(
        overallText +
        `**Strategy:** ${strategy.toUpperCase()}\n` +
        `━━━━━━━━━━━━━━━━━━━━━━`
    );

    // Category Scores Comparison
    const categoryComparison = [
        `**Performance**`,
        `URL 1: ${formatComparisonValue(categories.performance.score1, categories.performance.winner, 'url1')}`,
        `URL 2: ${formatComparisonValue(categories.performance.score2, categories.performance.winner, 'url2')}`,
        '',
        `**SEO**`,
        `URL 1: ${formatComparisonValue(categories.seo.score1, categories.seo.winner, 'url1')}`,
        `URL 2: ${formatComparisonValue(categories.seo.score2, categories.seo.winner, 'url2')}`,
        '',
        `**Accessibility**`,
        `URL 1: ${formatComparisonValue(categories.accessibility.score1, categories.accessibility.winner, 'url1')}`,
        `URL 2: ${formatComparisonValue(categories.accessibility.score2, categories.accessibility.winner, 'url2')}`,
        '',
        `**Best Practices**`,
        `URL 1: ${formatComparisonValue(categories.bestPractices.score1, categories.bestPractices.winner, 'url1')}`,
        `URL 2: ${formatComparisonValue(categories.bestPractices.score2, categories.bestPractices.winner, 'url2')}`,
    ].join('\n');

    embed.addFields({
        name: '📈 Category Scores',
        value: categoryComparison,
        inline: false,
    });

    // Core Web Vitals Comparison
    const vitalsComparison = [
        `**LCP (Largest Contentful Paint)**`,
        `URL 1: ${coreWebVitals.lcp.value1} ${getWinnerEmoji(coreWebVitals.lcp.winner, 'url1')}`,
        `URL 2: ${coreWebVitals.lcp.value2} ${getWinnerEmoji(coreWebVitals.lcp.winner, 'url2')}`,
        '',
        `**TBT (Total Blocking Time)**`,
        `URL 1: ${coreWebVitals.tbt.value1} ${getWinnerEmoji(coreWebVitals.tbt.winner, 'url1')}`,
        `URL 2: ${coreWebVitals.tbt.value2} ${getWinnerEmoji(coreWebVitals.tbt.winner, 'url2')}`,
        '',
        `**CLS (Cumulative Layout Shift)**`,
        `URL 1: ${coreWebVitals.cls.value1} ${getWinnerEmoji(coreWebVitals.cls.winner, 'url1')}`,
        `URL 2: ${coreWebVitals.cls.value2} ${getWinnerEmoji(coreWebVitals.cls.winner, 'url2')}`,
    ].join('\n');

    embed.addFields({
        name: '⚡ Core Web Vitals',
        value: vitalsComparison,
        inline: false,
    });

    // URL Reference
    embed.addFields({
        name: '🔗 URLs Compared',
        value: `**URL 1:** ${url1}\n**URL 2:** ${url2}`,
        inline: false,
    });

    return embed;
}

/**
 * Creates a loading embed for comparison
 * @param {string} url1 - First URL
 * @param {string} url2 - Second URL
 * @returns {EmbedBuilder} Discord embed
 */
export function createComparisonLoadingEmbed(url1, url2) {
    return new EmbedBuilder()
        .setColor(config.bot.embedColor.info)
        .setTitle('⏳ Comparing Websites...')
        .setDescription(
            `Running concurrent PageSpeed audits:\n\n` +
            `**URL 1:** ${url1}\n` +
            `**URL 2:** ${url2}\n\n` +
            'This may take 30-60 seconds. Please wait...'
        )
        .setTimestamp();
}

export default {
    createComparisonEmbed,
    createComparisonLoadingEmbed,
};
