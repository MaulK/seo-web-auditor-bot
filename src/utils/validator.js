/**
 * Validates if a given string is a valid URL
 * @param {string} urlString - The URL string to validate
 * @returns {boolean} True if valid URL, false otherwise
 */
export function isValidUrl(urlString) {
    try {
        const url = new URL(urlString);
        // Only allow http and https protocols
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (error) {
        return false;
    }
}

/**
 * Normalizes a URL by ensuring it has a protocol
 * @param {string} urlString - The URL string to normalize
 * @returns {string} Normalized URL
 */
export function normalizeUrl(urlString) {
    // If URL doesn't start with http:// or https://, add https://
    if (!/^https?:\/\//i.test(urlString)) {
        return `https://${urlString}`;
    }
    return urlString;
}

/**
 * Validates and normalizes a URL
 * @param {string} urlString - The URL string to validate and normalize
 * @returns {{valid: boolean, url: string|null, error: string|null}}
 */
export function validateAndNormalizeUrl(urlString) {
    if (!urlString || typeof urlString !== 'string') {
        return {
            valid: false,
            url: null,
            error: 'URL is required and must be a string.',
        };
    }

    // Trim whitespace
    const trimmed = urlString.trim();

    if (trimmed.length === 0) {
        return {
            valid: false,
            url: null,
            error: 'URL cannot be empty.',
        };
    }

    // Normalize the URL
    const normalized = normalizeUrl(trimmed);

    // Validate the normalized URL
    if (!isValidUrl(normalized)) {
        return {
            valid: false,
            url: null,
            error: 'Invalid URL format. Please provide a valid HTTP or HTTPS URL.',
        };
    }

    return {
        valid: true,
        url: normalized,
        error: null,
    };
}

export default {
    isValidUrl,
    normalizeUrl,
    validateAndNormalizeUrl,
};
