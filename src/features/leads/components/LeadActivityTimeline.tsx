import {
  ArrowRightLeft,
  BadgeCheck,
  CalendarClock,
  Inbox,
  PenLine,
  PhoneCall,
  StickyNote,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { Panel } from '@/components/common/Panel';
import { cn } from '@/utils/cn';
import { formatDateTime, formatRelative } from '@/utils/format';

import type { LeadActivity, LeadActivityType } from '../types/lead.types';

const ACTIVITY_ICONS: Record<LeadActivityType, { icon: LucideIcon; className: string }> = {
  CREATED: { icon: Inbox, className: 'bg-accent-soft text-accent' },
  UPDATED: { icon: PenLine, className: 'bg-surface-muted text-ink-muted' },
  STATUS_CHANGED: { icon: ArrowRightLeft, className: 'bg-violet-soft text-violet' },
  CONTACTED: { icon: PhoneCall, className: 'bg-accent-soft text-accent' },
  NOTE_ADDED: { icon: StickyNote, className: 'bg-warning-soft text-warning' },
  FOLLOW_UP_SCHEDULED: { icon: CalendarClock, className: 'bg-warning-soft text-warning' },
  CONVERTED: { icon: BadgeCheck, className: 'bg-success-soft text-success' },
};

/** Everything that happened to the lead, newest first. */
export const LeadActivityTimeline = ({ activities }: { activities: readonly LeadActivity[] }) => (
  <Panel title="Activity" description="Every change and contact, newest first.">
    <ol className="relative flex flex-col">
      {activities.map((activity, index) => {
        const { icon: Icon, className } = ACTIVITY_ICONS[activity.type];
        const isLast = index === activities.length - 1;
        return (
          <li key={activity.id} className="relative flex gap-3.5 pb-5 last:pb-0">
            {!isLast && (
              <span
                aria-hidden
                className="absolute top-9 bottom-1 left-[1.0625rem] w-px bg-line-strong"
              />
            )}
            <span
              className={cn(
                'relative inline-flex size-9 shrink-0 items-center justify-center rounded-full',
                className,
              )}
            >
              <Icon className="size-4" strokeWidth={2} aria-hidden />
            </span>
            <div className="min-w-0 pt-1.5">
              <p className="text-base text-ink">{activity.description}</p>
              <p className="mt-0.5 text-xs text-ink-muted">
                <time dateTime={activity.createdAt} title={formatDateTime(activity.createdAt)}>
                  {formatRelative(activity.createdAt)}
                </time>
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  </Panel>
);
