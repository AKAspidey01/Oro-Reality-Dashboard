import type { Sale } from '@/features/sales';

import { CUSTOMER_IDS } from './customers.seed';
import { at, dateOnly } from './helpers';
import { LEAD_IDS, SALE_IDS } from './ids';
import { PROPERTY_IDS } from './properties.seed';

interface SaleSeed {
  id: string;
  ref: number;
  propertyId: string;
  customerId: string;
  leadId: string | null;
  originalPrice: number;
  finalPrice: number;
  /** Days from seeding (negative = past). */
  saleDay: number;
  status: Sale['status'];
  paymentStatus: Sale['paymentStatus'];
  amountPaid: number;
  transactionRef: string;
  notes: string;
  cancelledDay?: number;
}

/** Completed sales drive revenue analytics; dates spread across recent months. */
export const SALE_SEEDS: SaleSeed[] = [
  {
    id: SALE_IDS.seaBreeze,
    ref: 1,
    propertyId: PROPERTY_IDS.seaBreeze,
    customerId: CUSTOMER_IDS.arjun,
    leadId: LEAD_IDS.arjun,
    originalPrice: 24_500_000,
    finalPrice: 23_800_000,
    saleDay: -210,
    status: 'COMPLETED',
    paymentStatus: 'PAID',
    amountPaid: 23_800_000,
    transactionRef: 'HDFC/RTGS/2405118812',
    notes: 'Registered at Madhurawada SRO. Original documents handed over.',
  },
  {
    id: SALE_IDS.saiKrishna,
    ref: 2,
    propertyId: PROPERTY_IDS.saiKrishna,
    customerId: CUSTOMER_IDS.lakshmi,
    leadId: LEAD_IDS.lakshmi,
    originalPrice: 4_800_000,
    finalPrice: 4_650_000,
    saleDay: -165,
    status: 'COMPLETED',
    paymentStatus: 'PAID',
    amountPaid: 4_650_000,
    transactionRef: 'SBIN/NEFT/7710042239',
    notes: 'SBI home loan disbursed directly to the seller.',
  },
  {
    id: SALE_IDS.riverfrontDuplex,
    ref: 3,
    propertyId: PROPERTY_IDS.riverfrontDuplex,
    customerId: CUSTOMER_IDS.venkata,
    leadId: null,
    originalPrice: 11_000_000,
    finalPrice: 10_600_000,
    saleDay: -120,
    status: 'COMPLETED',
    paymentStatus: 'PAID',
    amountPaid: 10_600_000,
    transactionRef: 'ICIC/RTGS/3318076541',
    notes: 'Paid in two instalments. Registered at Gunadala SRO.',
  },
  {
    id: SALE_IDS.hilltopVilla,
    ref: 4,
    propertyId: PROPERTY_IDS.hilltopVilla,
    customerId: CUSTOMER_IDS.priya,
    leadId: LEAD_IDS.priya,
    originalPrice: 31_000_000,
    finalPrice: 29_800_000,
    saleDay: -80,
    status: 'COMPLETED',
    paymentStatus: 'PARTIALLY_PAID',
    amountPaid: 25_000_000,
    transactionRef: 'AXIS/RTGS/9920314478',
    notes: 'Balance ₹48 L due on the second loan tranche. Listing unpublished after the sale.',
  },
  {
    id: SALE_IDS.harbourView,
    ref: 5,
    propertyId: PROPERTY_IDS.harbourView,
    customerId: CUSTOMER_IDS.arjun,
    leadId: null,
    originalPrice: 6_200_000,
    finalPrice: 6_000_000,
    saleDay: -45,
    status: 'COMPLETED',
    paymentStatus: 'PAID',
    amountPaid: 6_000_000,
    transactionRef: 'HDFC/NEFT/2411907733',
    notes: 'Second purchase by Arjun Kumar, bought as a rental investment.',
  },
  {
    id: SALE_IDS.rushikondaBay,
    ref: 6,
    propertyId: PROPERTY_IDS.rushikondaBay,
    customerId: CUSTOMER_IDS.sandeep,
    leadId: LEAD_IDS.sandeep,
    originalPrice: 29_500_000,
    finalPrice: 28_500_000,
    saleDay: -18,
    status: 'COMPLETED',
    paymentStatus: 'PARTIALLY_PAID',
    amountPaid: 20_000_000,
    transactionRef: 'KKBK/RTGS/5507812290',
    notes: 'Remaining ₹85 L by the end of next month as per agreement.',
  },
  {
    id: SALE_IDS.palmGrove,
    ref: 7,
    propertyId: PROPERTY_IDS.palmGrove,
    customerId: CUSTOMER_IDS.divya,
    leadId: LEAD_IDS.divya,
    originalPrice: 16_500_000,
    finalPrice: 15_800_000,
    saleDay: 12,
    status: 'IN_PROGRESS',
    paymentStatus: 'PARTIALLY_PAID',
    amountPaid: 500_000,
    transactionRef: 'TOKEN/UPI/418823990112',
    notes: 'Token received. Registration once the home loan is sanctioned.',
  },
  {
    id: SALE_IDS.banyanCourt,
    ref: 8,
    propertyId: PROPERTY_IDS.banyanCourt,
    customerId: CUSTOMER_IDS.rohit,
    leadId: LEAD_IDS.rohit,
    originalPrice: 19_500_000,
    finalPrice: 19_000_000,
    saleDay: 20,
    status: 'IN_PROGRESS',
    paymentStatus: 'PENDING',
    amountPaid: 0,
    transactionRef: 'AGREEMENT/BCV-11',
    notes: 'Agreement draft shared with the buyer’s father (POA holder).',
  },
  {
    id: SALE_IDS.greenValleyCancelled,
    ref: 9,
    propertyId: PROPERTY_IDS.greenValley,
    customerId: CUSTOMER_IDS.meghana,
    leadId: null,
    originalPrice: 8_500_000,
    finalPrice: 8_200_000,
    saleDay: -30,
    status: 'CANCELLED',
    paymentStatus: 'PENDING',
    amountPaid: 0,
    transactionRef: 'AGREEMENT/GVR-504',
    notes: 'Cancelled: buyer’s loan application was rejected. Property released back to available.',
    cancelledDay: -22,
  },
];

export const buildSales = (now: Date): Sale[] =>
  SALE_SEEDS.map((seed) => ({
    id: seed.id,
    referenceId: `SAL-${String(seed.ref).padStart(5, '0')}`,
    propertyId: seed.propertyId,
    customerId: seed.customerId,
    leadId: seed.leadId,
    originalPrice: seed.originalPrice,
    finalPrice: seed.finalPrice,
    saleDate: dateOnly(now, seed.saleDay),
    status: seed.status,
    paymentStatus: seed.paymentStatus,
    amountPaid: seed.amountPaid,
    transactionRef: seed.transactionRef,
    notes: seed.notes,
    createdAt: at(now, Math.min(seed.saleDay, 0) - 6, '13:10'),
    updatedAt: at(now, Math.min(seed.saleDay, -1), '17:45'),
    completedAt: seed.status === 'COMPLETED' ? at(now, seed.saleDay, '13:00') : null,
    cancelledAt: seed.cancelledDay === undefined ? null : at(now, seed.cancelledDay, '11:00'),
  }));

export const SALE_SEED_COUNT = SALE_SEEDS.length;
