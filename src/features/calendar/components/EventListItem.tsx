import { Lock, MapPin } from 'lucide-react';

import { cn } from '@/utils/cn';

import type { EventWithLinks } from '../api/events.api';
import { EVENT_TYPE_META } from '../constants/event-meta';
import { formatTimeRange } from '../utils/calendar-dates';
import {
  EVENT_SURFACE,
  eventColorStyle,
  eventStatusClass,
  linkedRecordName,
} from '../utils/event-style';

interface EventListItemProps {
  event: EventWithLinks;
  onOpen: (eventId: string) => void;
}

/** Event card for agenda and upcoming lists. */
export const EventListItem = ({ event, onOpen }: EventListItemProps) => {
  const linked = linkedRecordName(event);
  return (
    <button
      type="button"
      onClick={() => {
        onOpen(event.id);
      }}
      style={eventColorStyle(event.type)}
      className={cn(
        'flex w-full flex-col gap-0.5 rounded-md py-2.5 pr-3 pl-4 text-left focus-ring transition-[filter] hover:brightness-[0.97]',
        EVENT_SURFACE,
        eventStatusClass(event.status),
      )}
    >
      <span className="flex items-center justify-between gap-2 text-xs font-semibold text-ink-muted">
        <span className="figures">{formatTimeRange(event.startTime, event.endTime)}</span>
        <span className="inline-flex items-center gap-1">
          {event.source === 'SYSTEM' && <Lock className="size-3" strokeWidth={2.25} aria-hidden />}
          {EVENT_TYPE_META[event.type].label}
        </span>
      </span>
      <span className="event-title text-base font-semibold text-ink">{event.title}</span>
      {(linked ?? event.location) && (
        <span className="flex items-center gap-1 truncate text-sm text-ink-muted">
          {linked ?? (
            <>
              <MapPin className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />
              <span className="truncate">{event.location}</span>
            </>
          )}
        </span>
      )}
    </button>
  );
};
