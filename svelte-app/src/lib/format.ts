import { config } from './config';

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Replaces Angular's DatePipe for the formats the app uses. Always formats in
 * UTC: date-only strings ("2026-11-11") parse as UTC midnight, and the Angular
 * baseline is validated with a UTC browser timezone.
 */
export function formatDate(
  value: string,
  format: 'dd MMM' | 'dd MMM yyyy' | 'dd MMM yyyy, HH:mm'
): string {
  if (!value) {
    return '';
  }
  const d = new Date(value);
  const day = pad(d.getUTCDate()) + ' ' + MONTHS[d.getUTCMonth()];
  if (format === 'dd MMM') {
    return day;
  }
  const date = day + ' ' + d.getUTCFullYear();
  if (format === 'dd MMM yyyy') {
    return date;
  }
  return date + ', ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes());
}

/** Angular `number` pipe: en-US grouping, optional fixed fraction digits. */
export function formatNumber(value: number, minFraction = 0, maxFraction = 3): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: minFraction,
    maximumFractionDigits: maxFraction
  });
}

/** Angular `percent` pipe. */
export function formatPercent(value: number, minFraction = 0, maxFraction = 0): string {
  return formatNumber(value * 100, minFraction, maxFraction) + '%';
}

/** RelativeTimePipe: "Just now", "18 min ago", "5 h ago", "2 d ago". */
export function relativeTime(value: string, reference: string = config.referenceDate): string {
  if (!value) {
    return '';
  }
  const now = new Date(reference).getTime();
  const minutes = Math.floor((now - new Date(value).getTime()) / 60000);
  if (minutes < 1) {
    return 'Just now';
  }
  if (minutes < 60) {
    return minutes + ' min ago';
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return hours + ' h ago';
  }
  return Math.floor(hours / 24) + ' d ago';
}

/** TruncatePipe: shortens text to `limit` characters and appends an ellipsis. */
export function truncate(value: string, limit = 40, suffix = '…'): string {
  if (!value || value.length <= limit) {
    return value;
  }
  return value.substring(0, limit).trim() + suffix;
}

/** DueStatusPipe: "Overdue by N days", "Due today", "Due in N days". */
export function dueStatus(dueDate: string, reference: string = config.referenceDate): string {
  if (!dueDate) {
    return '';
  }
  const today = Date.parse(reference.substring(0, 10));
  const days = Math.round((Date.parse(dueDate) - today) / DAY_MS);
  if (days < 0) {
    return 'Overdue by ' + Math.abs(days) + (days === -1 ? ' day' : ' days');
  }
  if (days === 0) {
    return 'Due today';
  }
  return 'Due in ' + days + (days === 1 ? ' day' : ' days');
}
