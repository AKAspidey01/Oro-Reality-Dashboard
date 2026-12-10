import { Lock } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { cn } from '@/utils/cn';
import { toDateKey, toTimeKey } from '@/utils/date';
import type { Dayjs } from '@/utils/date';

import type { EventWithLinks } from '../api/events.api';
import {
  formatTimeRange,
  GRID_END_HOUR,
  GRID_START_HOUR,
  hourLabel,
  toMinutes,
} from '../utils/calendar-dates';
import {
  EVENT_SURFACE,
  eventColorStyle,
  eventStatusClass,
  linkedRecordName,
} from '../utils/event-style';
import { EventIconBadge } from './EventIconBadge';

const HOUR_HEIGHT_REM = 3.5;
const GRID_START_MIN = GRID_START_HOUR * 60;
const GRID_END_MIN = GRID_END_HOUR * 60;
const HOURS = Array.from(
  { length: GRID_END_HOUR - GRID_START_HOUR },
  (_, index) => GRID_START_HOUR + index,
);

interface PositionedEvent {
  event: EventWithLinks;
  top: number;
  height: number;
  column: number;
  columns: number;
}

/**
 * Lays out a day's events: overlapping events share the width side by side. Events outside the
 * visible hours are clamped to the grid edges.
 */
const layoutDay = (events: readonly EventWithLinks[]): PositionedEvent[] => {
  const sorted = [...events].sort(
    (a, b) =>
      toMinutes(a.startTime) - toMinutes(b.startTime) ||
      toMinutes(b.endTime) - toMinutes(a.endTime),
  );
  const positioned: PositionedEvent[] = [];
  let cluster: PositionedEvent[] = [];
  let clusterEnd = -1;
  let columnEnds: number[] = [];

  const closeCluster = () => {
    const columns = Math.max(1, columnEnds.length);
    for (const item of cluster) item.columns = columns;
    positioned.push(...cluster);
    cluster = [];
    columnEnds = [];
  };

  for (const event of sorted) {
    const start = Math.max(GRID_START_MIN, Math.min(toMinutes(event.startTime), GRID_END_MIN - 15));
    const end = Math.max(start + 15, Math.min(toMinutes(event.endTime), GRID_END_MIN));
    if (start >= clusterEnd && cluster.length > 0) closeCluster();
    let column = columnEnds.findIndex((columnEnd) => columnEnd <= start);
    if (column === -1) {
      column = columnEnds.length;
      columnEnds.push(end);
    } else {
      columnEnds[column] = end;
    }
    clusterEnd = Math.max(clusterEnd, end);
    cluster.push({
      event,
      top: ((start - GRID_START_MIN) / 60) * HOUR_HEIGHT_REM,
      height: ((end - start) / 60) * HOUR_HEIGHT_REM,
      column,
      columns: 1,
    });
  }
  if (cluster.length > 0) closeCluster();
  return positioned;
};

/** Re-renders every minute so the current-time line moves. */
const useNow = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 60_000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);
  return now;
};

interface TimeGridProps {
  days: readonly Dayjs[];
  events: readonly EventWithLinks[];
  onOpenEvent: (eventId: string) => void;
  onCreate: (date: string, startTime: string) => void;
  /** Clicking a day header opens that day (week view only). */
  onShowDay?: (date: string) => void;
  /** Larger cards with location and linked record (day view). */
  detailed?: boolean;
}

/** Hour grid for the week (7 columns) and day (1 column) views. */
export const TimeGrid = ({
  days,
  events,
  onOpenEvent,
  onCreate,
  onShowDay,
  detailed = false,
}: TimeGridProps) => {
  const now = useNow();
  const todayKey = toDateKey(now);
  const nowMinutes = toMinutes(toTimeKey(now));
  const showNowLine = nowMinutes >= GRID_START_MIN && nowMinutes <= GRID_END_MIN;

  const byDay = useMemo(
    () =>
      days.map((day) => {
        const key = toDateKey(day.toDate());
        return { day, key, items: layoutDay(events.filter((event) => event.date === key)) };
      }),
    [days, events],
  );

  const gridColumns = {
    gridTemplateColumns: `3.5rem repeat(${String(days.length)}, minmax(0, 1fr))`,
  };

  return (
    <div className="overflow-x-auto">
      <div className={cn(days.length > 1 && 'min-w-[46rem]')}>
        {/* Day headers */}
        <div className="grid border-b border-line pb-2" style={gridColumns}>
          <span />
          {byDay.map(({ day, key }) => {
            const isToday = key === todayKey;
            const label = (
              <>
                <span className="text-xs font-semibold text-ink-muted">{day.format('ddd')}</span>
                <span
                  className={cn(
                    'inline-flex size-8 items-center justify-center rounded-full text-md font-bold figures',
                    isToday ? 'bg-accent text-white' : 'text-ink',
                  )}
                >
                  {day.date()}
                </span>
              </>
            );
            return onShowDay ? (
              <button
                key={key}
                type="button"
                onClick={() => {
                  onShowDay(key);
                }}
                aria-label={`Open ${day.format('dddd, D MMMM')}`}
                className="flex flex-col items-center gap-0.5 rounded-md py-1 focus-ring hover:bg-surface-muted"
              >
                {label}
              </button>
            ) : (
              <div key={key} className="flex flex-col items-center gap-0.5 py-1">
                {label}
              </div>
            );
          })}
        </div>

        {/* Hours */}
        <div className="grid" style={gridColumns}>
          <div aria-hidden>
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="relative"
                style={{ height: `${String(HOUR_HEIGHT_REM)}rem` }}
              >
                <span className="absolute -top-2 right-2 text-xs text-ink-subtle">
                  {hour === GRID_START_HOUR ? '' : hourLabel(hour)}
                </span>
              </div>
            ))}
          </div>

          {byDay.map(({ day, key, items }) => (
            <div key={key} className="relative border-l border-line">
              {HOURS.map((hour) => (
                <button
                  key={hour}
                  type="button"
                  aria-label={`Add event on ${day.format('D MMMM')} at ${hourLabel(hour)}`}
                  onClick={() => {
                    onCreate(key, `${String(hour).padStart(2, '0')}:00`);
                  }}
                  className="block w-full border-t border-line/70 transition-colors first:border-t-0 hover:bg-accent-soft/50 focus-visible:bg-accent-soft/60 focus-visible:outline-none"
                  style={{ height: `${String(HOUR_HEIGHT_REM)}rem` }}
                />
              ))}

              {items.map(({ event, top, height, column, columns }) => {
                const linked = linkedRecordName(event);
                return (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => {
                      onOpenEvent(event.id);
                    }}
                    style={{
                      ...eventColorStyle(event.type),
                      top: `${String(top)}rem`,
                      height: `${String(height)}rem`,
                      left: `calc(${String((column / columns) * 100)}% + 2px)`,
                      width: `calc(${String(100 / columns)}% - 4px)`,
                    }}
                    className={cn(
                      'absolute flex flex-col gap-0.5 overflow-hidden rounded-md py-1 pr-1.5 pl-1.5 text-left focus-ring transition-[filter] duration-200 ease-out-soft hover:z-10 hover:brightness-[0.97]',
                      height < 2.6 && 'justify-center',
                      EVENT_SURFACE,
                      eventStatusClass(event.status),
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <EventIconBadge type={event.type} size="sm" />
                      <span className="event-title truncate text-xs font-bold text-ink">
                        {event.source === 'SYSTEM' && (
                          <Lock
                            className="mr-1 inline size-3 align-[-1px]"
                            strokeWidth={2.25}
                            aria-hidden
                          />
                        )}
                        {event.title}
                      </span>
                    </span>
                    {height >= 2.6 && (
                      <span className="truncate text-xs text-ink-muted figures">
                        {formatTimeRange(event.startTime, event.endTime)}
                      </span>
                    )}
                    {detailed && height >= 2.8 && (linked ?? event.location) && (
                      <span className="truncate text-xs text-ink-muted">
                        {linked ?? event.location}
                      </span>
                    )}
                  </button>
                );
              })}

              {key === todayKey && showNowLine && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
                  style={{
                    top: `${String(((nowMinutes - GRID_START_MIN) / 60) * HOUR_HEIGHT_REM)}rem`,
                  }}
                >
                  <span className="-ml-1 size-2 rounded-full bg-danger" />
                  <span className="h-px flex-1 bg-danger" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
