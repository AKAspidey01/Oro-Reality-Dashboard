import type { Sale } from '../types/sale.types';

/** Discount agreed during negotiation (original asking price − final price). */
export const getNegotiation = (
  sale: Pick<Sale, 'originalPrice' | 'finalPrice'>,
): { amount: number; percent: number } => {
  const amount = sale.originalPrice - sale.finalPrice;
  const percent = sale.originalPrice > 0 ? amount / sale.originalPrice : 0;
  return { amount, percent };
};

/** Share of the selling price received so far, 0–1. */
export const getPaidRatio = (sale: Pick<Sale, 'amountPaid' | 'finalPrice'>): number =>
  sale.finalPrice > 0 ? Math.min(1, Math.max(0, sale.amountPaid / sale.finalPrice)) : 0;
