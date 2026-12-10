import { z } from 'zod';

import type { RecordSaleInput } from '../api/sales.api';
import { PAYMENT_STATUSES } from '../constants/sale-meta';

const DIGITS = /^\d+$/;
const PIN_CODE = /^[1-9]\d{5}$/;
const EMAIL = z.email();

/** Indian mobile: 10 digits starting 6–9, optionally prefixed with +91. */
const isIndianMobile = (value: string): boolean => {
  const digits = value.replace(/\D/g, '');
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(local);
};

/**
 * Record-sale form. Values are strings (what inputs produce); the schema validates the
 * fields that apply to the chosen buyer mode and payment status and converts the result
 * into a RecordSaleInput for the sales workflow.
 */
export const recordSaleSchema = z
  .object({
    propertyId: z.string().min(1, 'Choose the property being sold.'),
    leadId: z.string(),
    customerMode: z.enum(['existing', 'new']),
    customerId: z.string(),
    fullName: z.string().trim(),
    email: z.string().trim(),
    phone: z.string().trim(),
    alternatePhone: z.string().trim(),
    address: z.string().trim(),
    city: z.string().trim(),
    state: z.string().trim(),
    pinCode: z.string().trim(),
    finalPrice: z
      .string()
      .trim()
      .min(1, 'Enter the agreed selling price.')
      .regex(DIGITS, 'Enter the price in rupees, digits only.'),
    saleDate: z.string().min(1, 'Choose the sale date.'),
    status: z.enum(['IN_PROGRESS', 'COMPLETED']),
    paymentStatus: z.enum(PAYMENT_STATUSES),
    amountPaid: z.string().trim(),
    transactionRef: z.string().trim().max(60, 'Use at most 60 characters.'),
    notes: z.string().trim().max(2000, 'Use at most 2,000 characters.'),
  })
  .superRefine((values, context) => {
    const issue = (path: string, message: string) => {
      context.addIssue({ code: 'custom', path: [path], message });
    };
    const finalPrice = Number(values.finalPrice);
    if (DIGITS.test(values.finalPrice) && finalPrice <= 0) {
      issue('finalPrice', 'Enter a price above zero.');
    }

    if (values.customerMode === 'existing') {
      if (!values.customerId) issue('customerId', 'Choose the customer.');
    } else {
      if (values.fullName.length < 2) issue('fullName', 'Enter the customer’s full name.');
      if (!EMAIL.safeParse(values.email).success) issue('email', 'Enter a valid email address.');
      if (!isIndianMobile(values.phone)) issue('phone', 'Enter a 10-digit mobile number.');
      if (values.alternatePhone && !isIndianMobile(values.alternatePhone)) {
        issue('alternatePhone', 'Enter a 10-digit mobile number, or leave it empty.');
      }
      if (!values.address) issue('address', 'Enter the customer’s address.');
      if (!values.city) issue('city', 'Enter the city.');
      if (!values.state) issue('state', 'Enter the state.');
      if (!PIN_CODE.test(values.pinCode)) issue('pinCode', 'Enter a 6-digit PIN code.');
    }

    if (values.paymentStatus === 'PARTIALLY_PAID') {
      if (!DIGITS.test(values.amountPaid) || Number(values.amountPaid) <= 0) {
        issue('amountPaid', 'Enter the amount received so far.');
      } else if (DIGITS.test(values.finalPrice) && Number(values.amountPaid) >= finalPrice) {
        issue('amountPaid', 'A partial payment must be less than the selling price.');
      }
    }
  })
  .transform((values): RecordSaleInput => ({
    propertyId: values.propertyId,
    leadId: values.leadId || null,
    customer:
      values.customerMode === 'existing'
        ? { mode: 'existing', customerId: values.customerId }
        : {
            mode: 'new',
            details: {
              fullName: values.fullName,
              email: values.email,
              phone: values.phone,
              alternatePhone: values.alternatePhone || null,
              address: values.address,
              city: values.city,
              state: values.state,
              pinCode: values.pinCode,
              notes: '',
            },
          },
    finalPrice: Number(values.finalPrice),
    saleDate: values.saleDate,
    status: values.status,
    paymentStatus: values.paymentStatus,
    amountPaid:
      values.paymentStatus === 'PAID'
        ? Number(values.finalPrice)
        : values.paymentStatus === 'PARTIALLY_PAID'
          ? Number(values.amountPaid)
          : 0,
    transactionRef: values.transactionRef,
    notes: values.notes,
  }));

export type RecordSaleFormValues = z.input<typeof recordSaleSchema>;

/** Fields shared by the "Edit details" and "Update payment" dialogs. */
export const saleDetailsSchema = z.object({
  finalPrice: z
    .string()
    .trim()
    .min(1, 'Enter the selling price.')
    .regex(DIGITS, 'Enter the price in rupees, digits only.')
    .refine((value) => Number(value) > 0, 'Enter a price above zero.'),
  saleDate: z.string().min(1, 'Choose the sale date.'),
  transactionRef: z.string().trim().max(60, 'Use at most 60 characters.'),
  notes: z.string().trim().max(2000, 'Use at most 2,000 characters.'),
});

export type SaleDetailsFormValues = z.input<typeof saleDetailsSchema>;
