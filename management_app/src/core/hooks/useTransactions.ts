import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from '@tanstack/react-query';
import { transactionApi } from '@services/api';
import { useUIStore } from '@stores/uiStore';
import { QUERY_KEYS, PAGINATION } from '@config/constants';
import type {
  CreateTransactionData,
  UpdateTransactionData,
  TransactionFilters,
} from '@services/api/transactionApi';

// Get all transactions (paginated)
export const useTransactions = (params?: TransactionFilters) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.TRANSACTIONS, params],
    queryFn: () => transactionApi.getTransactions(params),
  });
};

// Get transactions with infinite scroll
export const useInfiniteTransactions = (
  params?: Omit<TransactionFilters, 'page'>,
) => {
  return useInfiniteQuery({
    queryKey: [...QUERY_KEYS.TRANSACTIONS, 'infinite', params],
    queryFn: ({ pageParam = 1 }) =>
      transactionApi.getTransactions({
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

// Get single transaction
export const useTransaction = (transactionId: string) => {
  return useQuery({
    queryKey: QUERY_KEYS.TRANSACTION(transactionId),
    queryFn: () => transactionApi.getTransaction(transactionId),
    enabled: !!transactionId,
  });
};

// Get transaction summary
export const useTransactionSummary = (params?: {
  startDate?: string;
  endDate?: string;
  accountId?: string;
}) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.TRANSACTIONS, 'summary', params],
    queryFn: () => transactionApi.getTransactionSummary(params),
  });
};

// Get account transactions
export const useAccountTransactions = (
  accountId: string,
  params?: TransactionFilters,
) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.ACCOUNT(accountId), 'transactions', params],
    queryFn: () => transactionApi.getAccountTransactions(accountId, params),
    enabled: !!accountId,
  });
};

// Create transaction
export const useCreateTransaction = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (data: CreateTransactionData) =>
      transactionApi.createTransaction(data),
    onSuccess: response => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TRANSACTIONS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS }); // Update account balances

      const type = response.data?.type;
      const message =
        type === 'income'
          ? 'Income added'
          : type === 'expense'
          ? 'Expense added'
          : 'Transfer completed';
      showToast({ type: 'success', title: message });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to add transaction',
        message: error.message,
      });
    },
  });
};

// Update transaction
export const useUpdateTransaction = (transactionId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (data: UpdateTransactionData) =>
      transactionApi.updateTransaction(transactionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.TRANSACTION(transactionId),
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TRANSACTIONS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS });
      showToast({ type: 'success', title: 'Transaction updated' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to update transaction',
        message: error.message,
      });
    },
  });
};

// Delete transaction
export const useDeleteTransaction = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (transactionId: string) =>
      transactionApi.deleteTransaction(transactionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TRANSACTIONS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS });
      showToast({ type: 'success', title: 'Transaction deleted' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to delete transaction',
        message: error.message,
      });
    },
  });
};
