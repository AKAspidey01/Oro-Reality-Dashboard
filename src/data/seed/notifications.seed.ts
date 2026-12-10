import type { AppNotification } from '@/features/notifications';

import { hoursAgo } from './helpers';
import { LEAD_IDS, SALE_IDS } from './ids';
import { PROPERTY_IDS } from './properties.seed';

export const buildNotifications = (now: Date): AppNotification[] => [
  {
    id: 'notif-001',
    type: 'LEAD',
    title: 'New website inquiry',
    message: 'Ramya Sri Kanumuri asked about Skyline Penthouse, Banjara Hills.',
    link: `/leads/${LEAD_IDS.ramya}`,
    createdAt: hoursAgo(now, 3),
    read: false,
  },
  {
    id: 'notif-002',
    type: 'EVENT',
    title: 'Site visit today at 10:30 am',
    message: 'Rahul Varma at Green Valley Residency, Madhurawada.',
    link: '/calendar',
    createdAt: hoursAgo(now, 5),
    read: false,
  },
  {
    id: 'notif-003',
    type: 'EVENT',
    title: 'Follow-up due today',
    message: 'Call Pavani Lakshmi about the higher-floor unit at Green Valley.',
    link: `/leads/${LEAD_IDS.pavani}`,
    createdAt: hoursAgo(now, 6),
    read: false,
  },
  {
    id: 'notif-004',
    type: 'LEAD',
    title: 'New website inquiry',
    message: 'Aditya Raju Datla asked about Green Valley Residency.',
    link: `/leads/${LEAD_IDS.aditya}`,
    createdAt: hoursAgo(now, 26),
    read: false,
  },
  {
    id: 'notif-005',
    type: 'LEAD',
    title: 'New website inquiry',
    message: 'Bhavana Kota is looking for a 3 BHK near Kondapur.',
    link: `/leads/${LEAD_IDS.bhavana}`,
    createdAt: hoursAgo(now, 49),
    read: true,
  },
  {
    id: 'notif-006',
    type: 'PAYMENT',
    title: 'Payment received',
    message: '₹2,00,00,000 received so far from Sandeep Chowdary for Rushikonda Bay Villa.',
    link: `/sales/${SALE_IDS.rushikondaBay}`,
    createdAt: hoursAgo(now, 60),
    read: true,
  },
  {
    id: 'notif-007',
    type: 'PROPERTY',
    title: 'Draft saved',
    message: 'Madhapur Tech Park – Block A is saved as a draft and not yet on the website.',
    link: `/properties/${PROPERTY_IDS.techPark}`,
    createdAt: hoursAgo(now, 5 * 24),
    read: true,
  },
  {
    id: 'notif-008',
    type: 'SALE',
    title: 'Sale completed',
    message: 'Rushikonda Bay Villa sold to Sandeep Chowdary Kakani for ₹2,85,00,000.',
    link: `/sales/${SALE_IDS.rushikondaBay}`,
    createdAt: hoursAgo(now, 18 * 24),
    read: true,
  },
];
