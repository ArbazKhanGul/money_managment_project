// Goal Repository - SQLite operations for savings goals

import {
  query,
  queryFirst,
  insert,
  update,
  remove,
  generateId,
} from '../database';

export interface LocalGoal {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  target_amount: number;
  current_amount: number;
  category?: string;
  target_date?: string;
  status: string;
  color?: string;
  icon?: string;
  created_at: string;
  updated_at: string;
  synced_at?: string;
  is_dirty: number;
}

export interface LocalGoalContribution {
  id: string;
  goal_id: string;
  amount: number;
  date: string;
  notes?: string;
}

const TABLE = 'goals';
const CONTRIBUTION_TABLE = 'goal_contributions';

export const goalRepository = {
  // Get all active goals
  getAll: (userId: string): LocalGoal[] => {
    return query<LocalGoal>(
      `SELECT * FROM ${TABLE} WHERE user_id = ? ORDER BY created_at DESC`,
      [userId],
    );
  },

  // Get active goals only
  getActive: (userId: string): LocalGoal[] => {
    return query<LocalGoal>(
      `SELECT * FROM ${TABLE} WHERE user_id = ? AND status = 'active' ORDER BY created_at DESC`,
      [userId],
    );
  },

  // Get completed goals
  getCompleted: (userId: string): LocalGoal[] => {
    return query<LocalGoal>(
      `SELECT * FROM ${TABLE} WHERE user_id = ? AND status = 'completed' ORDER BY updated_at DESC`,
      [userId],
    );
  },

  // Get goal by ID
  getById: (id: string): LocalGoal | null => {
    return queryFirst<LocalGoal>(`SELECT * FROM ${TABLE} WHERE id = ?`, [id]);
  },

  // Get goal contributions
  getContributions: (goalId: string): LocalGoalContribution[] => {
    return query<LocalGoalContribution>(
      `SELECT * FROM ${CONTRIBUTION_TABLE} WHERE goal_id = ? ORDER BY date DESC`,
      [goalId],
    );
  },

  // Get summary
  getSummary: (userId: string) => {
    return queryFirst<{
      total_target: number;
      total_saved: number;
      active_count: number;
      completed_count: number;
    }>(
      `SELECT 
        COALESCE(SUM(target_amount), 0) as total_target,
        COALESCE(SUM(current_amount), 0) as total_saved,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_count,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_count
      FROM ${TABLE} 
      WHERE user_id = ?`,
      [userId],
    );
  },

  // Create goal
  create: (
    data: Omit<
      LocalGoal,
      | 'id'
      | 'created_at'
      | 'updated_at'
      | 'is_dirty'
      | 'current_amount'
      | 'status'
    >,
  ): string => {
    const now = new Date().toISOString();
    const id = generateId();

    insert(TABLE, {
      ...data,
      id,
      current_amount: 0,
      status: 'active',
      created_at: now,
      updated_at: now,
      is_dirty: 1,
    });

    return id;
  },

  // Update goal
  update: (id: string, data: Partial<LocalGoal>): number => {
    const now = new Date().toISOString();
    return update(TABLE, { ...data, updated_at: now, is_dirty: 1 }, 'id = ?', [
      id,
    ]);
  },

  // Add contribution
  addContribution: (goalId: string, amount: number, notes?: string): string => {
    const goal = goalRepository.getById(goalId);
    if (!goal) throw new Error('Goal not found');

    const contributionId = generateId();
    const now = new Date().toISOString();

    // Insert contribution
    insert(CONTRIBUTION_TABLE, {
      id: contributionId,
      goal_id: goalId,
      amount,
      date: now,
      notes,
    });

    // Update goal amount
    const newAmount = goal.current_amount + amount;
    const newStatus = newAmount >= goal.target_amount ? 'completed' : 'active';

    update(
      TABLE,
      {
        current_amount: newAmount,
        status: newStatus,
        updated_at: now,
        is_dirty: 1,
      },
      'id = ?',
      [goalId],
    );

    return contributionId;
  },

  // Withdraw from goal
  withdraw: (goalId: string, amount: number): number => {
    const goal = goalRepository.getById(goalId);
    if (!goal) throw new Error('Goal not found');

    const newAmount = Math.max(0, goal.current_amount - amount);
    const now = new Date().toISOString();

    // Add negative contribution for tracking
    insert(CONTRIBUTION_TABLE, {
      id: generateId(),
      goal_id: goalId,
      amount: -amount,
      date: now,
      notes: 'Withdrawal',
    });

    return update(
      TABLE,
      {
        current_amount: newAmount,
        status: 'active',
        updated_at: now,
        is_dirty: 1,
      },
      'id = ?',
      [goalId],
    );
  },

  // Delete goal
  delete: (id: string): number => {
    // Delete contributions first
    remove(CONTRIBUTION_TABLE, 'goal_id = ?', [id]);
    // Delete goal
    return remove(TABLE, 'id = ?', [id]);
  },

  // Get unsynced
  getUnsynced: (): LocalGoal[] => {
    return query<LocalGoal>(`SELECT * FROM ${TABLE} WHERE is_dirty = 1`);
  },
};
