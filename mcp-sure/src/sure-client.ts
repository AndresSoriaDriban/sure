/**
 * Sure API Client
 * Handles all HTTP requests to the Sure personal finance API
 */

import {
  SureConfig,
  AccountsResponse,
  TransactionsResponse,
  CategoriesResponse,
  UsageResponse,
  TransactionFilters,
  ApiError,
} from "./types.js";

export class SureApiClient {
  private config: SureConfig;
  private lastRateLimit?: {
    remaining: number;
    resetAt: string;
  };

  constructor(config: SureConfig) {
    this.config = config;
  }

  /**
   * Make an authenticated request to the Sure API
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.config.baseUrl}${endpoint}`;

    const headers = {
      "X-Api-Key": this.config.apiKey,
      "Content-Type": "application/json",
      "Accept": "application/json",
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      // Track rate limit info from headers
      const rateLimitRemaining = response.headers.get("X-RateLimit-Remaining");
      const rateLimitReset = response.headers.get("X-RateLimit-Reset");

      if (rateLimitRemaining && rateLimitReset) {
        this.lastRateLimit = {
          remaining: parseInt(rateLimitRemaining, 10),
          resetAt: new Date(Date.now() + parseInt(rateLimitReset, 10) * 1000).toISOString(),
        };
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({})) as ApiError;
        throw new Error(
          `Sure API error (${response.status}): ${errorData.message || response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to fetch from Sure API: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Get rate limit information
   */
  getRateLimitInfo() {
    return this.lastRateLimit;
  }

  /**
   * Get all accounts with balances
   */
  async getAccounts(page: number = 1, perPage: number = 100): Promise<AccountsResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: perPage.toString(),
    });

    return this.request<AccountsResponse>(`/api/v1/accounts?${params}`);
  }

  /**
   * Get transactions with optional filters
   */
  async getTransactions(filters: TransactionFilters = {}): Promise<TransactionsResponse> {
    const params = new URLSearchParams();

    // Add pagination
    params.append("page", (filters.page || 1).toString());
    params.append("per_page", (filters.per_page || 50).toString());

    // Add filters
    if (filters.account_id) params.append("account_id", filters.account_id);
    if (filters.account_ids) {
      filters.account_ids.forEach(id => params.append("account_ids[]", id));
    }
    if (filters.category_id) params.append("category_id", filters.category_id);
    if (filters.category_ids) {
      filters.category_ids.forEach(id => params.append("category_ids[]", id));
    }
    if (filters.merchant_id) params.append("merchant_id", filters.merchant_id);
    if (filters.merchant_ids) {
      filters.merchant_ids.forEach(id => params.append("merchant_ids[]", id));
    }
    if (filters.tag_ids) {
      filters.tag_ids.forEach(id => params.append("tag_ids[]", id));
    }
    if (filters.start_date) params.append("start_date", filters.start_date);
    if (filters.end_date) params.append("end_date", filters.end_date);
    if (filters.min_amount !== undefined) params.append("min_amount", filters.min_amount.toString());
    if (filters.max_amount !== undefined) params.append("max_amount", filters.max_amount.toString());
    if (filters.type) params.append("type", filters.type);
    if (filters.search) params.append("search", filters.search);

    return this.request<TransactionsResponse>(`/api/v1/transactions?${params}`);
  }

  /**
   * Get all categories
   */
  async getCategories(
    classification?: "income" | "expense",
    rootsOnly: boolean = false,
    page: number = 1,
    perPage: number = 100
  ): Promise<CategoriesResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: perPage.toString(),
    });

    if (classification) params.append("classification", classification);
    if (rootsOnly) params.append("roots_only", "true");

    return this.request<CategoriesResponse>(`/api/v1/categories?${params}`);
  }

  /**
   * Get API usage and rate limit information
   */
  async getUsage(): Promise<UsageResponse> {
    return this.request<UsageResponse>("/api/v1/usage");
  }

  /**
   * Get account by ID (helper method)
   */
  async getAccountById(accountId: string) {
    const response = await this.getAccounts();
    return response.accounts.find(acc => acc.id === accountId);
  }

  /**
   * Get category by ID (helper method)
   */
  async getCategoryById(categoryId: string) {
    const response = await this.getCategories();
    return response.categories.find(cat => cat.id === categoryId);
  }

  /**
   * Search transactions by text
   */
  async searchTransactions(
    searchText: string,
    filters: Omit<TransactionFilters, "search"> = {}
  ): Promise<TransactionsResponse> {
    return this.getTransactions({
      ...filters,
      search: searchText,
    });
  }

  /**
   * Get transactions for a date range
   */
  async getTransactionsByDateRange(
    startDate: string,
    endDate: string,
    filters: Omit<TransactionFilters, "start_date" | "end_date"> = {}
  ): Promise<TransactionsResponse> {
    return this.getTransactions({
      ...filters,
      start_date: startDate,
      end_date: endDate,
    });
  }

  /**
   * Get transactions by category
   */
  async getTransactionsByCategory(
    categoryId: string,
    filters: Omit<TransactionFilters, "category_id"> = {}
  ): Promise<TransactionsResponse> {
    return this.getTransactions({
      ...filters,
      category_id: categoryId,
    });
  }

  /**
   * Get transactions by account
   */
  async getTransactionsByAccount(
    accountId: string,
    filters: Omit<TransactionFilters, "account_id"> = {}
  ): Promise<TransactionsResponse> {
    return this.getTransactions({
      ...filters,
      account_id: accountId,
    });
  }
}
