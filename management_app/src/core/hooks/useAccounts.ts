import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { accountApi } from '@services/api';
import { useUIStore } from '@stores/uiStore';
import { QUERY_KEYS } from '@config/constants';
import type {
  CreateAccountData,
  UpdateAccountData,
} from '@services/api/accountApi';
import type { QueryParams } from '@app-types/api.types';

// Get all accounts
export const useAccounts = (params?: QueryParams) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.ACCOUNTS, params],
    queryFn: () => accountApi.getAccounts(params),
  });
};

// Get single account
export const useAccount = (accountId: string) => {
  return useQuery({
    queryKey: QUERY_KEYS.ACCOUNT(accountId),
    queryFn: () => accountApi.getAccount(accountId),
    enabled: !!accountId,
  });
};

// Get accounts summary
export const useAccountsSummary = () => {
  return useQuery({
    queryKey: [...QUERY_KEYS.ACCOUNTS, 'summary'],
    queryFn: () => accountApi.getAccountsSummary(),
  });
};

// Create account
export const useCreateAccount = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (data: CreateAccountData) => accountApi.createAccount(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS });
      showToast({ type: 'success', title: 'Account created' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to create account',
        message: error.message,
      });
    },
  });
};

// Update account
export const useUpdateAccount = (accountId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (data: UpdateAccountData) =>
      accountApi.updateAccount(accountId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ACCOUNT(accountId),
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS });
      showToast({ type: 'success', title: 'Account updated' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to update account',
        message: error.message,
      });
    },
  });
};

// Delete account
export const useDeleteAccount = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (accountId: string) => accountApi.deleteAccount(accountId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS });
      showToast({ type: 'success', title: 'Account deleted' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to delete account',
        message: error.message,
      });
    },
  });
};

// Update account balance
export const useUpdateAccountBalance = (accountId: string) => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: ({ balance, notes }: { balance: number; notes?: string }) =>
      accountApi.updateBalance(accountId, balance, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.ACCOUNT(accountId),
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS });
      showToast({ type: 'success', title: 'Balance updated' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Failed to update balance',
        message: error.message,
      });
    },
  });
};

// Set default account
export const useSetDefaultAccount = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (accountId: string) => accountApi.setDefault(accountId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS });
      showToast({ type: 'success', title: 'Default account updated' });
    },
    onError: (error: Error) => {
      showToast({ type: 'error', title: 'Failed', message: error.message });
    },
  });
};

// Transfer between accounts
export const useAccountTransfer = () => {
  const queryClient = useQueryClient();
  const { showToast } = useUIStore();

  return useMutation({
    mutationFn: (data: {
      fromAccount: string;
      toAccount: string;
      amount: number;
      description?: string;
      date?: string;
    }) => accountApi.transfer(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TRANSACTIONS });
      showToast({ type: 'success', title: 'Transfer completed' });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        title: 'Transfer failed',
        message: error.message,
      });
    },
  });
};
