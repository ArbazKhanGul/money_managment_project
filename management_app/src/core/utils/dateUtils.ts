import {
  format,
  formatDistance,
  formatRelative,
  isToday,
  isYesterday,
  parseISO,
} from 'date-fns';
import { DATE_FORMATS } from '@config/constants';

// Format date for display
export const formatDate = (date: string | Date, formatStr?: string): string => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return format(parsedDate, formatStr || DATE_FORMATS.DISPLAY);
};

// Format date with short format
export const formatDateShort = (date: string | Date): string => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;

  if (isToday(parsedDate)) {
    return 'Today';
  }

  if (isYesterday(parsedDate)) {
    return 'Yesterday';
  }

  return format(parsedDate, DATE_FORMATS.DISPLAY_SHORT);
};

// Format date for API
export const formatDateForApi = (date: Date): string => {
  return format(date, DATE_FORMATS.API);
};

// Format relative time (e.g., "2 hours ago")
export const formatRelativeTime = (date: string | Date): string => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return formatDistance(parsedDate, new Date(), { addSuffix: true });
};

// Format date relative to now
export const formatRelativeDate = (date: string | Date): string => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return formatRelative(parsedDate, new Date());
};

// Format time
export const formatTime = (date: string | Date): string => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return format(parsedDate, DATE_FORMATS.TIME);
};

// Format date with time
export const formatDateTime = (date: string | Date): string => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return format(parsedDate, DATE_FORMATS.DISPLAY_WITH_TIME);
};

// Format month and year
export const formatMonthYear = (date: string | Date): string => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return format(parsedDate, DATE_FORMATS.MONTH_YEAR);
};

// Get start of current period
export const getStartOfPeriod = (
  period: 'week' | 'month' | 'quarter' | 'year',
): Date => {
  const now = new Date();

  switch (period) {
    case 'week':
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      return new Date(now.setDate(diff));
    case 'month':
      return new Date(now.getFullYear(), now.getMonth(), 1);
    case 'quarter':
      const quarter = Math.floor(now.getMonth() / 3);
      return new Date(now.getFullYear(), quarter * 3, 1);
    case 'year':
      return new Date(now.getFullYear(), 0, 1);
    default:
      return new Date();
  }
};

// Get end of current period
export const getEndOfPeriod = (
  period: 'week' | 'month' | 'quarter' | 'year',
): Date => {
  const now = new Date();

  switch (period) {
    case 'week':
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? 0 : 7);
      return new Date(now.setDate(diff));
    case 'month':
      return new Date(now.getFullYear(), now.getMonth() + 1, 0);
    case 'quarter':
      const quarter = Math.floor(now.getMonth() / 3);
      return new Date(now.getFullYear(), (quarter + 1) * 3, 0);
    case 'year':
      return new Date(now.getFullYear(), 11, 31);
    default:
      return new Date();
  }
};

// Calculate days between dates
export const daysBetween = (startDate: Date, endDate: Date): number => {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.round(
    Math.abs((endDate.getTime() - startDate.getTime()) / oneDay),
  );
};

// Calculate days until date
export const daysUntil = (date: string | Date): number => {
  const targetDate = typeof date === 'string' ? parseISO(date) : date;
  return daysBetween(new Date(), targetDate);
};
