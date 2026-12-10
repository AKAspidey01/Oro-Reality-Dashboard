import { dayjs } from './date';
import type { DateInput } from './date';

/**
 * Locale formatting. The business operates in India: amounts are INR with lakh/crore grouping
 * (₹1,25,00,000) and dates read as "09 Dec 2026".
 */
const LOCALE = 'en-IN';
/** Thin space between an amount and its compact unit: ₹1.25 Cr. */
const THIN_SPACE = String.fromCodePoint(0x2009);
const CURRENCY = 'INR';

const currencyFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
  maximumFractionDigits: 0,
});

const compactCurrencyFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: CURRENCY,
  notation: 'compact',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });

const percentFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'percent',
  maximumFractionDigits: 1,
});

/** ₹1,25,00,000 */
export const formatCurrency = (amount: number): string => currencyFormatter.format(amount);

/** ₹1.25 Cr · ₹45 L · ₹950 — for charts, cards and anywhere space is tight. */
export const formatCompactCurrency = (amount: number): string =>
  compactCurrencyFormatter
    .formatToParts(amount)
    .map((part) => (part.type === 'compact' ? THIN_SPACE + part.value : part.value))
    .join('');

/** Splits an amount so the ₹ symbol can be styled separately from the figure. */
export const splitCurrency = (amount: number): { symbol: string; value: string } => {
  const parts = currencyFormatter.formatToParts(amount);
  return {
    symbol: parts.find((part) => part.type === 'currency')?.value ?? '₹',
    value: parts
      .filter((part) => part.type !== 'currency')
      .map((part) => part.value)
      .join('')
      .trim(),
  };
};

/** 1,25,000 */
export const formatNumber = (value: number): string => numberFormatter.format(value);

/** 0.425 → 42.5% */
export const formatPercent = (ratio: number): string => percentFormatter.format(ratio);

/** 09 Dec 2026 */
export const formatDate = (date: DateInput): string => dayjs(date).format('DD MMM YYYY');

/** 09 Dec 2026, 4:30 pm */
export const formatDateTime = (date: DateInput): string =>
  dayjs(date).format('DD MMM YYYY, h:mm a');

/** "3 hours ago" */
export const formatRelative = (date: DateInput): string => dayjs(date).fromNow();
