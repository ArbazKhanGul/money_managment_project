import { CURRENCIES, DEFAULT_CURRENCY } from '@config/constants';

export interface FormatCurrencyOptions {
  currency?: string;
  showSymbol?: boolean;
  showCode?: boolean;
  decimals?: number;
  compact?: boolean;
}

// Get currency info
export const getCurrencyInfo = (code: string = DEFAULT_CURRENCY) => {
  return CURRENCIES.find(c => c.code === code) || CURRENCIES[0];
};

// Format currency amount
export const formatCurrency = (
  amount: number,
  options: FormatCurrencyOptions = {},
): string => {
  const {
    currency = DEFAULT_CURRENCY,
    showSymbol = true,
    showCode = false,
    decimals = 2,
    compact = false,
  } = options;

  const currencyInfo = getCurrencyInfo(currency);

  let formattedAmount: string;

  if (compact && Math.abs(amount) >= 1000) {
    formattedAmount = formatCompactNumber(amount);
  } else {
    formattedAmount = amount.toLocaleString('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  if (showSymbol) {
    return `${currencyInfo.symbol}${formattedAmount}`;
  }

  if (showCode) {
    return `${formattedAmount} ${currency}`;
  }

  return formattedAmount;
};

// Format compact number (e.g., 1.2K, 3.5M)
export const formatCompactNumber = (num: number): string => {
  const absNum = Math.abs(num);
  const sign = num < 0 ? '-' : '';

  if (absNum >= 10000000) {
    return sign + (absNum / 10000000).toFixed(1) + 'Cr';
  }
  if (absNum >= 100000) {
    return sign + (absNum / 100000).toFixed(1) + 'L';
  }
  if (absNum >= 1000) {
    return sign + (absNum / 1000).toFixed(1) + 'K';
  }

  return sign + absNum.toFixed(0);
};

// Format percentage
export const formatPercentage = (
  value: number,
  decimals: number = 1,
  showSign: boolean = false,
): string => {
  const formatted = value.toFixed(decimals);
  const sign = showSign && value > 0 ? '+' : '';
  return `${sign}${formatted}%`;
};

// Calculate percentage
export const calculatePercentage = (part: number, total: number): number => {
  if (total === 0) return 0;
  return (part / total) * 100;
};

// Parse currency string to number
export const parseCurrencyString = (value: string): number => {
  // Remove currency symbols, commas, and spaces
  const cleanValue = value.replace(/[₹$€£¥,\s]/g, '');
  const parsed = parseFloat(cleanValue);
  return isNaN(parsed) ? 0 : parsed;
};

// Split amount equally
export const splitEqually = (amount: number, participants: number): number => {
  if (participants === 0) return 0;
  return Math.round((amount / participants) * 100) / 100;
};

// Calculate split amounts by shares
export const splitByShares = (
  amount: number,
  shares: { userId: string; share: number }[],
): { userId: string; amount: number }[] => {
  const totalShares = shares.reduce((sum, s) => sum + s.share, 0);

  if (totalShares === 0)
    return shares.map(s => ({ userId: s.userId, amount: 0 }));

  return shares.map(s => ({
    userId: s.userId,
    amount: Math.round(((amount * s.share) / totalShares) * 100) / 100,
  }));
};

// Calculate split amounts by percentage
export const splitByPercentage = (
  amount: number,
  percentages: { userId: string; percentage: number }[],
): { userId: string; amount: number }[] => {
  return percentages.map(p => ({
    userId: p.userId,
    amount: Math.round(((amount * p.percentage) / 100) * 100) / 100,
  }));
};

// Round to currency decimals
export const roundCurrency = (amount: number, decimals: number = 2): number => {
  const factor = Math.pow(10, decimals);
  return Math.round(amount * factor) / factor;
};

// Get difference as string with sign
export const formatDifference = (current: number, previous: number): string => {
  const diff = current - previous;
  const percentage =
    previous !== 0 ? ((diff / previous) * 100).toFixed(1) : '0';
  const sign = diff >= 0 ? '+' : '';
  return `${sign}${percentage}%`;
};
