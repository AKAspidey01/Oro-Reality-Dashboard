import type { BadgeTone } from '@/components/common/Badge';

export const SALE_STATUSES = ['IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;
export type SaleStatus = (typeof SALE_STATUSES)[number];

export const PAYMENT_STATUSES = ['PENDING', 'PARTIALLY_PAID', 'PAID'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const SALE_STATUS_META: Record<SaleStatus, { label: string; tone: BadgeTone }> = {
  IN_PROGRESS: { label: 'In progress', tone: 'warning' },
  COMPLETED: { label: 'Completed', tone: 'success' },
  CANCELLED: { label: 'Cancelled', tone: 'neutral' },
};

export const PAYMENT_STATUS_META: Record<PaymentStatus, { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'Payment pending', tone: 'danger' },
  PARTIALLY_PAID: { label: 'Partially paid', tone: 'violet' },
  PAID: { label: 'Paid in full', tone: 'success' },
};
