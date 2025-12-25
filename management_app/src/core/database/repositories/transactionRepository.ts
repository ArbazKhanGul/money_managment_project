// Transaction Repository - SQLite operations for transactions

import {
  query,
  queryFirst,
  insert,
  update,
  remove,
  generateId,
} from '../database';
import type { Transaction } from '@app-types/api.types';

const TABLE = 'transactions';

export interface LocalTransaction {
  id: string;
  user_id: string;
  account_id: string;
  to_account_id?: string;
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  description: string;
  category?: string;
  date: string;
  notes?: string;
  tags?: string;
  attachment?: string;
  created_at: string;
  updated_at: string;
  synced_at?: string;
  is_dirty: number;
}

export const transactionRepository = {
  // Get all transactions
  getAll: (userId: string, limit = 50, offset = 0): LocalTransaction[] => {
    return query<LocalTransaction>(
      `SELECT * FROM ${TABLE} WHERE user_id = ? ORDER BY date DESC, created_at DESC LIMIT ? OFFSET ?`,
      [userId, limit, offset],
    );
  },

  // Get transaction by ID
  getById: (id: string): LocalTransaction | null => {
    return queryFirst<LocalTransaction>(`SELECT * FROM ${TABLE} WHERE id = ?`, [
      id,
    ]);
  },

  // Get transactions by account
  getByAccount: (accountId: string, limit = 50): LocalTransaction[] => {
    return query<LocalTransaction>(
      `SELECT * FROM ${TABLE} WHERE account_id = ? OR to_account_id = ? ORDER BY date DESC LIMIT ?`,
      [accountId, accountId, limit],
    );
  },

  // Get transactions by date range
  getByDateRange: (
    userId: string,
    startDate: string,
    endDate: string,
  ): LocalTransaction[] => {
    return query<LocalTransaction>(
      `SELECT * FROM ${TABLE} WHERE user_id = ? AND date BETWEEN ? AND ? ORDER BY date DESC`,
      [userId, startDate, endDate],
    );
  },

  // Get transactions by type
  getByType: (userId: string, type: string, limit = 50): LocalTransaction[] => {
    return query<LocalTransaction>(
      `SELECT * FROM ${TABLE} WHERE user_id = ? AND type = ? ORDER BY date DESC LIMIT ?`,
      [userId, type, limit],
    );
  },

  // Get transactions by category
  getByCategory: (userId: string, category: string): LocalTransaction[] => {
    return query<LocalTransaction>(
      `SELECT * FROM ${TABLE} WHERE user_id = ? AND category = ? ORDER BY date DESC`,
      [userId, category],
    );
  },

  // Search transactions
  search: (userId: string, searchTerm: string): LocalTransaction[] => {
    const term = `%${searchTerm}%`;
    return query<LocalTransaction>(
      `SELECT * FROM ${TABLE} WHERE user_id = ? AND (description LIKE ? OR notes LIKE ? OR category LIKE ?) ORDER BY date DESC`,
      [userId, term, term, term],
    );
  },

  // Get monthly summary
  getMonthlySummary: (userId: string, year: number, month: number) => {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month).padStart(2, '0')}-31`;

    return queryFirst<{ income: number; expense: number }>(
      `SELECT 
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expense
      FROM ${TABLE} 
      WHERE user_id = ? AND date BETWEEN ? AND ?`,
      [userId, startDate, endDate],
    );
  },

  // Get category totals
  getCategoryTotals: (
    userId: string,
    startDate: string,
    endDate: string,
    type = 'expense',
  ) => {
    return query<{ category: string; total: number; count: number }>(
      `SELECT category, SUM(amount) as total, COUNT(*) as count 
       FROM ${TABLE} 
       WHERE user_id = ? AND type = ? AND date BETWEEN ? AND ?
       GROUP BY category 
       ORDER BY total DESC`,
      [userId, type, startDate, endDate],
    );
  },

  // Create transaction
  create: (
    data: Omit<
      LocalTransaction,
      'id' | 'created_at' | 'updated_at' | 'is_dirty'
    >,
  ): string => {
    const now = new Date().toISOString();
    const id = generateId();

    insert(TABLE, {
      ...data,
      id,
      created_at: now,
      updated_at: now,
      is_dirty: 1, // Mark for sync
    });

    return id;
  },

  // Update transaction
  update: (id: string, data: Partial<LocalTransaction>): number => {
    const now = new Date().toISOString();
    return update(TABLE, { ...data, updated_at: now, is_dirty: 1 }, 'id = ?', [
      id,
    ]);
  },

  // Delete transaction
  delete: (id: string): number => {
    return remove(TABLE, 'id = ?', [id]);
  },

  // Get unsynced transactions
  getUnsynced: (): LocalTransaction[] => {
    return query<LocalTransaction>(`SELECT * FROM ${TABLE} WHERE is_dirty = 1`);
  },

  // Mark as synced
  markSynced: (id: string, serverId?: string): number => {
    const now = new Date().toISOString();
    return update(
      TABLE,
      { synced_at: now, is_dirty: 0, ...(serverId && { id: serverId }) },
      'id = ?',
      [id],
    );
  },

  // Bulk insert from server
  bulkUpsert: (transactions: LocalTransaction[]): void => {
    transactions.forEach(t => {
      const existing = queryFirst<{ id: string }>(
        `SELECT id FROM ${TABLE} WHERE id = ?`,
        [t.id],
      );

      if (existing) {
        update(TABLE, { ...t, is_dirty: 0 }, 'id = ?', [t.id]);
      } else {
        insert(TABLE, { ...t, is_dirty: 0 });
      }
    });
  },
};
