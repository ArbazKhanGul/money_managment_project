// App Configuration
import { API_BASE_URL, API_TIMEOUT } from '@env';

export const API_CONFIG = {
  BASE_URL:
    API_BASE_URL ||
    (__DEV__ ? 'http://localhost:5000/api' : 'https://your-api.com/api'),
  TIMEOUT: parseInt(API_TIMEOUT, 10) || 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
};

export const STORAGE_KEYS = {
  ACCESS_TOKEN: '@auth/accessToken',
  REFRESH_TOKEN: '@auth/refreshToken',
  USER: '@auth/user',
  SETTINGS: '@app/settings',
  ONBOARDING_COMPLETED: '@app/onboardingCompleted',
  HAS_ONBOARDED: '@app/hasOnboarded',
  THEME: '@app/theme',
  LAST_SYNC: '@sync/lastSync',
  LAST_SYNC_AT: '@sync/lastSyncAt',
  DB_VERSION: '@db/version',
};

export const QUERY_KEYS = {
  // Auth
  USER: ['user'],
  USER_PROFILE: ['user', 'profile'],

  // Groups
  GROUPS: ['groups'],
  GROUP: (id: string) => ['groups', id],
  GROUP_MEMBERS: (id: string) => ['groups', id, 'members'],
  GROUP_BALANCES: (id: string) => ['groups', id, 'balances'],
  GROUP_EXPENSES: (id: string) => ['groups', id, 'expenses'],

  // Expenses
  EXPENSES: ['expenses'],
  EXPENSE: (id: string) => ['expenses', id],

  // Transactions
  TRANSACTIONS: ['transactions'],
  TRANSACTION: (id: string) => ['transactions', id],

  // Budgets
  BUDGETS: ['budgets'],
  BUDGET: (id: string) => ['budgets', id],

  // Goals
  GOALS: ['goals'],
  GOAL: (id: string) => ['goals', id],

  // Accounts
  ACCOUNTS: ['accounts'],
  ACCOUNT: (id: string) => ['accounts', id],

  // Payments
  PAYMENTS: ['payments'],
  PAYMENT: (id: string) => ['payments', id],

  // Bills
  BILLS: ['bills'],
  BILL: (id: string) => ['bills', id],

  // Subscriptions
  SUBSCRIPTIONS: ['subscriptions'],
  SUBSCRIPTION: (id: string) => ['subscriptions', id],

  // Categories
  CATEGORIES: ['categories'],
  CATEGORY: (id: string) => ['categories', id],

  // Notifications
  NOTIFICATIONS: ['notifications'],

  // Friends
  FRIENDS: ['friends'],
  FRIEND: (id: string) => ['friends', id],

  // Analytics
  ANALYTICS_SUMMARY: ['analytics', 'summary'],
  ANALYTICS_TRENDS: ['analytics', 'trends'],
  ANALYTICS_CATEGORY: ['analytics', 'category'],
};

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

export const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
];

export const DEFAULT_CURRENCY = 'INR';

export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  DISPLAY_SHORT: 'MMM dd',
  DISPLAY_WITH_TIME: 'MMM dd, yyyy HH:mm',
  API: 'yyyy-MM-dd',
  TIME: 'HH:mm',
  MONTH_YEAR: 'MMMM yyyy',
};

export const CATEGORY_ICONS = {
  food: 'utensils',
  transport: 'car',
  shopping: 'shopping-bag',
  entertainment: 'film',
  bills: 'file-text',
  health: 'heart',
  education: 'book',
  travel: 'plane',
  groceries: 'shopping-cart',
  salary: 'briefcase',
  investment: 'trending-up',
  gift: 'gift',
  other: 'more-horizontal',
};

export const COLORS = {
  primary: '#6366F1',
  secondary: '#8B5CF6',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  expense: '#EF4444',
  income: '#10B981',
  transfer: '#3B82F6',

  categories: [
    '#EF4444',
    '#F59E0B',
    '#10B981',
    '#3B82F6',
    '#8B5CF6',
    '#EC4899',
    '#14B8A6',
    '#F97316',
    '#6366F1',
    '#84CC16',
    '#06B6D4',
    '#A855F7',
  ],
};

export const SPLIT_TYPES = [
  { value: 'equal', label: 'Split Equally', icon: 'users' },
  { value: 'exact', label: 'Split by Exact Amounts', icon: 'hash' },
  { value: 'percentage', label: 'Split by Percentages', icon: 'percent' },
  { value: 'shares', label: 'Split by Shares', icon: 'pie-chart' },
];

export const ACCOUNT_TYPES = [
  { value: 'cash', label: 'Cash', icon: 'banknote' },
  { value: 'bank', label: 'Bank Account', icon: 'landmark' },
  { value: 'credit_card', label: 'Credit Card', icon: 'credit-card' },
  { value: 'debit_card', label: 'Debit Card', icon: 'credit-card' },
  { value: 'savings', label: 'Savings Account', icon: 'piggy-bank' },
  { value: 'investment', label: 'Investment', icon: 'trending-up' },
  { value: 'wallet', label: 'Digital Wallet', icon: 'wallet' },
  { value: 'other', label: 'Other', icon: 'more-horizontal' },
];

export const GROUP_TYPES = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'trip', label: 'Trip', icon: 'plane' },
  { value: 'couple', label: 'Couple', icon: 'heart' },
  { value: 'friends', label: 'Friends', icon: 'users' },
  { value: 'work', label: 'Work', icon: 'briefcase' },
  { value: 'other', label: 'Other', icon: 'more-horizontal' },
];

export const FREQUENCY_OPTIONS = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
];

export const BUDGET_PERIODS = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'custom', label: 'Custom' },
];

export const EXPENSE_CATEGORIES = [
  { value: 'food', label: 'Food', icon: '🍔' },
  { value: 'transport', label: 'Transport', icon: '🚗' },
  { value: 'entertainment', label: 'Entertainment', icon: '🎬' },
  { value: 'shopping', label: 'Shopping', icon: '🛍️' },
  { value: 'utilities', label: 'Utilities', icon: '💡' },
  { value: 'rent', label: 'Rent', icon: '🏠' },
  { value: 'travel', label: 'Travel', icon: '✈️' },
  { value: 'health', label: 'Health', icon: '💊' },
  { value: 'education', label: 'Education', icon: '📚' },
  { value: 'groceries', label: 'Groceries', icon: '🛒' },
  { value: 'other', label: 'Other', icon: '📝' },
];

export const INCOME_CATEGORIES = [
  { value: 'salary', label: 'Salary', icon: '💰' },
  { value: 'freelance', label: 'Freelance', icon: '💻' },
  { value: 'investment', label: 'Investment', icon: '📈' },
  { value: 'rental', label: 'Rental', icon: '🏠' },
  { value: 'gift', label: 'Gift', icon: '🎁' },
  { value: 'refund', label: 'Refund', icon: '↩️' },
  { value: 'bonus', label: 'Bonus', icon: '🎉' },
  { value: 'other', label: 'Other', icon: '📝' },
];

export const HAS_ONBOARDED = '@app/hasOnboarded';
