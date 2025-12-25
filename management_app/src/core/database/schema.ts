// SQLite Database Schema
// Using op-sqlite for best performance

export const DATABASE_NAME = 'moneymanager.db';
export const DATABASE_VERSION = 1;

// Schema creation queries
export const CREATE_TABLES = `
-- Users table (cached from server)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  avatar TEXT,
  phone TEXT,
  currency TEXT DEFAULT 'INR',
  created_at TEXT,
  updated_at TEXT,
  synced_at TEXT
);

-- Accounts table
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  balance REAL DEFAULT 0,
  currency TEXT DEFAULT 'INR',
  institution TEXT,
  color TEXT,
  icon TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT,
  updated_at TEXT,
  synced_at TEXT,
  is_dirty INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  parent_id TEXT,
  is_system INTEGER DEFAULT 0,
  created_at TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  to_account_id TEXT,
  type TEXT NOT NULL,
  amount REAL NOT NULL,
  description TEXT,
  category TEXT,
  date TEXT NOT NULL,
  notes TEXT,
  tags TEXT,
  attachment TEXT,
  created_at TEXT,
  updated_at TEXT,
  synced_at TEXT,
  is_dirty INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (account_id) REFERENCES accounts(id)
);

-- Groups table
CREATE TABLE IF NOT EXISTS groups (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT,
  currency TEXT DEFAULT 'INR',
  image TEXT,
  simplify_debts INTEGER DEFAULT 1,
  created_by TEXT,
  created_at TEXT,
  updated_at TEXT,
  synced_at TEXT,
  is_dirty INTEGER DEFAULT 0
);

-- Group members table
CREATE TABLE IF NOT EXISTS group_members (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT DEFAULT 'member',
  joined_at TEXT,
  FOREIGN KEY (group_id) REFERENCES groups(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Expenses table (group expenses)
CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL,
  description TEXT NOT NULL,
  amount REAL NOT NULL,
  currency TEXT DEFAULT 'INR',
  category TEXT,
  paid_by TEXT NOT NULL,
  split_type TEXT DEFAULT 'equal',
  date TEXT NOT NULL,
  notes TEXT,
  receipt TEXT,
  created_at TEXT,
  updated_at TEXT,
  synced_at TEXT,
  is_dirty INTEGER DEFAULT 0,
  FOREIGN KEY (group_id) REFERENCES groups(id),
  FOREIGN KEY (paid_by) REFERENCES users(id)
);

-- Expense splits table
CREATE TABLE IF NOT EXISTS expense_splits (
  id TEXT PRIMARY KEY,
  expense_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  amount REAL NOT NULL,
  percentage REAL,
  shares INTEGER,
  is_paid INTEGER DEFAULT 0,
  FOREIGN KEY (expense_id) REFERENCES expenses(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Budgets table
CREATE TABLE IF NOT EXISTS budgets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  amount REAL NOT NULL,
  spent REAL DEFAULT 0,
  category TEXT,
  period TEXT NOT NULL,
  start_date TEXT,
  end_date TEXT,
  alert_threshold INTEGER DEFAULT 80,
  is_active INTEGER DEFAULT 1,
  created_at TEXT,
  updated_at TEXT,
  synced_at TEXT,
  is_dirty INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Goals table
CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  target_amount REAL NOT NULL,
  current_amount REAL DEFAULT 0,
  category TEXT,
  target_date TEXT,
  status TEXT DEFAULT 'active',
  color TEXT,
  icon TEXT,
  created_at TEXT,
  updated_at TEXT,
  synced_at TEXT,
  is_dirty INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Goal contributions table
CREATE TABLE IF NOT EXISTS goal_contributions (
  id TEXT PRIMARY KEY,
  goal_id TEXT NOT NULL,
  amount REAL NOT NULL,
  date TEXT NOT NULL,
  notes TEXT,
  FOREIGN KEY (goal_id) REFERENCES goals(id)
);

-- Bills table
CREATE TABLE IF NOT EXISTS bills (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  amount REAL NOT NULL,
  category TEXT,
  due_date TEXT,
  frequency TEXT,
  reminder_days INTEGER DEFAULT 3,
  is_autopay INTEGER DEFAULT 0,
  vendor TEXT,
  is_active INTEGER DEFAULT 1,
  created_at TEXT,
  updated_at TEXT,
  synced_at TEXT,
  is_dirty INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Payments table (settlements)
CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  group_id TEXT,
  from_user TEXT NOT NULL,
  to_user TEXT NOT NULL,
  amount REAL NOT NULL,
  currency TEXT DEFAULT 'INR',
  method TEXT,
  notes TEXT,
  date TEXT NOT NULL,
  created_at TEXT,
  synced_at TEXT,
  is_dirty INTEGER DEFAULT 0,
  FOREIGN KEY (group_id) REFERENCES groups(id)
);

-- Sync queue for offline operations
CREATE TABLE IF NOT EXISTS sync_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  operation TEXT NOT NULL,
  data TEXT,
  created_at TEXT,
  retry_count INTEGER DEFAULT 0,
  last_error TEXT
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_account ON transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
CREATE INDEX IF NOT EXISTS idx_expenses_group ON expenses(group_id);
CREATE INDEX IF NOT EXISTS idx_budgets_user ON budgets(user_id);
CREATE INDEX IF NOT EXISTS idx_goals_user ON goals(user_id);
CREATE INDEX IF NOT EXISTS idx_sync_queue_entity ON sync_queue(entity_type, entity_id);
`;

// Seed default categories
export const SEED_CATEGORIES = `
INSERT OR IGNORE INTO categories (id, name, type, icon, color, is_system) VALUES
  ('cat_food', 'Food & Dining', 'expense', '🍔', '#EF4444', 1),
  ('cat_transport', 'Transportation', 'expense', '🚗', '#F59E0B', 1),
  ('cat_shopping', 'Shopping', 'expense', '🛍️', '#EC4899', 1),
  ('cat_entertainment', 'Entertainment', 'expense', '🎬', '#8B5CF6', 1),
  ('cat_utilities', 'Utilities', 'expense', '💡', '#3B82F6', 1),
  ('cat_rent', 'Rent & Housing', 'expense', '🏠', '#10B981', 1),
  ('cat_health', 'Healthcare', 'expense', '💊', '#06B6D4', 1),
  ('cat_education', 'Education', 'expense', '📚', '#6366F1', 1),
  ('cat_travel', 'Travel', 'expense', '✈️', '#14B8A6', 1),
  ('cat_groceries', 'Groceries', 'expense', '🛒', '#84CC16', 1),
  ('cat_salary', 'Salary', 'income', '💰', '#10B981', 1),
  ('cat_freelance', 'Freelance', 'income', '💻', '#3B82F6', 1),
  ('cat_investment', 'Investment', 'income', '📈', '#8B5CF6', 1),
  ('cat_gift', 'Gift', 'income', '🎁', '#EC4899', 1),
  ('cat_other_expense', 'Other', 'expense', '📝', '#6B7280', 1),
  ('cat_other_income', 'Other', 'income', '📝', '#6B7280', 1);
`;
