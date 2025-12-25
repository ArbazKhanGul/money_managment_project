import { api } from './apiClient';
import type {
  ApiResponse,
  PaginatedResponse,
  Goal,
  GoalCategory,
  GoalPriority,
  AutoSaveConfig,
  QueryParams,
} from '@app-types/api.types';

export interface CreateGoalData {
  name: string;
  description?: string;
  targetAmount: number;
  currency?: string;
  category: GoalCategory;
  priority?: GoalPriority;
  startDate?: string;
  targetDate: string;
  linkedAccount?: string;
  autoSave?: Omit<AutoSaveConfig, 'nextTransfer'>;
}

export interface UpdateGoalData extends Partial<CreateGoalData> {}

// Goal API endpoints
export const goalApi = {
  // Get all goals
  getGoals: async (params?: QueryParams): Promise<PaginatedResponse<Goal>> => {
    const response = await api.get<PaginatedResponse<Goal>>('/goals', params);
    return response.data;
  },

  // Get active goals
  getActiveGoals: async (): Promise<ApiResponse<Goal[]>> => {
    const response = await api.get<ApiResponse<Goal[]>>('/goals/active');
    return response.data;
  },

  // Get single goal by ID
  getGoal: async (goalId: string): Promise<ApiResponse<Goal>> => {
    const response = await api.get<ApiResponse<Goal>>(`/goals/${goalId}`);
    return response.data;
  },

  // Create new goal
  createGoal: async (data: CreateGoalData): Promise<ApiResponse<Goal>> => {
    const response = await api.post<ApiResponse<Goal>>('/goals', data);
    return response.data;
  },

  // Update goal
  updateGoal: async (
    goalId: string,
    data: UpdateGoalData,
  ): Promise<ApiResponse<Goal>> => {
    const response = await api.put<ApiResponse<Goal>>(`/goals/${goalId}`, data);
    return response.data;
  },

  // Delete goal
  deleteGoal: async (goalId: string): Promise<ApiResponse<void>> => {
    const response = await api.delete<ApiResponse<void>>(`/goals/${goalId}`);
    return response.data;
  },

  // Add money to goal
  addContribution: async (
    goalId: string,
    amount: number,
    notes?: string,
  ): Promise<ApiResponse<Goal>> => {
    const response = await api.post<ApiResponse<Goal>>(
      `/goals/${goalId}/contribute`,
      { amount, notes },
    );
    return response.data;
  },

  // Withdraw money from goal
  withdrawFromGoal: async (
    goalId: string,
    amount: number,
    notes?: string,
  ): Promise<ApiResponse<Goal>> => {
    const response = await api.post<ApiResponse<Goal>>(
      `/goals/${goalId}/withdraw`,
      { amount, notes },
    );
    return response.data;
  },

  // Get goals summary
  getGoalsSummary: async (): Promise<
    ApiResponse<{
      totalGoals: number;
      activeGoals: number;
      completedGoals: number;
      totalTargetAmount: number;
      totalSavedAmount: number;
      overallProgress: number;
    }>
  > => {
    const response = await api.get<
      ApiResponse<{
        totalGoals: number;
        activeGoals: number;
        completedGoals: number;
        totalTargetAmount: number;
        totalSavedAmount: number;
        overallProgress: number;
      }>
    >('/goals/summary');
    return response.data;
  },
};
