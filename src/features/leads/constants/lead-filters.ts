import type { SelectOption } from '@/components/forms/Select';

import type { LeadDateRange, LeadFollowUpFilter, LeadSort } from '../api/leads.api';

export const LEAD_PAGE_SIZE = 10;

export const LEAD_SORT_OPTIONS: readonly (SelectOption & { value: LeadSort })[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'follow-up', label: 'Next follow-up' },
  { value: 'priority', label: 'Priority' },
  { value: 'name', label: 'Name A–Z' },
  { value: 'oldest', label: 'Oldest first' },
];

export const CREATED_WITHIN_OPTIONS: readonly (SelectOption & {
  value: Exclude<LeadDateRange, 'ALL'>;
})[] = [
  { value: 'TODAY', label: 'Today' },
  { value: 'LAST_7_DAYS', label: 'Last 7 days' },
  { value: 'LAST_30_DAYS', label: 'Last 30 days' },
];

export const FOLLOW_UP_OPTIONS: readonly (SelectOption & {
  value: Exclude<LeadFollowUpFilter, 'ALL'>;
})[] = [
  { value: 'DUE', label: 'Due today or overdue' },
  { value: 'UPCOMING', label: 'Upcoming' },
  { value: 'NONE', label: 'No follow-up planned' },
];
