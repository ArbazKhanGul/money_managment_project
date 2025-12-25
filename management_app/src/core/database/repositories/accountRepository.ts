// Account Repository - SQLite operations for accounts

import {
  query,
  queryFirst,
  insert,
  update,
  remove,
  generateId,
  execute,
} from '../database';

export interface LocalAccount {
  id: string;
  user_id: string;
  name: string;
  type: string;
  balance: number;
  currency: string;
  institution?: string;
  color?: string;
  icon?: string;
  is_active: number;
  created_at: string;
  updated_at: string;
  synced_at?: string;
  is_dirty: number;
}

const TABLE = 'accounts';

export const accountRepository = {
  // Get all accounts
  getAll: (userId: string): LocalAccount[] => {
    return query<LocalAccount>(
      `SELECT * FROM ${TABLE} WHERE user_id = ? AND is_active = 1 ORDER BY name`,
      [userId],
    );
  },

  // Get account by ID
  getById: (id: string): LocalAccount | null => {
    return queryFirst<LocalAccount>(`SELECT * FROM ${TABLE} WHERE id = ?`, [
      id,
    ]);
  },

  // Get total balance
  getTotalBalance: (userId: string): number => {
    const result = queryFirst<{ total: number }>(
      `SELECT COALESCE(SUM(balance), 0) as total FROM ${TABLE} WHERE user_id = ? AND is_active = 1`,
      [userId],
    );
    return result?.total || 0;
  },

  // Get balances by type
  getBalancesByType: (userId: string) => {
    return query<{ type: string; total: number; count: number }>(
      `SELECT type, SUM(balance) as total, COUNT(*) as count 
       FROM ${TABLE} 
       WHERE user_id = ? AND is_active = 1
       GROUP BY type`,
      [userId],
    );
  },

  // Create account
  create: (
    data: Omit<
      LocalAccount,
      'id' | 'created_at' | 'updated_at' | 'is_dirty' | 'is_active'
    >,
  ): string => {
    const now = new Date().toISOString();
    const id = generateId();

    insert(TABLE, {
      ...data,
      id,
      is_active: 1,
      created_at: now,
      updated_at: now,
      is_dirty: 1,
    });

    return id;
  },

  // Update account
  update: (id: string, data: Partial<LocalAccount>): number => {
    const now = new Date().toISOString();
    return update(TABLE, { ...data, updated_at: now, is_dirty: 1 }, 'id = ?', [
      id,
    ]);
  },

  // Update balance
  updateBalance: (id: string, amount: number, isAdd = true): number => {
    const operator = isAdd ? '+' : '-';
    return execute(
      `UPDATE ${TABLE} SET balance = balance ${operator} ?, updated_at = ?, is_dirty = 1 WHERE id = ?`,
      [Math.abs(amount), new Date().toISOString(), id],
    );
  },

  // Soft delete account
  delete: (id: string): number => {
    return update(TABLE, { is_active: 0, is_dirty: 1 }, 'id = ?', [id]);
  },

  // Get unsynced accounts
  getUnsynced: (): LocalAccount[] => {
    return query<LocalAccount>(`SELECT * FROM ${TABLE} WHERE is_dirty = 1`);
  },

  // Mark as synced
  markSynced: (id: string): number => {
    const now = new Date().toISOString();
    return update(TABLE, { synced_at: now, is_dirty: 0 }, 'id = ?', [id]);
  },

  // Bulk upsert from server
  bulkUpsert: (accounts: LocalAccount[]): void => {
    accounts.forEach(a => {
      const existing = queryFirst<{ id: string }>(
        `SELECT id FROM ${TABLE} WHERE id = ?`,
        [a.id],
      );

      if (existing) {
        update(TABLE, { ...a, is_dirty: 0 }, 'id = ?', [a.id]);
      } else {
        insert(TABLE, { ...a, is_dirty: 0 });
      }
    });
  },
};
