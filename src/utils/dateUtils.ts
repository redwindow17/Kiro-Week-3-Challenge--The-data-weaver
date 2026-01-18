import { format, parseISO, isValid, isWithinInterval, compareAsc } from 'date-fns';
import type { DateRange } from '@/types';

/**
 * Formats a date to YYYY-MM-DD format
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'yyyy-MM-dd');
}

/**
 * Validates if a string is a valid date in YYYY-MM-DD format
 */
export function isValidDateString(dateStr: string): boolean {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) return false;
  
  const date = parseISO(dateStr);
  return isValid(date);
}

/**
 * Validates a date range (start must be before or equal to end)
 */
export function isValidDateRange(range: DateRange): boolean {
  if (!isValidDateString(range.startDate) || !isValidDateString(range.endDate)) {
    return false;
  }
  
  const start = parseISO(range.startDate);
  const end = parseISO(range.endDate);
  
  return compareAsc(start, end) <= 0;
}

/**
 * Checks if a date is within a given range (inclusive)
 */
export function isDateInRange(dateStr: string, range: DateRange): boolean {
  if (!isValidDateString(dateStr)) return false;
  
  const date = parseISO(dateStr);
  const start = parseISO(range.startDate);
  const end = parseISO(range.endDate);
  
  return isWithinInterval(date, { start, end });
}

/**
 * Compares two date strings
 * Returns negative if a < b, positive if a > b, 0 if equal
 */
export function compareDates(a: string, b: string): number {
  return compareAsc(parseISO(a), parseISO(b));
}

/**
 * Filters stock data points to only include dates within the given range
 * Preserves chronological order
 */
export function filterDataByDateRange<T extends { date: string }>(
  data: T[],
  range: DateRange
): T[] {
  return data
    .filter(point => isDateInRange(point.date, range))
    .sort((a, b) => compareDates(a.date, b.date));
}

/**
 * Creates a date range from preset options
 */
export function createDateRangeFromPreset(
  preset: '1M' | '3M' | '6M' | '1Y',
  endDate: Date = new Date()
): DateRange {
  const end = formatDate(endDate);
  const startDate = new Date(endDate);
  
  switch (preset) {
    case '1M':
      startDate.setMonth(startDate.getMonth() - 1);
      break;
    case '3M':
      startDate.setMonth(startDate.getMonth() - 3);
      break;
    case '6M':
      startDate.setMonth(startDate.getMonth() - 6);
      break;
    case '1Y':
      startDate.setFullYear(startDate.getFullYear() - 1);
      break;
  }
  
  return {
    startDate: formatDate(startDate),
    endDate: end,
  };
}
