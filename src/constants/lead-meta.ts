import type { BadgeTone } from '@/components/common/Badge';

export const LEAD_STATUSES = [
  'NEW',
  'CONTACTED',
  'INTERESTED',
  'SITE_VISIT_SCHEDULED',
  'NEGOTIATION',
  'CONVERTED',
  'LOST',
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_SOURCES = ['WEBSITE', 'MANUAL'] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export const LEAD_PRIORITIES = ['HIGH', 'MEDIUM', 'LOW'] as const;
export type LeadPriority = (typeof LEAD_PRIORITIES)[number];

export const LEAD_STATUS_META: Record<LeadStatus, { label: string; tone: BadgeTone }> = {
  NEW: { label: 'New', tone: 'accent' },
  CONTACTED: { label: 'Contacted', tone: 'neutral' },
  INTERESTED: { label: 'Interested', tone: 'violet' },
  SITE_VISIT_SCHEDULED: { label: 'Site visit scheduled', tone: 'accent' },
  NEGOTIATION: { label: 'Negotiation', tone: 'warning' },
  CONVERTED: { label: 'Converted', tone: 'success' },
  LOST: { label: 'Lost', tone: 'danger' },
};

export const LEAD_SOURCE_META: Record<LeadSource, { label: string; tone: BadgeTone }> = {
  WEBSITE: { label: 'Website', tone: 'accent' },
  MANUAL: { label: 'Added manually', tone: 'neutral' },
};

export const LEAD_PRIORITY_META: Record<LeadPriority, { label: string; tone: BadgeTone }> = {
  HIGH: { label: 'High', tone: 'danger' },
  MEDIUM: { label: 'Medium', tone: 'warning' },
  LOW: { label: 'Low', tone: 'neutral' },
};

/** Statuses a lead can be moved to by hand. CONVERTED is set only by completing a sale. */
export const MANUAL_LEAD_STATUSES: readonly LeadStatus[] = LEAD_STATUSES.filter(
  (status) => status !== 'CONVERTED',
);

/** Leads still being worked (not converted or lost). */
export const OPEN_LEAD_STATUSES: readonly LeadStatus[] = [
  'NEW',
  'CONTACTED',
  'INTERESTED',
  'SITE_VISIT_SCHEDULED',
  'NEGOTIATION',
];
