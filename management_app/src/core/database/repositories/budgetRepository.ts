// Budget Repository - SQLite operations for budgets

import {
  query,
  queryFirst,
  insert,
  update,
  remove,
  generateId,
} from '../database';

export interface LocalBudget {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  spent: number;
  category?: string;
  period: string;
  start_date?: string;
  end_date?: string;
  alert_threshold: number;
  is_active: number;
  created_at: string;
  updated_at: string;
  synced_at?: string;
  is_dirty: number;
}

const TABLE = 'budgets';

export const budgetRepository = {
  // Get all active budgets
  getAll: (userId: string): LocalBudget[] => {
    return query<LocalBudget>(
      `SELECT * FROM ${TABLE} WHERE user_id = ? AND is_active = 1 ORDER BY created_at DESC`,
      [userId],
    );
  },

  // Get budget by ID
  getById: (id: string): LocalBudget | null => {
    return queryFirst<LocalBudget>(`SELECT * FROM ${TABLE} WHERE id = ?`, [id]);
  },

  // Get budget by category
  getByCategory: (userId: string, category: string): LocalBudget | null => {
    return queryFirst<LocalBudget>(
      `SELECT * FROM ${TABLE} WHERE user_id = ? AND category = ? AND is_active = 1`,
      [userId, category],
    );
  },

  // Get budget summary
  getSummary: (userId: string) => {
    return queryFirst<{
      total_budget: number;
      total_spent: number;
      budgets_count: number;
      over_budget_count: number;
    }>(
      `SELECT 
        COALESCE(SUM(amount), 0) as total_budget,
        COALESCE(SUM(spent), 0) as total_spent,
        COUNT(*) as budgets_count,
        SUM(CASE WHEN spent > amount THEN 1 ELSE 0 END) as over_budget_count
      FROM ${TABLE} 
      WHERE user_id = ? AND is_active = 1`,
      [userId],
    );
  },

  // Create budget
  create: (
    data: Omit<
      LocalBudget,
      'id' | 'created_at' | 'updated_at' | 'is_dirty' | 'is_active' | 'spent'
    >,
  ): string => {
    const now = new Date().toISOString();
    const id = generateId();

    insert(TABLE, {
      ...data,
      id,
      spent: 0,
      is_active: 1,
      alert_threshold: data.alert_threshold || 80,
      created_at: now,
      updated_at: now,
      is_dirty: 1,
    });

    return id;
  },

  // Update budget
  update: (id: string, data: Partial<LocalBudget>): number => {
    const now = new Date().toISOString();
    return update(TABLE, { ...data, updated_at: now, is_dirty: 1 }, 'id = ?', [
      id,
    ]);
  },

  // Update spent amount
  updateSpent: (id: string, amount: number): number => {
    const now = new Date().toISOString();
    return update(
      TABLE,
      { spent: amount, updated_at: now, is_dirty: 1 },
      'id = ?',
      [id],
    );
  },

  // Add to spent
  addToSpent: (id: string, amount: number): number => {
    const budget = budgetRepository.getById(id);
    if (!budget) return 0;
    return budgetRepository.updateSpent(id, budget.spent + amount);
  },

  // Delete budget (soft delete)
  delete: (id: string): number => {
    return update(TABLE, { is_active: 0, is_dirty: 1 }, 'id = ?', [id]);
  },

  // Get unsynced
  getUnsynced: (): LocalBudget[] => {
    return query<LocalBudget>(`SELECT * FROM ${TABLE} WHERE is_dirty = 1`);
  },

  // Reset all budgets for new period
  resetForNewPeriod: (userId: string, period: string): number => {
    const now = new Date().toISOString();
    const result = query<{ id: string }>(
      `SELECT id FROM ${TABLE} WHERE user_id = ? AND period = ? AND is_active = 1`,
      [userId, period],
    );

    let affected = 0;
    result.forEach(b => {
      affected += update(
        TABLE,
        { spent: 0, updated_at: now, is_dirty: 1 },
        'id = ?',
        [b.id],
      );
    });

    return affected;
  },
};
