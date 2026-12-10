import { dayjs } from '@/utils/date';
import { formatCompactCurrency } from '@/utils/format';

import type { Lead } from '../types/lead.types';

export type FollowUpState = 'overdue' | 'today' | 'upcoming';

/** Whether a follow-up is overdue, due later today, or in the future. */
export const getFollowUpState = (followUpAt: string): FollowUpState => {
  const due = dayjs(followUpAt);
  const now = dayjs();
  if (due.isBefore(now)) return 'overdue';
  if (due.isSame(now, 'day')) return 'today';
  return 'upcoming';
};

/** "₹80 L – ₹90 L", "Up to ₹90 L", "From ₹80 L" or null. */
export const formatBudget = (lead: Pick<Lead, 'budgetMin' | 'budgetMax'>): string | null => {
  const { budgetMin: min, budgetMax: max } = lead;
  if (min !== null && max !== null)
    return `${formatCompactCurrency(min)} – ${formatCompactCurrency(max)}`;
  if (max !== null) return `Up to ${formatCompactCurrency(max)}`;
  if (min !== null) return `From ${formatCompactCurrency(min)}`;
  return null;
};

/** Digits for tel:/wa.me links, with the India country code. */
export const toDialable = (phone: string): string => {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
};

/** Leads still being worked (not converted or lost). */
export const isOpenLead = (lead: Pick<Lead, 'status'>): boolean =>
  lead.status !== 'CONVERTED' && lead.status !== 'LOST';
