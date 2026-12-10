import type { PaymentStatus, SaleStatus } from '../constants/sale-meta';

export type { PaymentStatus, SaleStatus } from '../constants/sale-meta';

/**
 * A property transaction. IN_PROGRESS reserves the property; COMPLETED marks it SOLD, converts
 * the related lead and records a system calendar event; CANCELLED releases the property.
 */
export interface Sale {
  id: string;
  /** e.g. SAL-00007 */
  referenceId: string;
  propertyId: string;
  customerId: string;
  leadId: string | null;
  /** Asking price when the sale was recorded (rupees). */
  originalPrice: number;
  /** Agreed selling price (rupees). The negotiated amount is original − final. */
  finalPrice: number;
  /** Agreement or registration date (YYYY-MM-DD). */
  saleDate: string;
  status: SaleStatus;
  paymentStatus: PaymentStatus;
  /** Received so far (rupees). */
  amountPaid: number;
  /** Bank / registration reference, e.g. a UTR number. */
  transactionRef: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
}
