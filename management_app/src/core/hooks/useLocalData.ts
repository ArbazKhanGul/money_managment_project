// useLocalData - Hook for SQLite local database operations
import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  transactionRepository,
  accountRepository,
  type LocalTransaction,
  type LocalAccount,
} from '@core/database';

// Transaction hooks
export const useLocalTransactions = (userId: string, limit = 50) => {
  return useQuery({
    queryKey: ['local-transactions', userId, limit],
    queryFn: () => transactionRepository.getAll(userId, limit),
    staleTime: 1000 * 60, // 1 minute
  });
};

export const useLocalTransaction = (id: string) => {
  return useQuery({
    queryKey: ['local-transaction', id],
    queryFn: () => transactionRepository.getById(id),
    enabled: !!id,
  });
};

export const useLocalTransactionsByAccount = (
  accountId: string,
  limit = 50,
) => {
  return useQuery({
    queryKey: ['local-transactions-account', accountId, limit],
    queryFn: () => transactionRepository.getByAccount(accountId, limit),
    enabled: !!accountId,
  });
};

export const useLocalTransactionsByDateRange = (
  userId: string,
  startDate: string,
  endDate: string,
) => {
  return useQuery({
    queryKey: ['local-transactions-range', userId, startDate, endDate],
    queryFn: () =>
      transactionRepository.getByDateRange(userId, startDate, endDate),
    enabled: !!userId && !!startDate && !!endDate,
  });
};

export const useMonthlySummary = (
  userId: string,
  year: number,
  month: number,
) => {
  return useQuery({
    queryKey: ['local-monthly-summary', userId, year, month],
    queryFn: () => transactionRepository.getMonthlySummary(userId, year, month),
    enabled: !!userId,
  });
};

export const useCategoryTotals = (
  userId: string,
  startDate: string,
  endDate: string,
  type = 'expense',
) => {
  return useQuery({
    queryKey: ['local-category-totals', userId, startDate, endDate, type],
    queryFn: () =>
      transactionRepository.getCategoryTotals(userId, startDate, endDate, type),
    enabled: !!userId && !!startDate && !!endDate,
  });
};

// Transaction mutations
export const useCreateLocalTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: Omit<
        LocalTransaction,
        'id' | 'created_at' | 'updated_at' | 'is_dirty'
      >,
    ) => {
      const id = transactionRepository.create(data);
      return Promise.resolve(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['local-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['local-monthly-summary'] });
      queryClient.invalidateQueries({ queryKey: ['local-category-totals'] });
      queryClient.invalidateQueries({ queryKey: ['local-accounts'] });
    },
  });
};

export const useUpdateLocalTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<LocalTransaction>;
    }) => {
      const result = transactionRepository.update(id, data);
      return Promise.resolve(result);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['local-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['local-monthly-summary'] });
    },
  });
};

export const useDeleteLocalTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => {
      const result = transactionRepository.delete(id);
      return Promise.resolve(result);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['local-transactions'] });
      queryClient.invalidateQueries({ queryKey: ['local-monthly-summary'] });
      queryClient.invalidateQueries({ queryKey: ['local-accounts'] });
    },
  });
};

// Account hooks
export const useLocalAccounts = (userId: string) => {
  return useQuery({
    queryKey: ['local-accounts', userId],
    queryFn: () => accountRepository.getAll(userId),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useLocalAccount = (id: string) => {
  return useQuery({
    queryKey: ['local-account', id],
    queryFn: () => accountRepository.getById(id),
    enabled: !!id,
  });
};

export const useTotalBalance = (userId: string) => {
  return useQuery({
    queryKey: ['local-total-balance', userId],
    queryFn: () => accountRepository.getTotalBalance(userId),
    enabled: !!userId,
  });
};

export const useBalancesByType = (userId: string) => {
  return useQuery({
    queryKey: ['local-balances-by-type', userId],
    queryFn: () => accountRepository.getBalancesByType(userId),
    enabled: !!userId,
  });
};

// Account mutations
export const useCreateLocalAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: Omit<
        LocalAccount,
        'id' | 'created_at' | 'updated_at' | 'is_dirty' | 'is_active'
      >,
    ) => {
      const id = accountRepository.create(data);
      return Promise.resolve(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['local-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['local-total-balance'] });
    },
  });
};

export const useUpdateLocalAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<LocalAccount> }) => {
      const result = accountRepository.update(id, data);
      return Promise.resolve(result);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['local-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['local-total-balance'] });
    },
  });
};

export const useDeleteLocalAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => {
      const result = accountRepository.delete(id);
      return Promise.resolve(result);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['local-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['local-total-balance'] });
    },
  });
};

// Sync utilities
export const useUnsyncedData = () => {
  const unsyncedTransactions = transactionRepository.getUnsynced();
  const unsyncedAccounts = accountRepository.getUnsynced();

  return {
    transactions: unsyncedTransactions,
    accounts: unsyncedAccounts,
    totalUnsynced: unsyncedTransactions.length + unsyncedAccounts.length,
    hasUnsynced: unsyncedTransactions.length > 0 || unsyncedAccounts.length > 0,
  };
};
