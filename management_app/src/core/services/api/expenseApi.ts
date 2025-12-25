import { api } from './apiClient';
import type {
  ApiResponse,
  PaginatedResponse,
  Expense,
  SplitType,
  ExpenseSplit,
  RecurringDetails,
  QueryParams,
} from '@app-types/api.types';

export interface CreateExpenseData {
  description: string;
  amount: number;
  currency?: string;
  date?: string;
  category: string;
  paidBy: string;
  group?: string;
  splitType: SplitType;
  splits: Omit<ExpenseSplit, 'isPaid' | 'paidAt'>[];
  receipt?: string;
  notes?: string;
  isRecurring?: boolean;
  recurringDetails?: Omit<RecurringDetails, 'lastProcessed' | 'nextDue'>;
  tags?: string[];
}

export interface UpdateExpenseData extends Partial<CreateExpenseData> {}

export interface ExpenseFilters extends QueryParams {
  groupId?: string;
  categoryId?: string;
  paidBy?: string;
  minAmount?: number;
  maxAmount?: number;
}

// Expense API endpoints
export const expenseApi = {
  // Get all expenses
  getExpenses: async (
    params?: ExpenseFilters,
  ): Promise<PaginatedResponse<Expense>> => {
    const response = await api.get<PaginatedResponse<Expense>>(
      '/expenses',
      params,
    );
    return response.data;
  },

  // Get expenses for a specific group
  getGroupExpenses: async (
    groupId: string,
    params?: QueryParams,
  ): Promise<PaginatedResponse<Expense>> => {
    const response = await api.get<PaginatedResponse<Expense>>(
      `/groups/${groupId}/expenses`,
      params,
    );
    return response.data;
  },

  // Get single expense by ID
  getExpense: async (expenseId: string): Promise<ApiResponse<Expense>> => {
    const response = await api.get<ApiResponse<Expense>>(
      `/expenses/${expenseId}`,
    );
    return response.data;
  },

  // Create new expense
  createExpense: async (
    data: CreateExpenseData,
  ): Promise<ApiResponse<Expense>> => {
    const response = await api.post<ApiResponse<Expense>>('/expenses', data);
    return response.data;
  },

  // Update expense
  updateExpense: async (
    expenseId: string,
    data: UpdateExpenseData,
  ): Promise<ApiResponse<Expense>> => {
    const response = await api.put<ApiResponse<Expense>>(
      `/expenses/${expenseId}`,
      data,
    );
    return response.data;
  },

  // Delete expense
  deleteExpense: async (expenseId: string): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(
      `/expenses/${expenseId}`,
    );
    return response.data;
  },

  // Add comment to expense
  addComment: async (
    expenseId: string,
    comment: string,
  ): Promise<ApiResponse<Expense>> => {
    const response = await api.post<ApiResponse<Expense>>(
      `/expenses/${expenseId}/comments`,
      { comment },
    );
    return response.data;
  },
};
