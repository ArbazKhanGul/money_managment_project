import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { goalApi } from '@services/api';
import { useUIStore } from '@stores/uiStore';
import { QUERY_KEYS } from '@config/constants';
import type { CreateGoalData, UpdateGoalData } from '@services/api/goalApi';
import type { QueryParams } from '@app-types/api.types';

// Get all goals
export const useGoals = (params?: QueryParams) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.GOALS, params],
    queryFn: () => goalApi.getGoals(params),
  });
};

// Get active goals
export const useActiveGoals = () => {
  return useQuery({
    queryKey: [...QUERY_KEYS.GOALS, 'active'],
    queryFn: () => goalApi.getActiveGoals(),
  });
};

// Get single goal
export const useGoal = (goalId: string) => {
  return useQuery({
    queryKey: QUERY_KEYS.GOAL(goalId),
    queryFn: () => goalApi.getGoal(goalId),
    enabled: !!goalId,
  });
};

// Get goal progress
export const useGoalProgress = (goalId: string) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.GOAL(goalId), 'progress'],
    queryFn: () => goalApi.getGoalProgress(goalId),
    enabled: !!goalId,
  });
};

// Get goals summary
export const useGoalsSummary = () => {
  return useQuery({
    queryKey: [...QUERY_KEYS.GOALS, 'summary'],
    queryFn: () => goalApi.getGoalsSummary(),
  });
};

// Create goal
export const useCreateGoal = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (data: CreateGoalData) => goalApi.createGoal(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GOALS });
      showToast({ type: 'success', title: 'Goal created' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to create goal',
        message: error.message,
      });
    },
  });
};

// Update goal
export const useUpdateGoal = (goalId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (data: UpdateGoalData) => goalApi.updateGoal(goalId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GOAL(goalId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GOALS });
      showToast({ type: 'success', title: 'Goal updated' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to update goal',
        message: error.message,
      });
    },
  });
};

// Delete goal
export const useDeleteGoal = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (goalId: string) => goalApi.deleteGoal(goalId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GOALS });
      showToast({ type: 'success', title: 'Goal deleted' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to delete goal',
        message: error.message,
      });
    },
  });
};

// Add contribution to goal
export const useAddGoalContribution = (goalId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: ({ amount, notes }: { amount: number; notes?: string }) =>
      goalApi.addContribution(goalId, amount, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GOAL(goalId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GOALS });
      showToast({ type: 'success', title: 'Contribution added' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to add contribution',
        message: error.message,
      });
    },
  });
};

// Withdraw from goal
export const useWithdrawFromGoal = (goalId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: ({ amount, reason }: { amount: number; reason?: string }) =>
      goalApi.withdrawFromGoal(goalId, amount, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GOAL(goalId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GOALS });
      showToast({ type: 'success', title: 'Withdrawal successful' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to withdraw',
        message: error.message,
      });
    },
  });
};

// Complete goal
export const useCompleteGoal = (goalId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: () => goalApi.completeGoal(goalId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GOAL(goalId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GOALS });
      showToast({ type: 'success', title: '🎉 Goal completed!' });
    },
    onError: (error: Error) => {
      showToast({ type: 'error', title: 'Failed', message: error.message });
    },
  });
};
