/**
 * Comparison service for analyzing and comparing two PageSpeed audit results
 */

/**
 * Determines the winner between two scores
 * @param {number} score1 - First score
 * @param {number} score2 - Second score
 * @param {boolean} lowerIsBetter - If true, lower score wins (e.g., for time metrics)
 * @returns {string} 'url1', 'url2', or 'tie'
 */
export function determineWinner(score1, score2, lowerIsBetter = false) {
    const threshold = 2; // 2-point difference required to declare winner
    const diff = Math.abs(score1 - score2);

    if (diff < threshold) {
        return 'tie';
    }

    if (lowerIsBetter) {
        return score1 < score2 ? 'url1' : 'url2';
    }

    return score1 > score2 ? 'url1' : 'url2';
}

/**
 * Calculates percentage difference between two values
 * @param {number} value1 - First value
 * @param {number} value2 - Second value
 * @returns {number} Percentage difference (positive if value1 is better)
 */
export function calculateDifference(value1, value2) {
    if (value2 === 0) return 0;
    return ((value1 - value2) / value2) * 100;
}

/**
 * Compares two metric objects
 * @param {Object} metric1 - First metric object with value and score
 * @param {Object} metric2 - Second metric object with value and score
 * @returns {Object} Comparison result with winner and difference
 */
export function compareMetrics(metric1, metric2) {
    const winner = determineWinner(metric1.score, metric2.score);
    const scoreDiff = calculateDifference(metric1.score, metric2.score);

    return {
        winner,
        scoreDiff: Math.round(scoreDiff),
        value1: metric1.value,
        value2: metric2.value,
        score1: metric1.score,
        score2: metric2.score,
    };
}

/**
 * Compares category scores from two audits
 * @param {Object} scores1 - First audit category scores
 * @param {Object} scores2 - Second audit category scores
 * @returns {Object} Comparison of all categories
 */
export function compareCategories(scores1, scores2) {
    return {
        performance: {
            score1: scores1.performance,
            score2: scores2.performance,
            winner: determineWinner(scores1.performance, scores2.performance),
            diff: scores1.performance - scores2.performance,
        },
        seo: {
            score1: scores1.seo,
            score2: scores2.seo,
            winner: determineWinner(scores1.seo, scores2.seo),
            diff: scores1.seo - scores2.seo,
        },
        accessibility: {
            score1: scores1.accessibility,
            score2: scores2.accessibility,
            winner: determineWinner(scores1.accessibility, scores2.accessibility),
            diff: scores1.accessibility - scores2.accessibility,
        },
        bestPractices: {
            score1: scores1.bestPractices,
            score2: scores2.bestPractices,
            winner: determineWinner(scores1.bestPractices, scores2.bestPractices),
            diff: scores1.bestPractices - scores2.bestPractices,
        },
    };
}

/**
 * Compares Core Web Vitals from two audits
 * @param {Object} vitals1 - First audit Core Web Vitals
 * @param {Object} vitals2 - Second audit Core Web Vitals
 * @returns {Object} Comparison of all vitals
 */
export function compareCoreWebVitals(vitals1, vitals2) {
    return {
        lcp: compareMetrics(vitals1.lcp, vitals2.lcp),
        tbt: compareMetrics(vitals1.tbt, vitals2.tbt),
        cls: compareMetrics(vitals1.cls, vitals2.cls),
        fcp: compareMetrics(vitals1.fcp, vitals2.fcp),
        speedIndex: compareMetrics(vitals1.speedIndex, vitals2.speedIndex),
    };
}

/**
 * Main comparison function - compares two complete audit results
 * @param {Object} audit1 - First audit result
 * @param {Object} audit2 - Second audit result
 * @returns {Object} Complete comparison analysis
 */
export function compareResults(audit1, audit2) {
    // Determine overall winner based on performance score
    const overallWinner = determineWinner(
        audit1.scores.performance,
        audit2.scores.performance
    );

    // Calculate overall performance difference
    const performanceDiff = audit1.scores.performance - audit2.scores.performance;
    const performanceDiffPercent = calculateDifference(
        audit1.scores.performance,
        audit2.scores.performance
    );

    return {
        url1: audit1.url,
        url2: audit2.url,
        strategy: audit1.strategy,
        overallWinner,
        performanceDiff,
        performanceDiffPercent: Math.round(performanceDiffPercent),
        categories: compareCategories(audit1.scores, audit2.scores),
        coreWebVitals: compareCoreWebVitals(audit1.coreWebVitals, audit2.coreWebVitals),
        fetchTime: {
            url1: audit1.fetchTime,
            url2: audit2.fetchTime,
        },
    };
}

export default {
    determineWinner,
    calculateDifference,
    compareMetrics,
    compareCategories,
    compareCoreWebVitals,
    compareResults,
};
