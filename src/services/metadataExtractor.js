import axios from 'axios';
import * as cheerio from 'cheerio';

/**
 * Fetches HTML content from a URL
 * @param {string} url - The URL to fetch
 * @returns {Promise<string>} HTML content
 */
export async function fetchHTML(url) {
    try {
        const response = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; SEOBot/1.0; +http://seobot.com)',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
            },
            timeout: 15000, // 15 second timeout
            maxRedirects: 5,
        });

        return response.data;
    } catch (error) {
        if (error.response) {
            throw new Error(`HTTP ${error.response.status}: ${error.response.statusText}`);
        } else if (error.request) {
            throw new Error('Unable to fetch URL. The site may be blocking requests or is unreachable.');
        } else {
            throw new Error(`Failed to fetch URL: ${error.message}`);
        }
    }
}

/**
 * Extracts title tag from HTML
 * @param {CheerioAPI} $ - Cheerio instance
 * @returns {Object} Title information
 */
function extractTitle($) {
    const title = $('title').first().text().trim();
    return {
        value: title || null,
        length: title ? title.length : 0,
        exists: !!title,
    };
}

/**
 * Extracts meta description from HTML
 * @param {CheerioAPI} $ - Cheerio instance
 * @returns {Object} Meta description information
 */
function extractMetaDescription($) {
    const description = $('meta[name="description"]').attr('content')?.trim() ||
        $('meta[property="og:description"]').attr('content')?.trim() ||
        null;

    return {
        value: description,
        length: description ? description.length : 0,
        exists: !!description,
    };
}

/**
 * Extracts Open Graph metadata
 * @param {CheerioAPI} $ - Cheerio instance
 * @returns {Object} Open Graph data
 */
function extractOpenGraph($) {
    return {
        title: $('meta[property="og:title"]').attr('content')?.trim() || null,
        description: $('meta[property="og:description"]').attr('content')?.trim() || null,
        image: $('meta[property="og:image"]').attr('content')?.trim() || null,
        url: $('meta[property="og:url"]').attr('content')?.trim() || null,
        type: $('meta[property="og:type"]').attr('content')?.trim() || null,
    };
}

/**
 * Extracts Twitter Card metadata
 * @param {CheerioAPI} $ - Cheerio instance
 * @returns {Object} Twitter Card data
 */
function extractTwitterCard($) {
    return {
        card: $('meta[name="twitter:card"]').attr('content')?.trim() || null,
        title: $('meta[name="twitter:title"]').attr('content')?.trim() || null,
        description: $('meta[name="twitter:description"]').attr('content')?.trim() || null,
        image: $('meta[name="twitter:image"]').attr('content')?.trim() || null,
    };
}

/**
 * Extracts canonical URL
 * @param {CheerioAPI} $ - Cheerio instance
 * @returns {string|null} Canonical URL
 */
function extractCanonical($) {
    return $('link[rel="canonical"]').attr('href')?.trim() || null;
}

/**
 * Extracts header hierarchy (H1-H3)
 * @param {CheerioAPI} $ - Cheerio instance
 * @returns {Object} Header hierarchy
 */
function extractHeaders($) {
    const h1Elements = $('h1').map((i, el) => $(el).text().trim()).get();
    const h2Elements = $('h2').map((i, el) => $(el).text().trim()).get();
    const h3Elements = $('h3').map((i, el) => $(el).text().trim()).get();

    return {
        h1: h1Elements.filter(text => text.length > 0),
        h2: h2Elements.filter(text => text.length > 0),
        h3: h3Elements.filter(text => text.length > 0),
    };
}

/**
 * Validates metadata for SEO best practices
 * @param {Object} metadata - Extracted metadata
 * @returns {Object} Validation results with issues and recommendations
 */
export function validateMetadata(metadata) {
    const issues = [];
    const warnings = [];
    const recommendations = [];

    // Title validation
    if (!metadata.title.exists) {
        issues.push('Missing title tag - Critical for SEO');
        recommendations.push('Add a descriptive <title> tag to your page');
    } else if (metadata.title.length < 30) {
        warnings.push(`Title too short (${metadata.title.length} chars) - Recommended: 50-60 characters`);
        recommendations.push('Expand your title tag to better describe the page content');
    } else if (metadata.title.length > 60) {
        warnings.push(`Title too long (${metadata.title.length} chars) - May be truncated in search results`);
        recommendations.push('Shorten your title tag to 50-60 characters for optimal display');
    }

    // Meta description validation
    if (!metadata.metaDescription.exists) {
        issues.push('Missing meta description - Important for click-through rates');
        recommendations.push('Add a compelling meta description to improve search result CTR');
    } else if (metadata.metaDescription.length < 120) {
        warnings.push(`Meta description too short (${metadata.metaDescription.length} chars) - Recommended: 150-160 characters`);
        recommendations.push('Expand meta description to utilize available space in search results');
    } else if (metadata.metaDescription.length > 160) {
        warnings.push(`Meta description too long (${metadata.metaDescription.length} chars) - May be truncated`);
        recommendations.push('Shorten meta description to 150-160 characters');
    }

    // Header hierarchy validation
    if (metadata.headers.h1.length === 0) {
        issues.push('No H1 tag found - Important for page structure and SEO');
        recommendations.push('Add a single H1 tag that describes the main topic of the page');
    } else if (metadata.headers.h1.length > 1) {
        warnings.push(`Multiple H1 tags found (${metadata.headers.h1.length}) - Best practice is one H1 per page`);
        recommendations.push('Use only one H1 tag per page for better semantic structure');
    }

    // Canonical URL validation
    if (!metadata.canonical) {
        warnings.push('No canonical URL specified');
    }

    // Open Graph validation
    if (!metadata.openGraph.title && !metadata.openGraph.description) {
        warnings.push('Missing Open Graph tags - Affects social media sharing');
        recommendations.push('Add Open Graph meta tags for better social media previews');
    }

    return {
        issues,
        warnings,
        recommendations,
        score: calculateSEOScore(issues.length, warnings.length),
        hasIssues: issues.length > 0,
        hasWarnings: warnings.length > 0,
    };
}

/**
 * Calculates an SEO score based on issues and warnings
 * @param {number} issueCount - Number of critical issues
 * @param {number} warningCount - Number of warnings
 * @returns {number} Score from 0-100
 */
function calculateSEOScore(issueCount, warningCount) {
    const baseScore = 100;
    const issueDeduction = issueCount * 20; // Each issue: -20 points
    const warningDeduction = warningCount * 5; // Each warning: -5 points

    return Math.max(0, baseScore - issueDeduction - warningDeduction);
}

/**
 * Main function to extract all metadata from HTML
 * @param {string} html - HTML content
 * @returns {Object} Complete metadata extraction
 */
export function extractMetadata(html) {
    const $ = cheerio.load(html);

    const metadata = {
        title: extractTitle($),
        metaDescription: extractMetaDescription($),
        headers: extractHeaders($),
        canonical: extractCanonical($),
        openGraph: extractOpenGraph($),
        twitterCard: extractTwitterCard($),
    };

    const validation = validateMetadata(metadata);

    return {
        ...metadata,
        validation,
    };
}

/**
 * Performs complete metadata analysis on a URL
 * @param {string} url - The URL to analyze
 * @returns {Promise<Object>} Complete metadata analysis
 */
export async function analyzeMetadata(url) {
    const html = await fetchHTML(url);
    const metadata = extractMetadata(html);

    return {
        url,
        ...metadata,
        analyzedAt: new Date().toISOString(),
    };
}

export default {
    fetchHTML,
    extractMetadata,
    validateMetadata,
    analyzeMetadata,
};
