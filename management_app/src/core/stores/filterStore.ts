import { create } from 'zustand';
import type {
  FilterState,
  SortState,
  DateRange,
  TimePeriod,
} from '@app-types/common.types';
import { getStartOfPeriod, getEndOfPeriod } from '@utils/dateUtils';

interface FilterStoreState {
  // Transaction Filters
  transactionFilters: FilterState;
  transactionSort: SortState;
  setTransactionFilters: (filters: Partial<FilterState>) => void;
  setTransactionSort: (sort: SortState) => void;
  resetTransactionFilters: () => void;

  // Expense Filters
  expenseFilters: FilterState & { groupId?: string };
  expenseSort: SortState;
  setExpenseFilters: (
    filters: Partial<FilterState & { groupId?: string }>,
  ) => void;
  setExpenseSort: (sort: SortState) => void;
  resetExpenseFilters: () => void;

  // Budget Filters
  budgetFilters: { isActive?: boolean; period?: string };
  setBudgetFilters: (filters: { isActive?: boolean; period?: string }) => void;
  resetBudgetFilters: () => void;

  // Goal Filters
  goalFilters: { isCompleted?: boolean; category?: string; priority?: string };
  setGoalFilters: (filters: {
    isCompleted?: boolean;
    category?: string;
    priority?: string;
  }) => void;
  resetGoalFilters: () => void;

  // Time Period Selection
  selectedPeriod: TimePeriod;
  customDateRange: DateRange | null;
  setSelectedPeriod: (period: TimePeriod) => void;
  setCustomDateRange: (range: DateRange) => void;
  getDateRange: () => DateRange;

  // Reset all
  resetAll: () => void;
}

const defaultSort: SortState = { field: 'date', order: 'desc' };
const defaultFilters: FilterState = {};

export const useFilterStore = create<FilterStoreState>((set, get) => ({
  // Transaction Filters
  transactionFilters: defaultFilters,
  transactionSort: defaultSort,

  setTransactionFilters: filters => {
    set(state => ({
      transactionFilters: { ...state.transactionFilters, ...filters },
    }));
  },

  setTransactionSort: sort => {
    set({ transactionSort: sort });
  },

  resetTransactionFilters: () => {
    set({ transactionFilters: defaultFilters, transactionSort: defaultSort });
  },

  // Expense Filters
  expenseFilters: defaultFilters,
  expenseSort: defaultSort,

  setExpenseFilters: filters => {
    set(state => ({
      expenseFilters: { ...state.expenseFilters, ...filters },
    }));
  },

  setExpenseSort: sort => {
    set({ expenseSort: sort });
  },

  resetExpenseFilters: () => {
    set({ expenseFilters: defaultFilters, expenseSort: defaultSort });
  },

  // Budget Filters
  budgetFilters: {},

  setBudgetFilters: filters => {
    set({ budgetFilters: filters });
  },

  resetBudgetFilters: () => {
    set({ budgetFilters: {} });
  },

  // Goal Filters
  goalFilters: {},

  setGoalFilters: filters => {
    set({ goalFilters: filters });
  },

  resetGoalFilters: () => {
    set({ goalFilters: {} });
  },

  // Time Period
  selectedPeriod: 'month',
  customDateRange: null,

  setSelectedPeriod: period => {
    set({ selectedPeriod: period, customDateRange: null });
  },

  setCustomDateRange: range => {
    set({ customDateRange: range, selectedPeriod: 'custom' });
  },

  getDateRange: (): DateRange => {
    const { selectedPeriod, customDateRange } = get();

    if (selectedPeriod === 'custom' && customDateRange) {
      return customDateRange;
    }

    if (selectedPeriod === 'all') {
      return {
        startDate: new Date(2000, 0, 1),
        endDate: new Date(),
      };
    }

    if (selectedPeriod === 'today') {
      const today = new Date();
      return {
        startDate: new Date(today.setHours(0, 0, 0, 0)),
        endDate: new Date(today.setHours(23, 59, 59, 999)),
      };
    }

    const period = selectedPeriod as 'week' | 'month' | 'quarter' | 'year';
    return {
      startDate: getStartOfPeriod(period),
      endDate: getEndOfPeriod(period),
    };
  },

  // Reset all
  resetAll: () => {
    set({
      transactionFilters: defaultFilters,
      transactionSort: defaultSort,
      expenseFilters: defaultFilters,
      expenseSort: defaultSort,
      budgetFilters: {},
      goalFilters: {},
      selectedPeriod: 'month',
      customDateRange: null,
    });
  },
}));
