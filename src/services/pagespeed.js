import axios from 'axios';
import config from '../config/config.js';

/**
 * Fetches PageSpeed Insights data for a given URL
 * @param {string} url - The URL to audit
 * @param {string} strategy - Device strategy: 'mobile' or 'desktop'
 * @returns {Promise<Object>} Audit results
 */
export async function fetchPageSpeedData(url, strategy = config.pagespeed.strategy) {
    try {
        const params = {
            url: url,
            key: config.pagespeed.apiKey,
            strategy: strategy,
            category: config.pagespeed.categories,
        };

        const response = await axios.get(config.pagespeed.apiUrl, {
            params,
            timeout: 60000, // 60 second timeout for API call
        });

        return response.data;
    } catch (error) {
        console.error('PageSpeed API Error:', error.message);

        if (error.response) {
            // API returned an error response
            throw new Error(
                `PageSpeed API Error: ${error.response.data.error?.message || error.response.statusText}`
            );
        } else if (error.request) {
            // Request was made but no response received
            throw new Error('No response from PageSpeed API. The service might be temporarily unavailable.');
        } else {
            // Error in request setup
            throw new Error(`Failed to analyze URL: ${error.message}`);
        }
    }
}

/**
 * Extracts and formats audit results from PageSpeed response
 * @param {Object} data - Raw PageSpeed API response
 * @returns {Object} Formatted audit results
 */
export function extractAuditResults(data) {
    const lighthouseResult = data.lighthouseResult;
    const categories = lighthouseResult.categories;
    const audits = lighthouseResult.audits;

    // Extract category scores (0-100)
    const scores = {
        performance: Math.round((categories.performance?.score || 0) * 100),
        accessibility: Math.round((categories.accessibility?.score || 0) * 100),
        bestPractices: Math.round((categories['best-practices']?.score || 0) * 100),
        seo: Math.round((categories.seo?.score || 0) * 100),
    };

    // Extract Core Web Vitals
    const coreWebVitals = {
        // Largest Contentful Paint (LCP)
        lcp: {
            value: audits['largest-contentful-paint']?.displayValue || 'N/A',
            score: audits['largest-contentful-paint']?.score || 0,
            numericValue: audits['largest-contentful-paint']?.numericValue || 0,
        },
        // First Input Delay (replaced by Total Blocking Time in lab data)
        tbt: {
            value: audits['total-blocking-time']?.displayValue || 'N/A',
            score: audits['total-blocking-time']?.score || 0,
            numericValue: audits['total-blocking-time']?.numericValue || 0,
        },
        // Cumulative Layout Shift (CLS)
        cls: {
            value: audits['cumulative-layout-shift']?.displayValue || 'N/A',
            score: audits['cumulative-layout-shift']?.score || 0,
            numericValue: audits['cumulative-layout-shift']?.numericValue || 0,
        },
        // First Contentful Paint (FCP)
        fcp: {
            value: audits['first-contentful-paint']?.displayValue || 'N/A',
            score: audits['first-contentful-paint']?.score || 0,
            numericValue: audits['first-contentful-paint']?.numericValue || 0,
        },
        // Speed Index
        speedIndex: {
            value: audits['speed-index']?.displayValue || 'N/A',
            score: audits['speed-index']?.score || 0,
            numericValue: audits['speed-index']?.numericValue || 0,
        },
    };

    // Extract additional useful metrics
    const metrics = {
        timeToInteractive: audits['interactive']?.displayValue || 'N/A',
        serverResponseTime: audits['server-response-time']?.displayValue || 'N/A',
    };

    return {
        url: data.id,
        strategy: lighthouseResult.configSettings.formFactor,
        fetchTime: lighthouseResult.fetchTime,
        scores,
        coreWebVitals,
        metrics,
    };
}

/**
 * Performs a complete SEO audit on a URL
 * @param {string} url - The URL to audit
 * @param {string} strategy - Device strategy: 'mobile' or 'desktop'
 * @returns {Promise<Object>} Formatted audit results
 */
export async function performAudit(url, strategy = config.pagespeed.strategy) {
    const rawData = await fetchPageSpeedData(url, strategy);
    return extractAuditResults(rawData);
}

export default {
    fetchPageSpeedData,
    extractAuditResults,
    performAudit,
};
