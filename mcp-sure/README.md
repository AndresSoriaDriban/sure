# Sure MCP Server

MCP (Model Context Protocol) server for integrating Sure personal finance data with Claude Code.

This server allows Claude Code to access your Sure financial data in real-time, enabling intelligent financial analysis, spending insights, and portfolio recommendations.

## Features

### 🔧 Available Tools

1. **`get_accounts`** - View all financial accounts with balances
2. **`get_transactions`** - Search and filter transactions with advanced filters
3. **`get_categories`** - View income and expense categories
4. **`analyze_spending_by_category`** - Detailed spending analysis by category
5. **`get_balance_summary`** - Total assets, liabilities, and net worth
6. **`get_recent_transactions`** - Latest financial activity
7. **`search_transactions`** - Full-text search across transactions
8. **`get_api_usage`** - API quota and rate limit information

### 💡 What You Can Ask Claude

With this MCP server connected, you can ask Claude Code questions like:

- "What's my current net worth?"
- "How much did I spend on restaurants last month?"
- "Show me all transactions over $100 in the last 30 days"
- "Analyze my spending by category for Q4 2024"
- "What are my largest expenses this year?"
- "Find all transactions related to 'Amazon'"
- "Compare my spending this month vs last month"
- "What's my investment portfolio balance?"

## Installation

### Prerequisites

- Node.js 20+ and npm
- A running Sure instance (self-hosted or cloud)
- Sure API key with `read` scope

### Option 1: Install from Source (Recommended)

```bash
# Navigate to the mcp-sure directory
cd mcp-sure

# Install dependencies
npm install

# Build TypeScript
npm run build
```

### Option 2: Install Globally

```bash
cd mcp-sure
npm install -g .
```

## Configuration

### 1. Get Your Sure API Key

1. Log in to your Sure instance
2. Navigate to **Settings** → **API Key**
3. Create a new API key:
   - Name: "Claude Code Integration"
   - Scope: `read` (sufficient for analysis)
4. Copy the generated API key (you'll only see it once)

### 2. Configure Claude Code

Add the MCP server to your Claude Code configuration:

**For macOS/Linux:** `~/.config/claude/claude_desktop_config.json`

**For Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "sure": {
      "command": "node",
      "args": ["/home/user/sure/mcp-sure/build/index.js"],
      "env": {
        "SURE_API_KEY": "b4aed1265f2102ac22247c2149daff844278a9538e343cefbd9facba9b0bda08",
        "SURE_BASE_URL": "http://91.98.206.235:3000"
      }
    }
  }
}
```

**Important:** Replace the values with your actual configuration:
- `SURE_API_KEY`: Your API key from Sure
- `SURE_BASE_URL`: Your Sure instance URL (no trailing slash)

### 3. Restart Claude Code

After updating the configuration, restart Claude Code for the changes to take effect.

## Usage Examples

Once configured, you can interact with your Sure data naturally:

### Financial Overview

```
You: "What's my current financial situation?"

Claude: *Uses get_balance_summary and get_recent_transactions*

Your current financial overview:
- Net Worth: $45,320.50
- Total Assets: $52,100.00
- Total Liabilities: $6,779.50

Recent activity shows 23 transactions in the last 7 days...
```

### Spending Analysis

```
You: "Analyze my spending for December 2024"

Claude: *Uses analyze_spending_by_category*

December 2024 Spending Analysis:
Total: $3,847.23 across 89 transactions

Top Categories:
1. Food & Drink: $892.50 (23.2%) - 31 transactions
2. Transportation: $425.00 (11.0%) - 8 transactions
3. Shopping: $380.75 (9.9%) - 12 transactions
...
```

### Transaction Search

```
You: "Find all my Spotify payments this year"

Claude: *Uses search_transactions*

Found 12 Spotify transactions in 2024:
- All recurring $15.99 monthly charges
- Total: $191.88
- Suggestion: Consider the annual plan to save ~$30/year
```

### Budget Review

```
You: "Did I overspend on groceries last month?"

Claude: *Uses get_transactions with category filter*

Grocery spending for November 2024:
- Total: $687.34 (24 transactions)
- Average per transaction: $28.64
- Compared to your typical $550/month: +25% over budget
```

## API Rate Limits

Your Sure instance has the following rate limits:

- **Self-hosted:** 10,000 requests/hour
- **Standard tier:** 100 requests/hour
- **Premium tier:** 1,000 requests/hour

The MCP server automatically tracks rate limit information. Use `get_api_usage` to check remaining quota.

## Development

### Building

```bash
npm run build
```

### Development Mode (Watch)

```bash
npm run dev
```

### Project Structure

```
mcp-sure/
├── src/
│   ├── index.ts          # Main MCP server
│   ├── sure-client.ts    # Sure API client
│   └── types.ts          # TypeScript types
├── build/                # Compiled JavaScript
├── package.json
├── tsconfig.json
└── README.md
```

## Troubleshooting

### Server Not Connecting

1. Check that your API key is valid
2. Verify the `SURE_BASE_URL` is correct and accessible
3. Ensure your Sure instance is running
4. Check Claude Code logs for errors

### Rate Limit Errors

If you hit rate limits:
1. Use `get_api_usage` to check remaining quota
2. Wait for the reset time (shown in response)
3. Consider upgrading your API tier if needed

### Authentication Errors

- Verify your API key hasn't expired
- Check that the key has `read` scope
- Ensure the key hasn't been revoked

### Connection Refused

- Check that your Sure instance is accessible from your machine
- If using a remote server, ensure the port is open
- Verify the URL includes the protocol (`http://` or `https://`)

## Security Notes

- **Keep your API key secure** - never commit it to version control
- Use environment variables for sensitive data
- Consider using `https://` for remote Sure instances
- API keys can be revoked at any time from Sure settings
- The `read` scope prevents data modification

## Advanced Configuration

### Custom Port or URL

If your Sure instance uses a different port or subdomain:

```json
{
  "env": {
    "SURE_BASE_URL": "https://sure.yourdomain.com"
  }
}
```

### Multiple Instances

You can configure multiple Sure instances:

```json
{
  "mcpServers": {
    "sure-personal": {
      "command": "node",
      "args": ["/path/to/mcp-sure/build/index.js"],
      "env": {
        "SURE_API_KEY": "your-personal-key",
        "SURE_BASE_URL": "http://localhost:3000"
      }
    },
    "sure-business": {
      "command": "node",
      "args": ["/path/to/mcp-sure/build/index.js"],
      "env": {
        "SURE_API_KEY": "your-business-key",
        "SURE_BASE_URL": "http://business-sure:3000"
      }
    }
  }
}
```

## Contributing

This MCP server is part of the Sure project. Contributions are welcome!

## License

MIT

## Support

For issues or questions:
- Check the [Sure documentation](https://github.com/maybe-finance/maybe)
- Open an issue on GitHub
- Review API documentation at `/docs/api/` in your Sure instance

## Changelog

### v1.0.0 (2025-01-05)

- Initial release
- 8 core financial analysis tools
- Rate limit tracking
- Full TypeScript support
- Comprehensive error handling
