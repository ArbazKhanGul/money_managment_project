import { api } from './apiClient';
import type {
  ApiResponse,
  PaginatedResponse,
  Account,
  AccountType,
  QueryParams,
} from '@app-types/api.types';

export interface CreateAccountData {
  name: string;
  type: AccountType;
  institution?: string;
  balance?: number;
  currency?: string;
  color?: string;
  icon?: string;
  isDefault?: boolean;
  includeInTotal?: boolean;
}

export interface UpdateAccountData extends Partial<CreateAccountData> {}

// Account API endpoints
export const accountApi = {
  // Get all accounts
  getAccounts: async (
    params?: QueryParams,
  ): Promise<PaginatedResponse<Account>> => {
    const response = await api.get<PaginatedResponse<Account>>(
      '/accounts',
      params,
    );
    return response.data;
  },

  // Get single account by ID
  getAccount: async (accountId: string): Promise<ApiResponse<Account>> => {
    const response = await api.get<ApiResponse<Account>>(
      `/accounts/${accountId}`,
    );
    return response.data;
  },

  // Create new account
  createAccount: async (
    data: CreateAccountData,
  ): Promise<ApiResponse<Account>> => {
    const response = await api.post<ApiResponse<Account>>('/accounts', data);
    return response.data;
  },

  // Update account
  updateAccount: async (
    accountId: string,
    data: UpdateAccountData,
  ): Promise<ApiResponse<Account>> => {
    const response = await api.put<ApiResponse<Account>>(
      `/accounts/${accountId}`,
      data,
    );
    return response.data;
  },

  // Delete account
  deleteAccount: async (accountId: string): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(
      `/accounts/${accountId}`,
    );
    return response.data;
  },

  // Update account balance (manual adjustment)
  updateBalance: async (
    accountId: string,
    balance: number,
    notes?: string,
  ): Promise<ApiResponse<Account>> => {
    const response = await api.put<ApiResponse<Account>>(
      `/accounts/${accountId}/balance`,
      { balance, notes },
    );
    return response.data;
  },

  // Set account as default
  setDefault: async (accountId: string): Promise<ApiResponse<Account>> => {
    const response = await api.post<ApiResponse<Account>>(
      `/accounts/${accountId}/default`,
    );
    return response.data;
  },

  // Get accounts summary
  getAccountsSummary: async (): Promise<
    ApiResponse<{
      totalBalance: number;
      byType: { type: AccountType; count: number; balance: number }[];
      accounts: Account[];
    }>
  > => {
    const response = await api.get<
      ApiResponse<{
        totalBalance: number;
        byType: { type: AccountType; count: number; balance: number }[];
        accounts: Account[];
      }>
    >('/accounts/summary');
    return response.data;
  },

  // Transfer between accounts
  transfer: async (data: {
    fromAccount: string;
    toAccount: string;
    amount: number;
    description?: string;
    date?: string;
  }): Promise<ApiResponse<{ fromAccount: Account; toAccount: Account }>> => {
    const response = await api.post<
      ApiResponse<{ fromAccount: Account; toAccount: Account }>
    >('/accounts/transfer', data);
    return response.data;
  },
};
