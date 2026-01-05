/**
 * Sure API Types
 */

export interface SureConfig {
  apiKey: string;
  baseUrl: string;
}

export interface Pagination {
  page: number;
  per_page: number;
  total_count: number;
  total_pages: number;
}

export interface Account {
  id: string;
  name: string;
  balance: string;
  currency: string;
  classification: "asset" | "liability";
  account_type: string;
  subtype?: string;
  institution?: {
    name: string;
    domain?: string;
  };
}

export interface AccountsResponse {
  accounts: Account[];
  pagination: Pagination;
}

export interface Category {
  id: string;
  name: string;
  classification: "income" | "expense";
  color: string;
  icon: string;
  parent?: {
    id: string;
    name: string;
  };
  subcategories_count?: number;
  created_at: string;
  updated_at: string;
}

export interface CategoriesResponse {
  categories: Category[];
  pagination: Pagination;
}

export interface Merchant {
  id: string;
  name: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Transaction {
  id: string;
  date: string;
  amount: string;
  currency: string;
  name: string;
  notes?: string;
  classification: "income" | "expense";
  account: {
    id: string;
    name: string;
    account_type: string;
  };
  category?: Category;
  merchant?: Merchant;
  tags?: Tag[];
  transfer?: {
    id: string;
    from_account_id: string;
    to_account_id: string;
  };
  created_at: string;
  updated_at: string;
}

export interface TransactionsResponse {
  transactions: Transaction[];
  pagination: Pagination;
}

export interface TransactionFilters {
  page?: number;
  per_page?: number;
  account_id?: string;
  account_ids?: string[];
  category_id?: string;
  category_ids?: string[];
  merchant_id?: string;
  merchant_ids?: string[];
  tag_ids?: string[];
  start_date?: string;
  end_date?: string;
  min_amount?: number;
  max_amount?: number;
  type?: "income" | "expense";
  search?: string;
}

export interface RateLimit {
  tier: string;
  limit: number;
  current_count: number;
  remaining: number;
  reset_in_seconds: number;
  reset_at: string;
}

export interface UsageResponse {
  api_key: {
    name: string;
    scopes: string[];
    last_used_at: string;
    created_at: string;
  };
  rate_limit: RateLimit;
}

export interface ApiError {
  error: string;
  message: string;
  errors?: string[];
  details?: string;
}
