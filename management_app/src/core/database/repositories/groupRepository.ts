// Group Repository - SQLite operations for groups

import {
  query,
  queryFirst,
  insert,
  update,
  remove,
  generateId,
  execute,
} from '../database';

export interface LocalGroup {
  id: string;
  name: string;
  description?: string;
  type?: string;
  currency: string;
  image?: string;
  simplify_debts: number;
  created_by?: string;
  created_at: string;
  updated_at: string;
  synced_at?: string;
  is_dirty: number;
}

export interface LocalGroupMember {
  id: string;
  group_id: string;
  user_id: string;
  role: string;
  joined_at: string;
}

export interface LocalExpense {
  id: string;
  group_id: string;
  description: string;
  amount: number;
  currency: string;
  category?: string;
  paid_by: string;
  split_type: string;
  date: string;
  notes?: string;
  receipt?: string;
  created_at: string;
  updated_at: string;
  synced_at?: string;
  is_dirty: number;
}

const GROUP_TABLE = 'groups';
const MEMBER_TABLE = 'group_members';
const EXPENSE_TABLE = 'expenses';

export const groupRepository = {
  // Get all groups
  getAll: (): LocalGroup[] => {
    return query<LocalGroup>(
      `SELECT * FROM ${GROUP_TABLE} ORDER BY updated_at DESC`,
    );
  },

  // Get group by ID
  getById: (id: string): LocalGroup | null => {
    return queryFirst<LocalGroup>(`SELECT * FROM ${GROUP_TABLE} WHERE id = ?`, [
      id,
    ]);
  },

  // Get group members
  getMembers: (groupId: string): LocalGroupMember[] => {
    return query<LocalGroupMember>(
      `SELECT * FROM ${MEMBER_TABLE} WHERE group_id = ?`,
      [groupId],
    );
  },

  // Get group expenses
  getExpenses: (groupId: string, limit = 50): LocalExpense[] => {
    return query<LocalExpense>(
      `SELECT * FROM ${EXPENSE_TABLE} WHERE group_id = ? ORDER BY date DESC LIMIT ?`,
      [groupId, limit],
    );
  },

  // Get total group expense
  getTotalExpense: (groupId: string): number => {
    const result = queryFirst<{ total: number }>(
      `SELECT COALESCE(SUM(amount), 0) as total FROM ${EXPENSE_TABLE} WHERE group_id = ?`,
      [groupId],
    );
    return result?.total || 0;
  },

  // Create group
  create: (
    data: Omit<LocalGroup, 'id' | 'created_at' | 'updated_at' | 'is_dirty'>,
  ): string => {
    const now = new Date().toISOString();
    const id = generateId();

    insert(GROUP_TABLE, {
      ...data,
      id,
      simplify_debts: data.simplify_debts ?? 1,
      created_at: now,
      updated_at: now,
      is_dirty: 1,
    });

    return id;
  },

  // Update group
  update: (id: string, data: Partial<LocalGroup>): number => {
    const now = new Date().toISOString();
    return update(
      GROUP_TABLE,
      { ...data, updated_at: now, is_dirty: 1 },
      'id = ?',
      [id],
    );
  },

  // Delete group
  delete: (id: string): number => {
    // Delete members first
    remove(MEMBER_TABLE, 'group_id = ?', [id]);
    // Delete expenses
    remove(EXPENSE_TABLE, 'group_id = ?', [id]);
    // Delete group
    return remove(GROUP_TABLE, 'id = ?', [id]);
  },

  // Add member
  addMember: (groupId: string, userId: string, role = 'member'): string => {
    const id = generateId();
    insert(MEMBER_TABLE, {
      id,
      group_id: groupId,
      user_id: userId,
      role,
      joined_at: new Date().toISOString(),
    });
    return id;
  },

  // Remove member
  removeMember: (groupId: string, userId: string): number => {
    return remove(MEMBER_TABLE, 'group_id = ? AND user_id = ?', [
      groupId,
      userId,
    ]);
  },

  // Create expense
  createExpense: (
    data: Omit<LocalExpense, 'id' | 'created_at' | 'updated_at' | 'is_dirty'>,
  ): string => {
    const now = new Date().toISOString();
    const id = generateId();

    insert(EXPENSE_TABLE, {
      ...data,
      id,
      split_type: data.split_type || 'equal',
      created_at: now,
      updated_at: now,
      is_dirty: 1,
    });

    return id;
  },

  // Get unsynced
  getUnsynced: (): { groups: LocalGroup[]; expenses: LocalExpense[] } => {
    return {
      groups: query<LocalGroup>(
        `SELECT * FROM ${GROUP_TABLE} WHERE is_dirty = 1`,
      ),
      expenses: query<LocalExpense>(
        `SELECT * FROM ${EXPENSE_TABLE} WHERE is_dirty = 1`,
      ),
    };
  },
};
