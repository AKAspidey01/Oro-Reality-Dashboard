import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';

import { PATHS } from '@/constants/routes';
import { cn } from '@/utils/cn';
import { dayjs, toDateKey } from '@/utils/date';

import type { EventWithLinks } from '../api/events.api';
import { useEventsInRange } from '../hooks/useEvents';
import { formatTimeRange, monthGridDays, viewRange, WEEKDAY_LABELS } from '../utils/calendar-dates';
import { EVENT_WASH, eventColorStyle, eventStatusClass } from '../utils/event-style';
import { EventIconBadge } from './EventIconBadge';

const NO_TYPES = [] as const;

const NAV_BUTTON =
  'inline-grid size-8 place-items-center bg-surface text-ink focus-ring transition-colors duration-150 hover:bg-surface-muted';

/**
 * Compact month calendar with the same pastel day wash as the full calendar. Picking a day
 * lists its events underneath; each opens in the Calendar page.
 */
export const MiniCalendar = () => {
  const today = toDateKey();
  const [month, setMonth] = useState(() => dayjs().startOf('month'));
  const [selected, setSelected] = useState(today);

  const range = useMemo(() => viewRange('month', month), [month]);
  const events = useEventsInRange({ ...range, types: NO_TYPES });
  const days = useMemo(() => monthGridDays(month), [month]);
  const byDate = useMemo(() => {
    const groups = new Map<string, EventWithLinks[]>();
    for (const event of events.data ?? []) {
      groups.set(event.date, [...(groups.get(event.date) ?? []), event]);
    }
    return groups;
  }, [events.data]);
  const selectedEvents = byDate.get(selected) ?? [];

  const shiftMonth = (amount: number) => {
    setMonth((current) => current.add(amount, 'month'));
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-3">
        <p
          className="text-base font-semibold tracking-[0.06em] text-ink uppercase"
          aria-live="polite"
        >
          {month.format('MMMM YYYY')}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMonth(dayjs().startOf('month'));
              setSelected(today);
            }}
            className="h-8 rounded-md border border-line px-3 text-xs font-semibold text-ink focus-ring transition-colors hover:bg-surface-muted"
          >
            Today
          </button>
          <div className="flex divide-x divide-line overflow-hidden rounded-md border border-line">
            <button
              type="button"
              aria-label="Previous month"
              className={NAV_BUTTON}
              onClick={() => {
                shiftMonth(-1);
              }}
            >
              <ChevronLeft className="size-4" strokeWidth={2} aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next month"
              className={NAV_BUTTON}
              onClick={() => {
                shiftMonth(1);
              }}
            >
              <ChevronRight className="size-4" strokeWidth={2} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <div
        key={month.format('YYYY-MM')}
        className="mt-4 overflow-hidden rounded-lg border border-line bg-line motion-safe:animate-settle-in"
      >
        <div className="grid grid-cols-7 gap-px border-b border-line">
          {WEEKDAY_LABELS.map((label) => (
            <span
              key={label}
              className="bg-surface py-2 text-center text-xs font-semibold text-ink-muted"
            >
              {label}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-px">
          {days.map((day) => {
            const key = toDateKey(day.toDate());
            const dayEvents = byDate.get(key) ?? [];
            const first = dayEvents[0];
            const inMonth = day.month() === month.month();
            const isToday = key === today;
            const isSelected = key === selected;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${day.format('dddd, D MMMM')}, ${String(dayEvents.length)} events`}
                onClick={() => {
                  setSelected(key);
                }}
                style={first ? eventColorStyle(first.type) : undefined}
                className={cn(
                  'relative flex h-12 flex-col items-end justify-between bg-surface p-1.5 focus-ring transition-[background-color,box-shadow] duration-200 ease-out-soft',
                  first ? EVENT_WASH : 'hover:bg-surface-muted',
                  isSelected && 'z-10 shadow-[inset_0_0_0_2px_var(--accent)]',
                )}
              >
                <span
                  className={cn(
                    'inline-grid size-6 place-items-center rounded-full text-xs font-semibold figures',
                    isToday ? 'bg-accent text-white' : inMonth ? 'text-ink' : 'text-ink-subtle/70',
                  )}
                >
                  {day.date()}
                </span>
                {dayEvents.length > 0 && (
                  <span className="flex gap-0.5 self-start" aria-hidden>
                    {dayEvents.slice(0, 3).map((event) => (
                      <span
                        key={event.id}
                        style={eventColorStyle(event.type)}
                        className="size-1.5 rounded-full bg-(--event-color)"
                      />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4">
        <p className="text-sm font-semibold text-ink">
          {selected === today ? 'Today, ' : ''}
          {dayjs(selected).format(selected === today ? 'D MMMM' : 'dddd, D MMMM')}
        </p>
        {selectedEvents.length === 0 ? (
          <p className="mt-2 rounded-md bg-surface-muted px-3 py-3 text-sm text-ink-muted">
            Nothing scheduled.
          </p>
        ) : (
          <ul className="mt-2 flex flex-col gap-1">
            {selectedEvents.slice(0, 3).map((event) => (
              <li key={event.id}>
                <Link
                  to={PATHS.calendar({ date: event.date, eventId: event.id })}
                  className={cn(
                    'flex items-center gap-2.5 rounded-md px-1.5 py-1.5 focus-ring transition-colors hover:bg-surface-muted',
                    eventStatusClass(event.status),
                  )}
                >
                  <EventIconBadge type={event.type} />
                  <span className="min-w-0 flex-1">
                    <span className="event-title block truncate text-sm font-semibold text-ink">
                      {event.title}
                    </span>
                    <span className="block text-xs text-ink-muted figures">
                      {formatTimeRange(event.startTime, event.endTime)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
            {selectedEvents.length > 3 && (
              <li>
                <Link
                  to={PATHS.calendar({ date: selected, view: 'day' })}
                  className="ml-1.5 rounded-sm text-xs font-semibold text-ink-muted focus-ring hover:text-ink hover:underline"
                >
                  +{selectedEvents.length - 3} more that day
                </Link>
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
};
