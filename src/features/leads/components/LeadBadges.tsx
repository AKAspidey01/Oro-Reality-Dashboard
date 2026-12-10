import { Globe, PenLine } from 'lucide-react';

import { Badge } from '@/components/common/Badge';
import { cn } from '@/utils/cn';
import { formatDateTime, formatRelative } from '@/utils/format';

import { LEAD_PRIORITY_META, LEAD_SOURCE_META, LEAD_STATUS_META } from '../constants/lead-meta';
import type { LeadPriority, LeadSource, LeadStatus } from '../types/lead.types';
import { getFollowUpState } from '../utils/lead-format';

export const LeadStatusBadge = ({ status }: { status: LeadStatus }) => (
  <Badge tone={LEAD_STATUS_META[status].tone} dot>
    {LEAD_STATUS_META[status].label}
  </Badge>
);

export const LeadPriorityBadge = ({ priority }: { priority: LeadPriority }) => (
  <Badge tone={LEAD_PRIORITY_META[priority].tone}>
    {LEAD_PRIORITY_META[priority].label} priority
  </Badge>
);

export const LeadSourceBadge = ({ source }: { source: LeadSource }) => {
  const Icon = source === 'WEBSITE' ? Globe : PenLine;
  return (
    <Badge tone={LEAD_SOURCE_META[source].tone}>
      <Icon className="size-3" strokeWidth={2.25} aria-hidden />
      {LEAD_SOURCE_META[source].label}
    </Badge>
  );
};

const FOLLOW_UP_STYLES = {
  overdue: 'text-danger',
  today: 'text-warning',
  upcoming: 'text-ink',
} as const;

const FOLLOW_UP_LABELS = { overdue: 'Overdue', today: 'Today', upcoming: null } as const;

/** Follow-up date with overdue / today emphasis. */
export const FollowUpLabel = ({ followUpAt }: { followUpAt: string | null }) => {
  if (!followUpAt) return <span className="text-sm text-ink-subtle">Not planned</span>;
  const state = getFollowUpState(followUpAt);
  const label = FOLLOW_UP_LABELS[state];
  return (
    <span title={formatDateTime(followUpAt)} className="flex flex-col">
      <span
        className={cn('text-sm font-semibold whitespace-nowrap figures', FOLLOW_UP_STYLES[state])}
      >
        {label ? `${label}, ` : ''}
        {formatDateTime(followUpAt)
          .split(', ')
          .slice(state === 'today' ? 1 : 0)
          .join(', ')}
      </span>
      {state !== 'today' && (
        <span className="text-xs text-ink-muted">{formatRelative(followUpAt)}</span>
      )}
    </span>
  );
};
