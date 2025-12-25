// API Response Types

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationInfo;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface QueryParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  startDate?: string;
  endDate?: string;
}

// User Types
export interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName?: string;
  avatar?: string;
  phone?: string;
  currency: string;
  language: string;
  timezone: string;
  emailVerified: boolean;
  isPremium: boolean;
  notificationsEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

// Helper to get full name
export const getFullName = (user: User): string => {
  return user.lastName ? `${user.firstName} ${user.lastName}` : user.firstName;
};

export interface NotificationSettings {
  push: boolean;
  email: boolean;
  sms: boolean;
  expenseReminders: boolean;
  billReminders: boolean;
  budgetAlerts: boolean;
  goalUpdates: boolean;
  groupActivity: boolean;
}

// Auth Types
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName?: string;
  phone?: string;
}

export interface GoogleAuthRequest {
  idToken: string;
}

// Group Types
export interface Group {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  type: GroupType;
  members: GroupMember[];
  createdBy: string;
  isActive: boolean;
  simplifyDebts: boolean;
  createdAt: string;
  updatedAt: string;
}

export type GroupType =
  | 'home'
  | 'trip'
  | 'couple'
  | 'friends'
  | 'work'
  | 'other';

export interface GroupMember {
  user: string | User;
  role: 'admin' | 'member';
  joinedAt: string;
}

// Expense Types
export interface Expense {
  _id: string;
  description: string;
  amount: number;
  currency: string;
  date: string;
  category: string | Category;
  paidBy: string | User;
  group?: string | Group;
  splitType: SplitType;
  splits: ExpenseSplit[];
  receipt?: string;
  notes?: string;
  isRecurring: boolean;
  recurringDetails?: RecurringDetails;
  tags: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type SplitType =
  | 'equal'
  | 'exact'
  | 'percentage'
  | 'shares'
  | 'adjustment';

export interface ExpenseSplit {
  user: string | User;
  amount: number;
  percentage?: number;
  shares?: number;
  isPaid: boolean;
  paidAt?: string;
}

export interface RecurringDetails {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  startDate: string;
  endDate?: string;
  lastProcessed?: string;
  nextDue?: string;
}

// Transaction Types
export interface Transaction {
  _id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  description: string;
  date: string;
  category: string | Category;
  account: string | Account;
  toAccount?: string | Account;
  expense?: string | Expense;
  isRecurring: boolean;
  recurringDetails?: RecurringDetails;
  tags: string[];
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type TransactionType = 'income' | 'expense' | 'transfer';

// Budget Types
export interface Budget {
  _id: string;
  name: string;
  amount: number;
  spent: number;
  remaining: number;
  currency: string;
  category?: string | Category;
  period: BudgetPeriod;
  startDate: string;
  endDate: string;
  alertThreshold: number;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type BudgetPeriod =
  | 'weekly'
  | 'monthly'
  | 'quarterly'
  | 'yearly'
  | 'custom';

// Goal Types
export interface Goal {
  _id: string;
  name: string;
  description?: string;
  targetAmount: number;
  currentAmount: number;
  currency: string;
  category: GoalCategory;
  priority: GoalPriority;
  startDate: string;
  targetDate: string;
  isCompleted: boolean;
  completedAt?: string;
  linkedAccount?: string | Account;
  autoSave?: AutoSaveConfig;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type GoalCategory =
  | 'savings'
  | 'investment'
  | 'debt_payoff'
  | 'emergency_fund'
  | 'vacation'
  | 'education'
  | 'home'
  | 'car'
  | 'retirement'
  | 'other';

export type GoalPriority = 'low' | 'medium' | 'high' | 'critical';

export interface AutoSaveConfig {
  enabled: boolean;
  amount: number;
  frequency: 'daily' | 'weekly' | 'monthly';
  nextTransfer?: string;
}

// Account Types
export interface Account {
  _id: string;
  name: string;
  type: AccountType;
  institution?: string;
  balance: number;
  currency: string;
  color?: string;
  icon?: string;
  isDefault: boolean;
  includeInTotal: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type AccountType =
  | 'cash'
  | 'bank'
  | 'credit_card'
  | 'debit_card'
  | 'savings'
  | 'investment'
  | 'loan'
  | 'wallet'
  | 'other';

// Payment Types
export interface Payment {
  _id: string;
  from: string | User;
  to: string | User;
  amount: number;
  currency: string;
  group?: string | Group;
  expense?: string | Expense;
  method: PaymentMethod;
  status: PaymentStatus;
  reference?: string;
  notes?: string;
  paidAt?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentMethod =
  | 'cash'
  | 'bank_transfer'
  | 'upi'
  | 'card'
  | 'wallet'
  | 'other';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'cancelled';

// Bill Types
export interface Bill {
  _id: string;
  name: string;
  amount: number;
  currency: string;
  category: string | Category;
  dueDate: string;
  frequency: RecurringFrequency;
  interval: number;
  autopay: boolean;
  linkedAccount?: string | Account;
  reminderDays: number;
  status: BillStatus;
  vendor?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type RecurringFrequency =
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'quarterly'
  | 'yearly';
export type BillStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';

// Subscription Types
export interface Subscription {
  _id: string;
  name: string;
  amount: number;
  currency: string;
  category: string | Category;
  billingCycle: RecurringFrequency;
  startDate: string;
  nextBillingDate: string;
  endDate?: string;
  status: SubscriptionStatus;
  provider: string;
  linkedAccount?: string | Account;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type SubscriptionStatus = 'active' | 'paused' | 'cancelled' | 'expired';

// Category Types
export interface Category {
  _id: string;
  name: string;
  icon: string;
  color: string;
  type: CategoryType;
  parentCategory?: string;
  isSystem: boolean;
  isActive: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export type CategoryType = 'income' | 'expense' | 'both';

// Balance Types (for group balances)
export interface Balance {
  _id: string;
  group: string | Group;
  user: string | User;
  owedTo: BalanceOwed[];
  owedFrom: BalanceOwed[];
  netBalance: number;
  currency: string;
  updatedAt: string;
}

export interface BalanceOwed {
  user: string | User;
  amount: number;
}

// Notification Types
export interface Notification {
  _id: string;
  user: string | User;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export type NotificationType =
  | 'expense_added'
  | 'expense_updated'
  | 'expense_deleted'
  | 'payment_received'
  | 'payment_sent'
  | 'group_invite'
  | 'group_joined'
  | 'group_left'
  | 'bill_reminder'
  | 'budget_alert'
  | 'goal_milestone'
  | 'friend_request'
  | 'system';

// Friendship Types
export interface Friendship {
  _id: string;
  requester: string | User;
  recipient: string | User;
  status: FriendshipStatus;
  createdAt: string;
  updatedAt: string;
}

export type FriendshipStatus = 'pending' | 'accepted' | 'rejected' | 'blocked';
