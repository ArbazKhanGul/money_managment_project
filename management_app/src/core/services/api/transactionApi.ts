import { api } from './apiClient';
import type {
  ApiResponse,
  PaginatedResponse,
  Transaction,
  TransactionType,
  RecurringDetails,
  QueryParams,
} from '@app-types/api.types';

export interface CreateTransactionData {
  type: TransactionType;
  amount: number;
  currency?: string;
  description: string;
  date?: string;
  category: string;
  account: string;
  toAccount?: string; // For transfers
  notes?: string;
  isRecurring?: boolean;
  recurringDetails?: Omit<RecurringDetails, 'lastProcessed' | 'nextDue'>;
  tags?: string[];
}

export interface UpdateTransactionData extends Partial<CreateTransactionData> {}

export interface TransactionFilters extends QueryParams {
  type?: TransactionType;
  accountId?: string;
  categoryId?: string;
  minAmount?: number;
  maxAmount?: number;
}

// Transaction API endpoints
export const transactionApi = {
  // Get all transactions
  getTransactions: async (
    params?: TransactionFilters,
  ): Promise<PaginatedResponse<Transaction>> => {
    const response = await api.get<PaginatedResponse<Transaction>>(
      '/transactions',
      params,
    );
    return response.data;
  },

  // Get single transaction by ID
  getTransaction: async (
    transactionId: string,
  ): Promise<ApiResponse<Transaction>> => {
    const response = await api.get<ApiResponse<Transaction>>(
      `/transactions/${transactionId}`,
    );
    return response.data;
  },

  // Create new transaction
  createTransaction: async (
    data: CreateTransactionData,
  ): Promise<ApiResponse<Transaction>> => {
    const response = await api.post<ApiResponse<Transaction>>(
      '/transactions',
      data,
    );
    return response.data;
  },

  // Update transaction
  updateTransaction: async (
    transactionId: string,
    data: UpdateTransactionData,
  ): Promise<ApiResponse<Transaction>> => {
    const response = await api.put<ApiResponse<Transaction>>(
      `/transactions/${transactionId}`,
      data,
    );
    return response.data;
  },

  // Delete transaction
  deleteTransaction: async (
    transactionId: string,
  ): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(
      `/transactions/${transactionId}`,
    );
    return response.data;
  },

  // Get transaction stats
  getTransactionStats: async (params?: {
    startDate?: string;
    endDate?: string;
    accountId?: string;
  }): Promise<
    ApiResponse<{
      totalIncome: number;
      totalExpenses: number;
      netBalance: number;
      byCategory: { category: string; type: string; amount: number }[];
      byDay: { date: string; income: number; expense: number }[];
      count: number;
    }>
  > => {
    const response = await api.get<
      ApiResponse<{
        totalIncome: number;
        totalExpenses: number;
        netBalance: number;
        byCategory: { category: string; type: string; amount: number }[];
        byDay: { date: string; income: number; expense: number }[];
        count: number;
      }>
    >('/transactions/stats', params);
    return response.data;
  },

  // Get transactions for a specific account
  getAccountTransactions: async (
    accountId: string,
    params?: QueryParams,
  ): Promise<PaginatedResponse<Transaction>> => {
    const response = await api.get<PaginatedResponse<Transaction>>(
      `/accounts/${accountId}/transactions`,
      params,
    );
    return response.data;
  },
};
