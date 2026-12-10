import type { Customer } from '@/features/customers';

import { at } from './helpers';
import { LEAD_IDS } from './ids';

export const CUSTOMER_IDS = {
  arjun: 'cust-arjun-kumar',
  lakshmi: 'cust-lakshmi-prasanna',
  venkata: 'cust-venkata-ramana',
  priya: 'cust-priya-sharma',
  sandeep: 'cust-sandeep-chowdary',
  divya: 'cust-divya-teja',
  rohit: 'cust-rohit-naidu',
  meghana: 'cust-meghana-rao',
} as const;

interface CustomerSeed extends Omit<Customer, 'createdAt' | 'updatedAt' | 'referenceId'> {
  ref: number;
  createdDaysAgo: number;
}

const SEEDS: CustomerSeed[] = [
  {
    id: CUSTOMER_IDS.arjun,
    ref: 1,
    fullName: 'Arjun Kumar',
    email: 'arjun.kumar84@gmail.com',
    phone: '+91 98480 11234',
    alternatePhone: '+91 89195 44120',
    address: 'Flat 12, Sri Sai Towers, Siripuram',
    city: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    pinCode: '530003',
    notes:
      'Repeat buyer — bought Sea Breeze Villas and later Harbour View House as a rental investment. Prefers WhatsApp.',
    leadId: LEAD_IDS.arjun,
    createdDaysAgo: 212,
  },
  {
    id: CUSTOMER_IDS.lakshmi,
    ref: 2,
    fullName: 'Lakshmi Prasanna Gorle',
    email: 'lakshmi.gorle@outlook.com',
    phone: '+91 94405 67812',
    alternatePhone: null,
    address: 'Door 21-4-9, Srinagar, Gajuwaka',
    city: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    pinCode: '530026',
    notes: 'First-time buyer. Home loan with SBI, Gajuwaka branch.',
    leadId: LEAD_IDS.lakshmi,
    createdDaysAgo: 167,
  },
  {
    id: CUSTOMER_IDS.venkata,
    ref: 3,
    fullName: 'Venkata Ramana Pydi',
    email: 'vramana.pydi@yahoo.co.in',
    phone: '+91 98665 23409',
    alternatePhone: '+91 70135 88214',
    address: 'Door 39-10-7, Labbipet',
    city: 'Vijayawada',
    state: 'Andhra Pradesh',
    pinCode: '520010',
    notes: 'Walk-in referral from a previous client. Paid in two instalments.',
    leadId: null,
    createdDaysAgo: 124,
  },
  {
    id: CUSTOMER_IDS.priya,
    ref: 4,
    fullName: 'Priya Sharma',
    email: 'priya.sharma.hyd@gmail.com',
    phone: '+91 99088 45127',
    alternatePhone: null,
    address: 'Plot 88, Road No. 36, Jubilee Hills',
    city: 'Hyderabad',
    state: 'Telangana',
    pinCode: '500033',
    notes: 'Balance of ₹48 L due after the bank releases the second tranche.',
    leadId: LEAD_IDS.priya,
    createdDaysAgo: 84,
  },
  {
    id: CUSTOMER_IDS.sandeep,
    ref: 5,
    fullName: 'Sandeep Chowdary Kakani',
    email: 'sandeep.kakani@gmail.com',
    phone: '+91 90004 31876',
    alternatePhone: '+91 90004 31877',
    address: 'Flat 1203, My Home Jewel, Kukatpally',
    city: 'Hyderabad',
    state: 'Telangana',
    pinCode: '500072',
    notes: 'Bought a holiday home in Vizag. Remaining ₹85 L by end of next month.',
    leadId: LEAD_IDS.sandeep,
    createdDaysAgo: 22,
  },
  {
    id: CUSTOMER_IDS.divya,
    ref: 6,
    fullName: 'Divya Teja Bommidi',
    email: 'divyateja.b@gmail.com',
    phone: '+91 81067 90234',
    alternatePhone: null,
    address: 'Door 50-52-11, Dwaraka Nagar',
    city: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    pinCode: '530016',
    notes: 'Token of ₹5 L paid. Registration planned once the loan is sanctioned.',
    leadId: LEAD_IDS.divya,
    createdDaysAgo: 14,
  },
  {
    id: CUSTOMER_IDS.rohit,
    ref: 7,
    fullName: 'Rohit Naidu Pilla',
    email: 'rohit.pilla@gmail.com',
    phone: '+91 96524 18803',
    alternatePhone: null,
    address: 'Flat 304, Sai Residency, Madhurawada',
    city: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    pinCode: '530048',
    notes: 'NRI buyer (Dubai). Father will sign the agreement under power of attorney.',
    leadId: LEAD_IDS.rohit,
    createdDaysAgo: 6,
  },
  {
    id: CUSTOMER_IDS.meghana,
    ref: 8,
    fullName: 'Meghana Rao Vadlamani',
    email: 'meghana.vadlamani@gmail.com',
    phone: '+91 77299 61540',
    alternatePhone: null,
    address: 'Door 2-23-7, Main Road, Jagannaickpur',
    city: 'Kakinada',
    state: 'Andhra Pradesh',
    pinCode: '533002',
    notes:
      'Sale for Green Valley Residency was cancelled — loan not approved. Interested again next year.',
    leadId: null,
    createdDaysAgo: 34,
  },
];

export const buildCustomers = (now: Date): Customer[] =>
  SEEDS.map(({ ref, createdDaysAgo, ...customer }) => ({
    ...customer,
    referenceId: `CUS-${String(ref).padStart(5, '0')}`,
    createdAt: at(now, -createdDaysAgo, '12:20'),
    updatedAt: at(now, -Math.max(1, createdDaysAgo - 5), '15:05'),
  }));

export const CUSTOMER_SEED_COUNT = SEEDS.length;
