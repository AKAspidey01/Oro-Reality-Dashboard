import { CalendarPlus } from 'lucide-react';

import { Button } from '@/components/common/Button';
import type { Dayjs } from '@/utils/date';
import { toDateKey } from '@/utils/date';

import type { EventWithLinks } from '../api/events.api';
import { EventListItem } from './EventListItem';
import { TimeGrid } from './TimeGrid';

interface DayViewProps {
  focused: Dayjs;
  events: readonly EventWithLinks[];
  onOpenEvent: (eventId: string) => void;
  onCreate: (date: string, startTime?: string) => void;
}

/** One day: the hour grid plus a running list of that day's events. */
export const DayView = ({ focused, events, onOpenEvent, onCreate }: DayViewProps) => {
  const key = toDateKey(focused.toDate());
  const dayEvents = events.filter((event) => event.date === key);

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <TimeGrid
        days={[focused]}
        events={dayEvents}
        onOpenEvent={onOpenEvent}
        onCreate={onCreate}
        detailed
      />
      <section aria-label="Events this day" className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-ink-muted">
          {dayEvents.length === 0
            ? 'No events'
            : `${String(dayEvents.length)} ${dayEvents.length === 1 ? 'event' : 'events'}`}
        </h3>
        {dayEvents.map((event) => (
          <EventListItem key={event.id} event={event} onOpen={onOpenEvent} />
        ))}
        {dayEvents.length === 0 && (
          <div className="flex flex-col items-start gap-3 rounded-md bg-surface-muted px-4 py-4">
            <p className="text-sm text-ink-muted">Nothing is scheduled for this day.</p>
            <Button
              size="sm"
              variant="secondary"
              leadingIcon={CalendarPlus}
              onClick={() => {
                onCreate(key);
              }}
            >
              Add event
            </Button>
          </div>
        )}
      </section>
    </div>
  );
};
