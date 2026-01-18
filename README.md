# 🔍 SEO Web Auditor Discord Bot

A powerful Discord bot that performs comprehensive SEO audits using the Google PageSpeed Insights API. Get detailed reports with Core Web Vitals, performance scores, and actionable recommendations directly in your Discord server.

## ✨ Features

- 🚀 **Performance Analysis** - Full PageSpeed Insights integration
- 📊 **Core Web Vitals** - LCP, TBT, CLS, FCP, and Speed Index metrics
- 🎯 **Category Scores** - Performance, SEO, Accessibility, and Best Practices
- 🆚 **Comparison Mode** - Side-by-side comparison of two websites
- 📄 **Metadata Extraction** - Extract and validate SEO metadata (title, description, headers)
- 📱 **Mobile & Desktop** - Test both mobile and desktop experiences
- 🎨 **Rich Embeds** - Beautiful, color-coded Discord embeds
- ⚡ **Async Handling** - Proper handling of long-running API calls
- 🛡️ **Error Handling** - Comprehensive validation and error messages

## 📋 Prerequisites

- **Node.js** v16.9.0 or higher
- **Discord Bot** with appropriate permissions
- **Google PageSpeed Insights API Key**

## 🚀 Quick Start

### 1. Clone and Install

```bash
cd /Users/maulanakhoirusyifa/Documents/seo-web-auditor-bot
npm install
```

### 2. Get Required API Keys

#### Discord Bot Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name
3. Go to the "Bot" section:
   - Click "Add Bot"
   - Copy the **Bot Token** (keep this secret!)
   - Enable "Presence Intent" and "Server Members Intent"
4. Go to the "OAuth2" section:
   - Copy your **Application ID** (Client ID)
5. Generate invite link:
   - Go to OAuth2 → URL Generator
   - Select scopes: `bot`, `applications.commands`
   - Select permissions: `Send Messages`, `Embed Links`, `Use Slash Commands`
   - Copy the generated URL and use it to invite the bot to your server

#### Google PageSpeed Insights API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **PageSpeed Insights API**
4. Go to "Credentials" and create an API key
5. Copy the API key (free tier: 25,000 requests/day)

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` and add your credentials:

```env
DISCORD_TOKEN=your_discord_bot_token_here
CLIENT_ID=your_discord_application_id_here
PAGESPEED_API_KEY=your_google_pagespeed_api_key_here

# Optional: For faster command deployment during development
GUILD_ID=your_test_server_id_here

# Optional: Change device type (mobile or desktop)
DEVICE_STRATEGY=mobile
```

### 4. Deploy Commands

Register the slash commands with Discord:

```bash
npm run deploy
```

**Note:** 
- If you set a `GUILD_ID`, commands deploy instantly to that server
- Without `GUILD_ID`, commands deploy globally but take up to 1 hour to propagate

### 5. Start the Bot

```bash
npm start
```

You should see:
```
✅ Bot is ready! Logged in as YourBot#1234
📊 Serving X guild(s)
```

## 💡 Usage

### 1. Audit Command - Single URL Analysis

Analyze a single website's performance and Core Web Vitals.

```
/audit url:https://example.com
```

**With Device Strategy:**
```
/audit url:https://example.com strategy:desktop
```

**Output:**
- Category Scores: Performance, SEO, Accessibility, Best Practices (0-100)
- Core Web Vitals: LCP, TBT, CLS with color-coded status
- Additional Metrics: FCP, Speed Index, TTI, Server Response Time
- Quick Recommendations: Actionable tips based on scores

---

### 2. Compare Command - Side-by-Side Comparison

Compare performance between two websites with concurrent analysis.

```
/compare url1:https://google.com url2:https://amazon.com
```

**With Strategy:**
```
/compare url1:https://site1.com url2:https://site2.com strategy:mobile
```

**Output:**
- Overall winner determination (🏆)
- Side-by-side category score comparison
- Core Web Vitals comparison with winner indicators
- Performance deltas and percentage differences

**Note:** Uses `Promise.all()` for concurrent execution, reducing total time by ~50%.

---

### 3. Metadata Command - SEO Metadata Analysis

Extract and validate SEO-critical metadata from any webpage.

```
/metadata url:https://example.com
```

**Output:**
- **Title Tag**: Content, length validation (optimal: 50-60 chars)
- **Meta Description**: Content, length validation (optimal: 150-160 chars)
- **Header Hierarchy**: H1, H2, H3 structure and content
- **Additional Metadata**: Canonical URL, Open Graph tags
- **Issues & Warnings**: Missing elements, length violations, duplicate headers
- **Recommendations**: Actionable SEO improvements
- **SEO Score**: Overall score (0-100) based on best practices

## 📁 Project Structure

```
seo-web-auditor-bot/
├── src/
│   ├── commands/
│   │   ├── audit.js           # Single URL audit command
│   │   ├── compare.js         # Comparison command
│   │   └── metadata.js        # Metadata extraction command
│   ├── config/
│   │   └── config.js          # Configuration management
│   ├── services/
│   │   ├── pagespeed.js       # PageSpeed API integration
│   │   ├── comparator.js      # Comparison logic
│   │   └── metadataExtractor.js # HTML parsing & metadata extraction
│   ├── utils/
│   │   ├── embedBuilder.js    # Audit embed formatter
│   │   ├── comparisonEmbedBuilder.js # Comparison embed formatter
│   │   ├── metadataEmbedBuilder.js   # Metadata embed formatter
│   │   └── validator.js       # URL validation utilities
│   ├── deploy-commands.js     # Command registration script
│   └── index.js               # Main bot entry point
├── .env                       # Environment variables (create from .env.example)
├── .env.example              # Environment template
├── .gitignore                # Git ignore rules
├── package.json              # Dependencies and scripts
└── README.md                 # This file
```

## 🔧 Development

### Available Scripts

- `npm start` - Start the bot in production mode
- `npm run dev` - Start with auto-reload (Node.js 18.11.0+)
- `npm run deploy` - Deploy/update slash commands

### Adding New Commands

1. Create a new file in `src/commands/`
2. Export `data` (SlashCommandBuilder) and `execute` function
3. Import and register in `src/index.js`
4. Add to the commands array in `src/deploy-commands.js`
5. Run `npm run deploy` to register

## 🎨 Customization

### Change Embed Colors

Edit `src/config/config.js`:

```javascript
bot: {
  embedColor: {
    success: 0x00FF00,  // Green
    warning: 0xFFAA00,  // Orange
    error: 0xFF0000,    // Red
    info: 0x0099FF,     // Blue
  },
}
```

### Modify Score Thresholds

Edit `src/utils/embedBuilder.js` - function `getScoreEmoji()`:

```javascript
function getScoreEmoji(score) {
  if (score >= 90) return '🟢'; // Excellent
  if (score >= 50) return '🟡'; // Needs improvement
  return '🔴'; // Poor
}
```

### Change Default Strategy

Edit `.env`:

```env
DEVICE_STRATEGY=desktop  # or mobile
```

## 🐛 Troubleshooting

### Bot doesn't respond to commands

1. **Check bot is online** - Look for green status in Discord
2. **Verify commands are deployed** - Run `npm run deploy`
3. **Check permissions** - Bot needs "Use Application Commands" permission
4. **Guild vs Global** - Guild commands update instantly, global takes ~1 hour

### API Errors

**"Invalid API key"**
- Verify your `PAGESPEED_API_KEY` in `.env`
- Ensure PageSpeed Insights API is enabled in Google Cloud Console

**"Quota exceeded"**
- Free tier: 25,000 requests/day
- Check your quota in Google Cloud Console

**"Timeout" or "No response"**
- PageSpeed API can take 30-60 seconds
- This is normal; the bot uses deferred replies to handle this

### Common Errors

**"Missing required environment variables"**
```bash
# Make sure .env exists and contains all required variables
cp .env.example .env
# Edit .env with your actual values
```

**"DiscordAPIError: Missing Access"**
```bash
# Bot needs to be invited to the server with proper permissions
# Use the OAuth2 URL Generator in Discord Developer Portal
```

## 📚 API Reference

### Core Classes

- **`performAudit(url, strategy)`** - Main audit function
  - Returns: `Promise<Object>` with formatted audit data
  
- **`createAuditEmbed(results)`** - Creates Discord embed
  - Returns: `EmbedBuilder` instance

- **`validateAndNormalizeUrl(url)`** - Validates URLs
  - Returns: `{valid: boolean, url: string, error: string}`

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

MIT License - feel free to use this bot for your own projects!

## 🔗 Useful Links

- [Discord.js Documentation](https://discord.js.org/)
- [Discord Developer Portal](https://discord.com/developers/applications)
- [PageSpeed Insights API Docs](https://developers.google.com/speed/docs/insights/v5/get-started)
- [Google Cloud Console](https://console.cloud.google.com/)

## 👨‍💻 Author

Built with ❤️ using Discord.js v14 and Google PageSpeed Insights API

---

**Need help?** Open an issue or check the troubleshooting section above!
