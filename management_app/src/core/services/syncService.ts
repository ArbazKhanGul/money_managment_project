// Sync Service - Handles data synchronization between local SQLite and server

import {
  transactionRepository,
  accountRepository,
  groupRepository,
  budgetRepository,
  goalRepository,
} from '../database';
import { transactionApi } from '../services/api/transactionApi';
import { accountApi } from '../services/api/accountApi';
import { groupApi } from '../services/api/groupApi';
import { budgetApi } from '../services/api/budgetApi';
import { goalApi } from '../services/api/goalApi';
import { storage } from '../utils/storage';
import { STORAGE_KEYS } from '../config/constants';
import NetInfo from '@react-native-community/netinfo';

export interface SyncStatus {
  lastSyncAt: string | null;
  isSyncing: boolean;
  pendingChanges: number;
  error: string | null;
}

class SyncService {
  private isSyncing = false;
  private lastSyncAt: string | null = null;

  constructor() {
    this.lastSyncAt = storage.getString(STORAGE_KEYS.LAST_SYNC_AT) || null;
  }

  // Check if online
  async isOnline(): Promise<boolean> {
    try {
      const state = await NetInfo.fetch();
      return state.isConnected === true;
    } catch {
      return false;
    }
  }

  // Get sync status
  getStatus(): SyncStatus {
    const transactions = transactionRepository.getUnsynced();
    const accounts = accountRepository.getUnsynced();
    const { groups, expenses } = groupRepository.getUnsynced();
    const budgets = budgetRepository.getUnsynced();
    const goals = goalRepository.getUnsynced();

    return {
      lastSyncAt: this.lastSyncAt,
      isSyncing: this.isSyncing,
      pendingChanges:
        transactions.length +
        accounts.length +
        groups.length +
        expenses.length +
        budgets.length +
        goals.length,
      error: null,
    };
  }

  // Sync all data
  async syncAll(): Promise<{ success: boolean; error?: string }> {
    if (this.isSyncing) {
      return { success: false, error: 'Sync already in progress' };
    }

    const online = await this.isOnline();
    if (!online) {
      return { success: false, error: 'No internet connection' };
    }

    this.isSyncing = true;

    try {
      // Sync in order of dependencies
      await this.syncAccounts();
      await this.syncTransactions();
      await this.syncGroups();
      await this.syncBudgets();
      await this.syncGoals();

      // Update last sync time
      this.lastSyncAt = new Date().toISOString();
      storage.set(STORAGE_KEYS.LAST_SYNC_AT, this.lastSyncAt);

      this.isSyncing = false;
      return { success: true };
    } catch (error: any) {
      this.isSyncing = false;
      return { success: false, error: error.message || 'Sync failed' };
    }
  }

  // Sync accounts
  private async syncAccounts(): Promise<void> {
    const unsynced = accountRepository.getUnsynced();

    for (const account of unsynced) {
      try {
        if (account.id.startsWith('local_')) {
          // Create on server
          const response = await accountApi.createAccount({
            name: account.name,
            type: account.type,
            balance: account.balance,
            currency: account.currency,
            institution: account.institution,
            color: account.color,
            icon: account.icon,
          });

          if (response.data?._id) {
            // Update local with server ID
            accountRepository.update(account.id, {
              synced_at: new Date().toISOString(),
            });
          }
        } else {
          // Update on server
          await accountApi.updateAccount(account.id, {
            name: account.name,
            type: account.type,
            balance: account.balance,
          });
          accountRepository.markSynced(account.id);
        }
      } catch (error) {
        console.error(`Failed to sync account ${account.id}:`, error);
      }
    }
  }

  // Sync transactions
  private async syncTransactions(): Promise<void> {
    const unsynced = transactionRepository.getUnsynced();

    for (const transaction of unsynced) {
      try {
        if (transaction.id.startsWith('local_')) {
          // Create on server
          const response = await transactionApi.createTransaction({
            description: transaction.description,
            amount: transaction.amount,
            type: transaction.type,
            category: transaction.category,
            date: transaction.date,
            account: transaction.account_id,
            notes: transaction.notes,
          });

          if (response.data?._id) {
            transactionRepository.markSynced(transaction.id, response.data._id);
          }
        } else {
          // Update on server
          await transactionApi.updateTransaction(transaction.id, {
            description: transaction.description,
            amount: transaction.amount,
            category: transaction.category,
          });
          transactionRepository.markSynced(transaction.id);
        }
      } catch (error) {
        console.error(`Failed to sync transaction ${transaction.id}:`, error);
      }
    }
  }

  // Sync groups
  private async syncGroups(): Promise<void> {
    const { groups, expenses } = groupRepository.getUnsynced();

    // Sync groups first
    for (const group of groups) {
      try {
        if (group.id.startsWith('local_')) {
          const response = await groupApi.createGroup({
            name: group.name,
            description: group.description,
            type: group.type,
            currency: group.currency,
          });

          if (response.data?._id) {
            groupRepository.update(group.id, {
              synced_at: new Date().toISOString(),
            });
          }
        }
      } catch (error) {
        console.error(`Failed to sync group ${group.id}:`, error);
      }
    }
  }

  // Sync budgets
  private async syncBudgets(): Promise<void> {
    const unsynced = budgetRepository.getUnsynced();

    for (const budget of unsynced) {
      try {
        if (budget.id.startsWith('local_')) {
          const response = await budgetApi.createBudget({
            name: budget.name,
            amount: budget.amount,
            category: budget.category,
            period: budget.period,
            alertThreshold: budget.alert_threshold,
          });

          if (response.data?._id) {
            budgetRepository.update(budget.id, {
              synced_at: new Date().toISOString(),
            });
          }
        }
      } catch (error) {
        console.error(`Failed to sync budget ${budget.id}:`, error);
      }
    }
  }

  // Sync goals
  private async syncGoals(): Promise<void> {
    const unsynced = goalRepository.getUnsynced();

    for (const goal of unsynced) {
      try {
        if (goal.id.startsWith('local_')) {
          const response = await goalApi.createGoal({
            name: goal.name,
            description: goal.description,
            targetAmount: goal.target_amount,
            targetDate: goal.target_date,
            category: goal.category,
            color: goal.color,
            icon: goal.icon,
          });

          if (response.data?._id) {
            goalRepository.update(goal.id, {
              synced_at: new Date().toISOString(),
            });
          }
        }
      } catch (error) {
        console.error(`Failed to sync goal ${goal.id}:`, error);
      }
    }
  }

  // Pull data from server
  async pullFromServer(userId: string): Promise<void> {
    const online = await this.isOnline();
    if (!online) return;

    try {
      // Pull accounts
      const accountsResponse = await accountApi.getAccounts();
      if (accountsResponse.data) {
        accountRepository.bulkUpsert(
          accountsResponse.data.map((a: any) => ({
            id: a._id,
            user_id: userId,
            name: a.name,
            type: a.type,
            balance: a.balance,
            currency: a.currency || 'INR',
            institution: a.institution,
            color: a.color,
            icon: a.icon,
            is_active: a.isActive ? 1 : 0,
            created_at: a.createdAt,
            updated_at: a.updatedAt,
            is_dirty: 0,
          })),
        );
      }

      // Pull transactions
      const transactionsResponse = await transactionApi.getTransactions();
      if (transactionsResponse.data) {
        transactionRepository.bulkUpsert(
          transactionsResponse.data.map((t: any) => ({
            id: t._id,
            user_id: userId,
            account_id: t.account?._id || t.account,
            type: t.type,
            amount: t.amount,
            description: t.description,
            category: t.category,
            date: t.date,
            notes: t.notes,
            created_at: t.createdAt,
            updated_at: t.updatedAt,
            is_dirty: 0,
          })),
        );
      }
    } catch (error) {
      console.error('Failed to pull from server:', error);
    }
  }
}

export const syncService = new SyncService();
