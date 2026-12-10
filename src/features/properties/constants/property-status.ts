import type { BadgeTone } from '@/components/common/Badge';

export const PUBLICATION_STATUSES = ['DRAFT', 'PUBLISHED', 'UNPUBLISHED'] as const;
export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

export const AVAILABILITY_STATUSES = [
  'AVAILABLE',
  'UNDER_NEGOTIATION',
  'RESERVED',
  'SOLD',
  'INACTIVE',
] as const;
export type AvailabilityStatus = (typeof AVAILABILITY_STATUSES)[number];

export const PUBLICATION_META: Record<PublicationStatus, { label: string; tone: BadgeTone }> = {
  DRAFT: { label: 'Draft', tone: 'neutral' },
  PUBLISHED: { label: 'Published', tone: 'accent' },
  UNPUBLISHED: { label: 'Unpublished', tone: 'neutral' },
};

/** Status colours are shared with leads, sales and the calendar for one consistent language. */
export const AVAILABILITY_META: Record<AvailabilityStatus, { label: string; tone: BadgeTone }> = {
  AVAILABLE: { label: 'Available', tone: 'success' },
  UNDER_NEGOTIATION: { label: 'Under negotiation', tone: 'warning' },
  RESERVED: { label: 'Reserved', tone: 'violet' },
  SOLD: { label: 'Sold', tone: 'ink' },
  INACTIVE: { label: 'Inactive', tone: 'neutral' },
};

export const isPublicationStatus = (value: string): value is PublicationStatus =>
  (PUBLICATION_STATUSES as readonly string[]).includes(value);

export const isAvailabilityStatus = (value: string): value is AvailabilityStatus =>
  (AVAILABILITY_STATUSES as readonly string[]).includes(value);
