// Common Shared Types

export type ColorScheme = 'light' | 'dark' | 'system';

export interface AppSettings {
  colorScheme: ColorScheme;
  language: string;
  currency: string;
  hapticFeedback: boolean;
  biometricAuth: boolean;
}

export interface SelectOption<T = string> {
  label: string;
  value: T;
  icon?: string;
  color?: string;
  disabled?: boolean;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export interface FilterState {
  dateRange?: DateRange;
  categories?: string[];
  accounts?: string[];
  types?: string[];
  minAmount?: number;
  maxAmount?: number;
  search?: string;
}

export interface SortState {
  field: string;
  order: 'asc' | 'desc';
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export interface FormField {
  name: string;
  value: unknown;
  error?: string;
  touched: boolean;
}

export interface ModalState {
  isOpen: boolean;
  type?: string;
  data?: unknown;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

export interface ActionSheetOption {
  label: string;
  value: string;
  icon?: string;
  destructive?: boolean;
  disabled?: boolean;
}

// Chart Data Types
export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface LineChartData {
  labels: string[];
  datasets: {
    data: number[];
    color?: (opacity: number) => string;
    strokeWidth?: number;
  }[];
}

export interface PieChartData {
  name: string;
  value: number;
  color: string;
  legendFontColor?: string;
  legendFontSize?: number;
}

// Currency Format
export interface CurrencyFormat {
  code: string;
  symbol: string;
  decimals: number;
  position: 'before' | 'after';
  thousandSeparator: string;
  decimalSeparator: string;
}

// Time Period
export type TimePeriod =
  | 'today'
  | 'week'
  | 'month'
  | 'quarter'
  | 'year'
  | 'all'
  | 'custom';

// Summary Stats
export interface SummaryStats {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  savingsRate: number;
  topCategories: {
    category: string;
    amount: number;
    percentage: number;
  }[];
}

// Error Types
export interface AppError {
  code: string;
  message: string;
  field?: string;
  details?: Record<string, unknown>;
}

// Image Types
export interface ImageAsset {
  uri: string;
  width: number;
  height: number;
  type?: string;
  fileName?: string;
  fileSize?: number;
  base64?: string;
}

// Sync Types
export type SyncStatus = 'synced' | 'pending' | 'syncing' | 'error';

export interface SyncInfo {
  status: SyncStatus;
  lastSyncAt?: Date;
  pendingChanges: number;
  error?: string;
}
