import { CalendarPlus } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { PageHeader } from '@/components/layout/PageHeader';
import { getErrorMessage } from '@/services/api/api-error';
import { cn } from '@/utils/cn';
import { toDateKey } from '@/utils/date';

import type { EventWithLinks } from '../api/events.api';
import { CalendarToolbar } from '../components/CalendarToolbar';
import { DayView } from '../components/DayView';
import { EventDetailsModal } from '../components/EventDetailsModal';
import { EventFormModal } from '../components/EventFormModal';
import type { EventFormTarget } from '../components/EventFormModal';
import { EventTypeFilter } from '../components/EventTypeFilter';
import { MonthView } from '../components/MonthView';
import { TimeGrid } from '../components/TimeGrid';
import { useCalendarState } from '../hooks/useCalendarState';
import { useEventsInRange } from '../hooks/useEvents';
import { newEventValues, toEventFormValues } from '../schemas/event.schema';
import { shiftDate, viewRange, viewTitle, weekDays } from '../utils/calendar-dates';

const ViewSkeleton = () => (
  <div className="grid grid-cols-7 gap-1.5" aria-hidden>
    {Array.from({ length: 35 }, (_, index) => (
      <Skeleton key={index} className="h-24 rounded-lg" />
    ))}
  </div>
);

export const CalendarPage = () => {
  const { view, date, eventId, types, focused, update } = useCalendarState();
  const [formTarget, setFormTarget] = useState<EventFormTarget | null>(null);

  const range = useMemo(() => viewRange(view, focused), [view, focused]);
  const events = useEventsInRange({ ...range, types });
  const days = useMemo(() => weekDays(focused), [focused]);

  const openEvent = (id: string) => {
    update({ eventId: id });
  };
  const createAt = (day: string, startTime?: string) => {
    setFormTarget({ eventId: null, values: newEventValues(day, startTime) });
  };
  const editEvent = (event: EventWithLinks) => {
    update({ eventId: null });
    setFormTarget({ eventId: event.id, values: toEventFormValues(event) });
  };
  const showDay = (day: string) => {
    update({ view: 'day', date: day });
  };

  const renderView = () => {
    if (events.isPending) return <ViewSkeleton />;
    if (events.isError) {
      return (
        <ErrorState
          title="The calendar didn’t load"
          description={getErrorMessage(events.error)}
          action={
            <Button variant="secondary" onClick={() => void events.refetch()}>
              Try again
            </Button>
          }
        />
      );
    }
    if (view === 'month') {
      return (
        <MonthView
          focused={focused}
          events={events.data}
          onOpenEvent={openEvent}
          onCreate={createAt}
          onShowDay={showDay}
          onSelectDate={(day) => {
            update({ date: day });
          }}
        />
      );
    }
    if (view === 'week') {
      return (
        <TimeGrid
          days={days}
          events={events.data}
          onOpenEvent={openEvent}
          onCreate={createAt}
          onShowDay={showDay}
        />
      );
    }
    return (
      <DayView focused={focused} events={events.data} onOpenEvent={openEvent} onCreate={createAt} />
    );
  };

  return (
    <>
      <PageHeader
        title="Calendar"
        description="Site visits, meetings, follow-ups and recorded sales."
        actions={
          <Button
            leadingIcon={CalendarPlus}
            onClick={() => {
              createAt(view === 'month' && date < toDateKey() ? toDateKey() : date);
            }}
          >
            Add event
          </Button>
        }
      />

      <Panel className="min-w-0" bodyClassName="flex flex-col gap-5">
        <CalendarToolbar
          view={view}
          title={viewTitle(view, focused)}
          onToday={() => {
            update({ date: toDateKey() });
          }}
          onPrevious={() => {
            update({ date: toDateKey(shiftDate(view, focused, -1).toDate()) });
          }}
          onNext={() => {
            update({ date: toDateKey(shiftDate(view, focused, 1).toDate()) });
          }}
          onViewChange={(next) => {
            update({ view: next });
          }}
        />
        <EventTypeFilter
          selected={types}
          onChange={(next) => {
            update({ types: next });
          }}
        />
        <div
          key={`${view}:${range.from}`}
          className={cn(
            'transition-opacity duration-200 motion-safe:animate-settle-in',
            events.isPlaceholderData && 'opacity-60',
          )}
        >
          {renderView()}
        </div>
      </Panel>

      <EventDetailsModal
        eventId={eventId}
        onClose={() => {
          update({ eventId: null });
        }}
        onEdit={editEvent}
      />

      <EventFormModal
        target={formTarget}
        onClose={() => {
          setFormTarget(null);
        }}
        onSaved={(id) => {
          const savedDate = formTarget?.values.date;
          setFormTarget(null);
          update({ eventId: id, ...(savedDate ? { date: savedDate } : {}) });
        }}
      />
    </>
  );
};
