import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from '@tanstack/react-query';
import { expenseApi } from '@services/api';
import { useUIStore } from '@stores/uiStore';
import { QUERY_KEYS, PAGINATION } from '@config/constants';
import type {
  CreateExpenseData,
  UpdateExpenseData,
  ExpenseFilters,
} from '@services/api/expenseApi';

// Get all expenses (paginated)
export const useExpenses = (params?: ExpenseFilters) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.EXPENSES, params],
    queryFn: () => expenseApi.getExpenses(params),
  });
};

// Get expenses with infinite scroll
export const useInfiniteExpenses = (params?: Omit<ExpenseFilters, 'page'>) => {
  return useInfiniteQuery({
    queryKey: [...QUERY_KEYS.EXPENSES, 'infinite', params],
    queryFn: ({ pageParam = 1 }) =>
      expenseApi.getExpenses({
        ...params,
        page: pageParam,
        limit: PAGINATION.DEFAULT_LIMIT,
      }),
    getNextPageParam: lastPage => {
      if (lastPage.pagination.hasNext) {
        return lastPage.pagination.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  });
};

// Get single expense
export const useExpense = (expenseId: string) => {
  return useQuery({
    queryKey: QUERY_KEYS.EXPENSE(expenseId),
    queryFn: () => expenseApi.getExpense(expenseId),
    enabled: !!expenseId,
  });
};

// Get recent expenses
export const useRecentExpenses = (limit?: number) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.EXPENSES, 'recent', limit],
    queryFn: () => expenseApi.getRecentExpenses(limit),
  });
};

// Get expense summary
export const useExpenseSummary = (params?: {
  startDate?: string;
  endDate?: string;
  groupId?: string;
}) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.EXPENSES, 'summary', params],
    queryFn: () => expenseApi.getExpenseSummary(params),
  });
};

// Create expense
export const useCreateExpense = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (data: CreateExpenseData) => expenseApi.createExpense(data),
    onSuccess: response => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.EXPENSES });

      // Invalidate group-related queries if expense is in a group
      if (response.data?.group) {
        const groupId =
          typeof response.data.group === 'string'
            ? response.data.group
            : response.data.group._id;
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.GROUP_EXPENSES(groupId),
        });
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.GROUP_BALANCES(groupId),
        });
      }

      showToast({ type: 'success', title: 'Expense added' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to add expense',
        message: error.message,
      });
    },
  });
};

// Update expense
export const useUpdateExpense = (expenseId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (data: UpdateExpenseData) =>
      expenseApi.updateExpense(expenseId, data),
    onSuccess: response => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.EXPENSE(expenseId),
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.EXPENSES });

      if (response.data?.group) {
        const groupId =
          typeof response.data.group === 'string'
            ? response.data.group
            : response.data.group._id;
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.GROUP_EXPENSES(groupId),
        });
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.GROUP_BALANCES(groupId),
        });
      }

      showToast({ type: 'success', title: 'Expense updated' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to update expense',
        message: error.message,
      });
    },
  });
};

// Delete expense
export const useDeleteExpense = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (expenseId: string) => expenseApi.deleteExpense(expenseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.EXPENSES });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.GROUPS }); // Refresh group balances
      showToast({ type: 'success', title: 'Expense deleted' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to delete expense',
        message: error.message,
      });
    },
  });
};

// Upload receipt
export const useUploadReceipt = (expenseId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (formData: FormData) =>
      expenseApi.uploadReceipt(expenseId, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.EXPENSE(expenseId),
      });
      showToast({ type: 'success', title: 'Receipt uploaded' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to upload receipt',
        message: error.message,
      });
    },
  });
};

// Mark split as paid
export const useMarkSplitPaid = (expenseId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (userId: string) => expenseApi.markSplitPaid(expenseId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.EXPENSE(expenseId),
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.EXPENSES });
      showToast({ type: 'success', title: 'Marked as paid' });
    },
    onError: (error: Error) => {
      showToast({ type: 'error', title: 'Failed', message: error.message });
    },
  });
};
