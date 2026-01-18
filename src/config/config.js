import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Validates required environment variables
 * @throws {Error} If required variables are missing
 */
function validateConfig() {
  const required = ['DISCORD_TOKEN', 'CLIENT_ID', 'PAGESPEED_API_KEY'];
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Please check your .env file and ensure all required variables are set.'
    );
  }
}

// Validate configuration on load
validateConfig();

/**
 * Application configuration
 */
export const config = {
  // Discord configuration
  discord: {
    token: process.env.DISCORD_TOKEN,
    clientId: process.env.CLIENT_ID,
    guildId: process.env.GUILD_ID || null, // Optional: for guild-specific commands
  },
  
  // PageSpeed Insights API configuration
  pagespeed: {
    apiKey: process.env.PAGESPEED_API_KEY,
    apiUrl: 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed',
    strategy: process.env.DEVICE_STRATEGY || 'mobile', // 'mobile' or 'desktop'
    categories: ['performance', 'accessibility', 'best-practices', 'seo'],
  },
  
  // Bot behavior configuration
  bot: {
    embedColor: {
      success: 0x00FF00,  // Green
      warning: 0xFFAA00,  // Orange
      error: 0xFF0000,    // Red
      info: 0x0099FF,     // Blue
    },
  },
};

export default config;
