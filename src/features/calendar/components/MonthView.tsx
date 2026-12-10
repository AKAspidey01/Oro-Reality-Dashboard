import { useMemo } from 'react';

import { Button } from '@/components/common/Button';
import { cn } from '@/utils/cn';
import { toDateKey } from '@/utils/date';
import type { Dayjs } from '@/utils/date';

import type { EventWithLinks } from '../api/events.api';
import { monthGridDays, WEEKDAY_LABELS } from '../utils/calendar-dates';
import { eventColorStyle } from '../utils/event-style';
import { EventListItem } from './EventListItem';
import { MonthGrid } from './MonthGrid';

interface MonthViewProps {
  focused: Dayjs;
  events: readonly EventWithLinks[];
  onOpenEvent: (eventId: string) => void;
  onCreate: (date: string) => void;
  /** Open the day view for a date ("+N more"). */
  onShowDay: (date: string) => void;
  /** Select a date without changing view (mobile agenda). */
  onSelectDate: (date: string) => void;
}

const groupByDate = (events: readonly EventWithLinks[]) => {
  const groups = new Map<string, EventWithLinks[]>();
  for (const event of events) {
    const list = groups.get(event.date) ?? [];
    list.push(event);
    groups.set(event.date, list);
  }
  return groups;
};

export const MonthView = ({
  focused,
  events,
  onOpenEvent,
  onCreate,
  onShowDay,
  onSelectDate,
}: MonthViewProps) => {
  const days = useMemo(() => monthGridDays(focused), [focused]);
  const byDate = useMemo(() => groupByDate(events), [events]);
  const today = toDateKey();
  const selectedKey = toDateKey(focused.toDate());
  const selectedEvents = byDate.get(selectedKey) ?? [];

  return (
    <>
      {/* Desktop and tablet: bordered month sheet. */}
      <div className="hidden md:block">
        <MonthGrid
          focused={focused}
          days={days}
          byDate={byDate}
          onOpenEvent={onOpenEvent}
          onCreate={onCreate}
          onShowDay={onShowDay}
        />
        <p className="mt-3 text-sm text-ink-subtle">
          Click an empty part of a day to add an event.
        </p>
      </div>

      {/* Phones: compact grid with dots, plus the selected day's agenda. */}
      <div className="md:hidden">
        <div className="grid grid-cols-7 text-center">
          {WEEKDAY_LABELS.map((label) => (
            <div key={label} className="pb-2 text-xs font-semibold text-ink-muted">
              {label.charAt(0)}
            </div>
          ))}
          {days.map((day) => {
            const key = toDateKey(day.toDate());
            const dayEvents = byDate.get(key) ?? [];
            const selected = key === selectedKey;
            const isToday = key === today;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  onSelectDate(key);
                }}
                aria-pressed={selected}
                aria-label={`${day.format('D MMMM')}, ${String(dayEvents.length)} events`}
                className="flex h-12 flex-col items-center justify-center gap-1 rounded-md focus-ring"
              >
                <span
                  className={cn(
                    'inline-flex size-8 items-center justify-center rounded-full text-sm font-semibold figures',
                    selected
                      ? 'bg-ink text-ink-inverse'
                      : isToday
                        ? 'bg-accent-soft text-accent'
                        : day.month() === focused.month()
                          ? 'text-ink'
                          : 'text-ink-subtle',
                  )}
                >
                  {day.date()}
                </span>
                <span className="flex h-1.5 gap-0.5">
                  {dayEvents.slice(0, 3).map((event) => (
                    <span
                      key={event.id}
                      style={eventColorStyle(event.type)}
                      className="size-1.5 rounded-full bg-(--event-color)"
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 border-t border-line pt-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-md font-bold text-ink">{focused.format('dddd, D MMMM')}</h3>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                onCreate(selectedKey);
              }}
            >
              Add
            </Button>
          </div>
          {selectedEvents.length > 0 ? (
            <div className="flex flex-col gap-2">
              {selectedEvents.map((event) => (
                <EventListItem key={event.id} event={event} onOpen={onOpenEvent} />
              ))}
            </div>
          ) : (
            <p className="rounded-md bg-surface-muted px-4 py-5 text-center text-sm text-ink-muted">
              Nothing scheduled. Tap Add to plan something.
            </p>
          )}
        </div>
      </div>
    </>
  );
};
