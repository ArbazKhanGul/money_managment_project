import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { budgetApi } from '@services/api';
import { useUIStore } from '@stores/uiStore';
import { QUERY_KEYS } from '@config/constants';
import type {
  CreateBudgetData,
  UpdateBudgetData,
} from '@services/api/budgetApi';
import type { QueryParams } from '@app-types/api.types';

// Get all budgets
export const useBudgets = (params?: QueryParams) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.BUDGETS, params],
    queryFn: () => budgetApi.getBudgets(params),
  });
};

// Get active budgets
export const useActiveBudgets = () => {
  return useQuery({
    queryKey: [...QUERY_KEYS.BUDGETS, 'active'],
    queryFn: () => budgetApi.getActiveBudgets(),
  });
};

// Get single budget
export const useBudget = (budgetId: string) => {
  return useQuery({
    queryKey: QUERY_KEYS.BUDGET(budgetId),
    queryFn: () => budgetApi.getBudget(budgetId),
    enabled: !!budgetId,
  });
};

// Get budget progress
export const useBudgetProgress = (budgetId: string) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.BUDGET(budgetId), 'progress'],
    queryFn: () => budgetApi.getBudgetProgress(budgetId),
    enabled: !!budgetId,
  });
};

// Get budgets summary
export const useBudgetsSummary = () => {
  return useQuery({
    queryKey: [...QUERY_KEYS.BUDGETS, 'summary'],
    queryFn: () => budgetApi.getBudgetSummary(),
  });
};

// Create budget
export const useCreateBudget = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (data: CreateBudgetData) => budgetApi.createBudget(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.BUDGETS });
      showToast({ type: 'success', title: 'Budget created' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to create budget',
        message: error.message,
      });
    },
  });
};

// Update budget
export const useUpdateBudget = (budgetId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (data: UpdateBudgetData) =>
      budgetApi.updateBudget(budgetId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.BUDGET(budgetId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.BUDGETS });
      showToast({ type: 'success', title: 'Budget updated' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to update budget',
        message: error.message,
      });
    },
  });
};

// Delete budget
export const useDeleteBudget = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (budgetId: string) => budgetApi.deleteBudget(budgetId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.BUDGETS });
      showToast({ type: 'success', title: 'Budget deleted' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to delete budget',
        message: error.message,
      });
    },
  });
};
