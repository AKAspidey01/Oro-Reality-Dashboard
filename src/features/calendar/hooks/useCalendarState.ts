import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';

import { dayjs, toDateKey } from '@/utils/date';

import { EVENT_TYPES } from '../constants/event-meta';
import type { EventType } from '../types/event.types';
import { isDateKey } from '../utils/calendar-dates';
import type { CalendarView } from '../utils/calendar-dates';

export interface CalendarState {
  view: CalendarView;
  /** Focused date (YYYY-MM-DD). */
  date: string;
  /** Event whose details are open. */
  eventId: string | null;
  /** Visible event types (empty = all). */
  types: EventType[];
}

const isView = (value: string | null): value is CalendarView =>
  value === 'month' || value === 'week' || value === 'day';

const isEventType = (value: string): value is EventType =>
  (EVENT_TYPES as readonly string[]).includes(value);

/**
 * Calendar view, focused date, open event and type filter — stored in the URL so links from
 * other modules (PATHS.calendar) can open a specific day or event, and reloads keep the view.
 */
export const useCalendarState = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const state = useMemo<CalendarState>(() => {
    const view = searchParams.get('view');
    const date = searchParams.get('date');
    return {
      view: isView(view) ? view : 'month',
      date: isDateKey(date) ? date : toDateKey(),
      eventId: searchParams.get('eventId') ?? null,
      types: (searchParams.get('types') ?? '').split(',').filter(isEventType),
    };
  }, [searchParams]);

  const update = useCallback(
    (patch: Partial<CalendarState>) => {
      setSearchParams(
        (previous) => {
          const view = previous.get('view');
          const date = previous.get('date');
          const next: CalendarState = {
            view: isView(view) ? view : 'month',
            date: isDateKey(date) ? date : toDateKey(),
            eventId: previous.get('eventId') ?? null,
            types: (previous.get('types') ?? '').split(',').filter(isEventType),
            ...patch,
          };
          const params = new URLSearchParams();
          if (next.view !== 'month') params.set('view', next.view);
          if (next.date !== toDateKey()) params.set('date', next.date);
          if (next.eventId) params.set('eventId', next.eventId);
          if (next.types.length > 0) params.set('types', next.types.join(','));
          return params;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const focused = useMemo(() => dayjs(state.date), [state.date]);

  return { ...state, focused, update };
};
