#!/usr/bin/env node

/**
 * Sure MCP Server
 * Provides Claude Code with tools to access Sure personal finance data
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { SureApiClient } from "./sure-client.js";
import { TransactionFilters } from "./types.js";

// Configuration from environment variables
const SURE_API_KEY = process.env.SURE_API_KEY;
const SURE_BASE_URL = process.env.SURE_BASE_URL;

if (!SURE_API_KEY || !SURE_BASE_URL) {
  console.error("Error: SURE_API_KEY and SURE_BASE_URL environment variables are required");
  console.error("Example: SURE_API_KEY=your-key SURE_BASE_URL=http://your-server:3000 mcp-sure");
  process.exit(1);
}

// Initialize Sure API client
const sureClient = new SureApiClient({
  apiKey: SURE_API_KEY,
  baseUrl: SURE_BASE_URL,
});

// Define available tools
const TOOLS: Tool[] = [
  {
    name: "get_accounts",
    description: "Get all financial accounts with their current balances. Returns checking, savings, credit cards, investments, loans, and other accounts.",
    inputSchema: {
      type: "object",
      properties: {
        page: {
          type: "number",
          description: "Page number for pagination (default: 1)",
        },
        per_page: {
          type: "number",
          description: "Number of accounts per page (default: 100, max: 100)",
        },
      },
    },
  },
  {
    name: "get_transactions",
    description: "Search and filter financial transactions. Supports filtering by date range, account, category, amount, and text search. Use this to analyze spending patterns, find specific transactions, or review transaction history.",
    inputSchema: {
      type: "object",
      properties: {
        start_date: {
          type: "string",
          description: "Start date in YYYY-MM-DD format (e.g., '2024-01-01')",
        },
        end_date: {
          type: "string",
          description: "End date in YYYY-MM-DD format (e.g., '2024-12-31')",
        },
        account_id: {
          type: "string",
          description: "Filter by specific account ID",
        },
        category_id: {
          type: "string",
          description: "Filter by specific category ID",
        },
        min_amount: {
          type: "number",
          description: "Minimum transaction amount",
        },
        max_amount: {
          type: "number",
          description: "Maximum transaction amount",
        },
        type: {
          type: "string",
          enum: ["income", "expense"],
          description: "Filter by transaction type (income or expense)",
        },
        search: {
          type: "string",
          description: "Search text in transaction name, notes, or merchant name",
        },
        page: {
          type: "number",
          description: "Page number for pagination (default: 1)",
        },
        per_page: {
          type: "number",
          description: "Number of transactions per page (default: 50, max: 100)",
        },
      },
    },
  },
  {
    name: "get_categories",
    description: "Get all income and expense categories. Categories organize transactions into groups like 'Food & Drink', 'Transportation', 'Salary', etc. Use this to understand spending/income categorization.",
    inputSchema: {
      type: "object",
      properties: {
        classification: {
          type: "string",
          enum: ["income", "expense"],
          description: "Filter by income or expense categories",
        },
        roots_only: {
          type: "boolean",
          description: "Return only root categories (no subcategories)",
        },
        page: {
          type: "number",
          description: "Page number for pagination (default: 1)",
        },
        per_page: {
          type: "number",
          description: "Number of categories per page (default: 100, max: 100)",
        },
      },
    },
  },
  {
    name: "analyze_spending_by_category",
    description: "Analyze spending patterns by category for a given date range. Returns total spending per category with transaction counts. Very useful for budget analysis and spending insights.",
    inputSchema: {
      type: "object",
      properties: {
        start_date: {
          type: "string",
          description: "Start date in YYYY-MM-DD format (required)",
        },
        end_date: {
          type: "string",
          description: "End date in YYYY-MM-DD format (required)",
        },
      },
      required: ["start_date", "end_date"],
    },
  },
  {
    name: "get_balance_summary",
    description: "Get a summary of total assets, liabilities, and net worth across all accounts. Provides high-level financial overview.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "get_recent_transactions",
    description: "Get the most recent transactions across all accounts. Useful for quick overview of latest financial activity.",
    inputSchema: {
      type: "object",
      properties: {
        days: {
          type: "number",
          description: "Number of days to look back (default: 7)",
        },
        limit: {
          type: "number",
          description: "Maximum number of transactions to return (default: 50)",
        },
      },
    },
  },
  {
    name: "search_transactions",
    description: "Search transactions by text across name, notes, and merchant name. Useful for finding specific payments or purchases.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search query text (required)",
        },
        start_date: {
          type: "string",
          description: "Optional start date to narrow search (YYYY-MM-DD)",
        },
        end_date: {
          type: "string",
          description: "Optional end date to narrow search (YYYY-MM-DD)",
        },
        limit: {
          type: "number",
          description: "Maximum number of results (default: 50)",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "get_api_usage",
    description: "Get current API usage statistics and rate limit information. Useful to check remaining API quota.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

// Helper function to parse amount string to number
function parseAmount(amountString: string): number {
  // Remove currency symbol, commas, and parse
  return parseFloat(amountString.replace(/[$,]/g, ""));
}

// Helper function to format date range for display
function formatDateRange(startDate?: string, endDate?: string): string {
  if (startDate && endDate) {
    return `${startDate} to ${endDate}`;
  } else if (startDate) {
    return `from ${startDate}`;
  } else if (endDate) {
    return `until ${endDate}`;
  }
  return "all time";
}

// Create MCP server
const server = new Server(
  {
    name: "sure-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handle tool listing
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: TOOLS,
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const toolArgs = args ?? {};

  try {
    switch (name) {
      case "get_accounts": {
        const response = await sureClient.getAccounts(
          toolArgs.page as number | undefined,
          toolArgs.per_page as number | undefined
        );

        const summary = {
          total_accounts: response.pagination.total_count,
          accounts: response.accounts.map(acc => ({
            name: acc.name,
            type: acc.account_type,
            classification: acc.classification,
            balance: acc.balance,
            currency: acc.currency,
            institution: acc.institution?.name,
          })),
        };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(summary, null, 2),
            },
          ],
        };
      }

      case "get_transactions": {
        const filters: TransactionFilters = {
          start_date: toolArgs.start_date as string | undefined,
          end_date: toolArgs.end_date as string | undefined,
          account_id: toolArgs.account_id as string | undefined,
          category_id: toolArgs.category_id as string | undefined,
          min_amount: toolArgs.min_amount as number | undefined,
          max_amount: toolArgs.max_amount as number | undefined,
          type: toolArgs.type as "income" | "expense" | undefined,
          search: toolArgs.search as string | undefined,
          page: toolArgs.page as number | undefined,
          per_page: toolArgs.per_page as number | undefined,
        };

        const response = await sureClient.getTransactions(filters);

        const summary = {
          total_transactions: response.pagination.total_count,
          page: response.pagination.page,
          total_pages: response.pagination.total_pages,
          date_range: formatDateRange(filters.start_date, filters.end_date),
          transactions: response.transactions.map(txn => ({
            date: txn.date,
            name: txn.name,
            amount: txn.amount,
            classification: txn.classification,
            account: txn.account.name,
            category: txn.category?.name,
            merchant: txn.merchant?.name,
            notes: txn.notes,
          })),
        };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(summary, null, 2),
            },
          ],
        };
      }

      case "get_categories": {
        const response = await sureClient.getCategories(
          toolArgs.classification as "income" | "expense" | undefined,
          toolArgs.roots_only as boolean | undefined,
          toolArgs.page as number | undefined,
          toolArgs.per_page as number | undefined
        );

        const summary = {
          total_categories: response.pagination.total_count,
          categories: response.categories.map(cat => ({
            name: cat.name,
            classification: cat.classification,
            color: cat.color,
            icon: cat.icon,
            parent: cat.parent?.name,
            subcategories_count: cat.subcategories_count,
          })),
        };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(summary, null, 2),
            },
          ],
        };
      }

      case "analyze_spending_by_category": {
        const startDate = toolArgs.start_date as string;
        const endDate = toolArgs.end_date as string;

        // Get all expense transactions for the date range
        const response = await sureClient.getTransactions({
          start_date: startDate,
          end_date: endDate,
          type: "expense",
          per_page: 100,
        });

        // Group by category and calculate totals
        const categoryTotals = new Map<string, { total: number; count: number; category: string }>();

        for (const txn of response.transactions) {
          const categoryName = txn.category?.name || "Uncategorized";
          const amount = parseAmount(txn.amount);

          if (categoryTotals.has(categoryName)) {
            const current = categoryTotals.get(categoryName)!;
            current.total += amount;
            current.count += 1;
          } else {
            categoryTotals.set(categoryName, {
              category: categoryName,
              total: amount,
              count: 1,
            });
          }
        }

        // Sort by total spending (highest first)
        const sortedCategories = Array.from(categoryTotals.values())
          .sort((a, b) => b.total - a.total);

        const totalSpending = sortedCategories.reduce((sum, cat) => sum + cat.total, 0);

        const analysis = {
          date_range: `${startDate} to ${endDate}`,
          total_spending: `$${totalSpending.toFixed(2)}`,
          total_transactions: response.pagination.total_count,
          categories: sortedCategories.map(cat => ({
            category: cat.category,
            total: `$${cat.total.toFixed(2)}`,
            count: cat.count,
            percentage: `${((cat.total / totalSpending) * 100).toFixed(1)}%`,
          })),
        };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(analysis, null, 2),
            },
          ],
        };
      }

      case "get_balance_summary": {
        const response = await sureClient.getAccounts(1, 100);

        let totalAssets = 0;
        let totalLiabilities = 0;

        for (const account of response.accounts) {
          const balance = parseAmount(account.balance);
          if (account.classification === "asset") {
            totalAssets += balance;
          } else {
            totalLiabilities += balance;
          }
        }

        const netWorth = totalAssets - totalLiabilities;

        const summary = {
          total_assets: `$${totalAssets.toFixed(2)}`,
          total_liabilities: `$${totalLiabilities.toFixed(2)}`,
          net_worth: `$${netWorth.toFixed(2)}`,
          account_breakdown: {
            assets: response.accounts
              .filter(acc => acc.classification === "asset")
              .map(acc => ({ name: acc.name, balance: acc.balance })),
            liabilities: response.accounts
              .filter(acc => acc.classification === "liability")
              .map(acc => ({ name: acc.name, balance: acc.balance })),
          },
        };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(summary, null, 2),
            },
          ],
        };
      }

      case "get_recent_transactions": {
        const days = (toolArgs.days as number) || 7;
        const limit = (toolArgs.limit as number) || 50;

        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const response = await sureClient.getTransactions({
          start_date: startDate.toISOString().split("T")[0],
          end_date: endDate.toISOString().split("T")[0],
          per_page: limit,
        });

        const summary = {
          period: `Last ${days} days`,
          total_transactions: response.transactions.length,
          transactions: response.transactions.map(txn => ({
            date: txn.date,
            name: txn.name,
            amount: txn.amount,
            classification: txn.classification,
            account: txn.account.name,
            category: txn.category?.name,
            merchant: txn.merchant?.name,
          })),
        };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(summary, null, 2),
            },
          ],
        };
      }

      case "search_transactions": {
        const query = toolArgs.query as string;
        const limit = (toolArgs.limit as number) || 50;

        const filters: TransactionFilters = {
          search: query,
          start_date: toolArgs.start_date as string | undefined,
          end_date: toolArgs.end_date as string | undefined,
          per_page: limit,
        };

        const response = await sureClient.searchTransactions(query, filters);

        const summary = {
          query,
          total_results: response.pagination.total_count,
          transactions: response.transactions.map(txn => ({
            date: txn.date,
            name: txn.name,
            amount: txn.amount,
            classification: txn.classification,
            account: txn.account.name,
            category: txn.category?.name,
            merchant: txn.merchant?.name,
            notes: txn.notes,
          })),
        };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(summary, null, 2),
            },
          ],
        };
      }

      case "get_api_usage": {
        const response = await sureClient.getUsage();

        const usage = {
          api_key_name: response.api_key.name,
          scopes: response.api_key.scopes,
          rate_limit: {
            tier: response.rate_limit.tier,
            limit: response.rate_limit.limit,
            remaining: response.rate_limit.remaining,
            reset_in_seconds: response.rate_limit.reset_in_seconds,
            reset_at: response.rate_limit.reset_at,
          },
        };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(usage, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text",
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Sure MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
