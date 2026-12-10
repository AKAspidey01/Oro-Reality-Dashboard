import { cn } from '@/utils/cn';
import type { Dayjs } from '@/utils/date';
import { toDateKey } from '@/utils/date';

import type { EventWithLinks } from '../api/events.api';
import { EVENT_TYPE_META } from '../constants/event-meta';
import { formatClock, WEEKDAY_LABELS } from '../utils/calendar-dates';
import { EVENT_WASH, eventColorStyle, eventStatusClass } from '../utils/event-style';
import { EventIconBadge } from './EventIconBadge';

const MAX_ROWS = 2;

interface MonthGridProps {
  focused: Dayjs;
  days: Dayjs[];
  byDate: Map<string, EventWithLinks[]>;
  onOpenEvent: (eventId: string) => void;
  onCreate: (date: string) => void;
  onShowDay: (date: string) => void;
}

const eventLabel = (event: EventWithLinks) =>
  `${event.title}, ${EVENT_TYPE_META[event.type].label}, ${formatClock(event.startTime)}`;

/** A single event fills the cell: title, then its type badge and start time. */
const FeatureEvent = ({
  event,
  onOpen,
}: {
  event: EventWithLinks;
  onOpen: (id: string) => void;
}) => (
  <button
    type="button"
    aria-label={eventLabel(event)}
    onClick={(clickEvent) => {
      clickEvent.stopPropagation();
      onOpen(event.id);
    }}
    className={cn(
      'group/event flex w-full min-w-0 flex-col items-start gap-2 rounded-md text-left focus-ring',
      eventStatusClass(event.status),
    )}
  >
    <span className="event-title line-clamp-2 text-sm leading-snug font-semibold text-ink group-hover/event:underline">
      {event.title}
    </span>
    <span className="flex items-center gap-2">
      <EventIconBadge type={event.type} />
      <span className="text-xs font-medium text-ink-muted figures">
        {formatClock(event.startTime)}
      </span>
    </span>
  </button>
);

/** Several events stack as compact rows: badge, then title. */
const EventRow = ({ event, onOpen }: { event: EventWithLinks; onOpen: (id: string) => void }) => (
  <button
    type="button"
    aria-label={eventLabel(event)}
    title={eventLabel(event)}
    onClick={(clickEvent) => {
      clickEvent.stopPropagation();
      onOpen(event.id);
    }}
    className={cn(
      'group/event flex w-full min-w-0 items-center gap-1.5 rounded-md py-0.5 text-left focus-ring',
      eventStatusClass(event.status),
    )}
  >
    <EventIconBadge type={event.type} size="sm" />
    <span className="event-title truncate text-[0.8125rem] font-semibold text-ink group-hover/event:underline">
      {event.title}
    </span>
  </button>
);

/** Desktop month: one bordered sheet, pastel wash on days that have events. */
export const MonthGrid = ({
  focused,
  days,
  byDate,
  onOpenEvent,
  onCreate,
  onShowDay,
}: MonthGridProps) => {
  const today = toDateKey();

  return (
    <div
      role="grid"
      aria-label={focused.format('MMMM YYYY')}
      className="overflow-hidden rounded-xl border border-line bg-line"
    >
      <div role="row" className="grid grid-cols-7 gap-px border-b border-line">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            role="columnheader"
            className="bg-surface py-3 text-center text-sm font-semibold text-ink"
          >
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px">
        {days.map((day) => {
          const key = toDateKey(day.toDate());
          const dayEvents = byDate.get(key) ?? [];
          const first = dayEvents[0];
          const inMonth = day.month() === focused.month();
          const isToday = key === today;
          const hidden = dayEvents.length - MAX_ROWS;

          return (
            <div
              key={key}
              role="gridcell"
              aria-label={`${day.format('dddd, D MMMM')}, ${String(dayEvents.length)} events`}
              onClick={() => {
                onCreate(key);
              }}
              style={first ? eventColorStyle(first.type) : undefined}
              className={cn(
                'group relative flex min-h-32 cursor-pointer flex-col gap-2 bg-surface p-2.5 transition-[background-color,filter] duration-200 ease-out-soft',
                first ? cn(EVENT_WASH, 'hover:brightness-[0.98]') : 'hover:bg-surface-muted',
                !inMonth && !first && 'bg-surface/70',
              )}
            >
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={(clickEvent) => {
                    clickEvent.stopPropagation();
                    onShowDay(key);
                  }}
                  aria-label={`Open ${day.format('dddd, D MMMM')}`}
                  className={cn(
                    'inline-flex size-7 items-center justify-center rounded-full text-sm font-semibold figures focus-ring transition-colors duration-150',
                    isToday
                      ? 'bg-accent text-white shadow-[0_4px_10px_-4px_var(--accent)]'
                      : inMonth
                        ? 'text-ink hover:bg-surface/80'
                        : 'text-ink-subtle/70 hover:bg-surface/80',
                  )}
                >
                  {day.date()}
                </button>
              </div>

              {dayEvents.length === 1 && first ? (
                <FeatureEvent event={first} onOpen={onOpenEvent} />
              ) : (
                dayEvents.length > 1 && (
                  <div className="flex min-w-0 flex-col gap-1">
                    {dayEvents.slice(0, MAX_ROWS).map((event) => (
                      <EventRow key={event.id} event={event} onOpen={onOpenEvent} />
                    ))}
                    {hidden > 0 && (
                      <button
                        type="button"
                        onClick={(clickEvent) => {
                          clickEvent.stopPropagation();
                          onShowDay(key);
                        }}
                        className="self-start rounded-sm pl-0.5 text-xs font-semibold text-ink-muted focus-ring hover:text-ink hover:underline"
                      >
                        +{hidden} more
                      </button>
                    )}
                  </div>
                )
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
