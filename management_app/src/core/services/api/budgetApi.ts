import { api } from './apiClient';
import type {
  ApiResponse,
  PaginatedResponse,
  Budget,
  BudgetPeriod,
  QueryParams,
} from '@app-types/api.types';

export interface CreateBudgetData {
  name: string;
  amount: number;
  currency?: string;
  category?: string;
  period: BudgetPeriod;
  startDate: string;
  endDate?: string;
  alertThreshold?: number;
}

export interface UpdateBudgetData extends Partial<CreateBudgetData> {
  isActive?: boolean;
}

// Budget API endpoints
export const budgetApi = {
  // Get all budgets
  getBudgets: async (
    params?: QueryParams,
  ): Promise<PaginatedResponse<Budget>> => {
    const response = await api.get<PaginatedResponse<Budget>>(
      '/budgets',
      params,
    );
    return response.data;
  },

  // Get single budget by ID
  getBudget: async (budgetId: string): Promise<ApiResponse<Budget>> => {
    const response = await api.get<ApiResponse<Budget>>(`/budgets/${budgetId}`);
    return response.data;
  },

  // Create new budget
  createBudget: async (
    data: CreateBudgetData,
  ): Promise<ApiResponse<Budget>> => {
    const response = await api.post<ApiResponse<Budget>>('/budgets', data);
    return response.data;
  },

  // Update budget
  updateBudget: async (
    budgetId: string,
    data: UpdateBudgetData,
  ): Promise<ApiResponse<Budget>> => {
    const response = await api.put<ApiResponse<Budget>>(
      `/budgets/${budgetId}`,
      data,
    );
    return response.data;
  },

  // Delete budget
  deleteBudget: async (budgetId: string): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(
      `/budgets/${budgetId}`,
    );
    return response.data;
  },

  // Get overall budget summary
  getBudgetSummary: async (): Promise<
    ApiResponse<{
      totalBudgeted: number;
      totalSpent: number;
      totalRemaining: number;
      budgetsOnTrack: number;
      budgetsOverspent: number;
      budgetsNearLimit: number;
    }>
  > => {
    const response = await api.get<
      ApiResponse<{
        totalBudgeted: number;
        totalSpent: number;
        totalRemaining: number;
        budgetsOnTrack: number;
        budgetsOverspent: number;
        budgetsNearLimit: number;
      }>
    >('/budgets/summary');
    return response.data;
  },

  // Check budget alerts
  checkBudgetAlerts: async (): Promise<
    ApiResponse<{
      alerts: Array<{
        budgetId: string;
        budgetName: string;
        spent: number;
        limit: number;
        percentage: number;
        alertType: 'warning' | 'danger';
      }>;
    }>
  > => {
    const response = await api.get<
      ApiResponse<{
        alerts: Array<{
          budgetId: string;
          budgetName: string;
          spent: number;
          limit: number;
          percentage: number;
          alertType: 'warning' | 'danger';
        }>;
      }>
    >('/budgets/alerts');
    return response.data;
  },
};
