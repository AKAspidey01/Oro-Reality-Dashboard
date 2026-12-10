import { dayjs, toDateKey } from '@/utils/date';
import type { Dayjs } from '@/utils/date';

export type CalendarView = 'month' | 'week' | 'day';

export const CALENDAR_VIEWS: readonly { value: CalendarView; label: string }[] = [
  { value: 'month', label: 'Month' },
  { value: 'week', label: 'Week' },
  { value: 'day', label: 'Day' },
];

/** First and last hour shown in the week and day time grids. */
export const GRID_START_HOUR = 7;
export const GRID_END_HOUR = 21;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const isDateKey = (value: string | null): value is string =>
  value !== null && DATE_PATTERN.test(value) && dayjs(value).isValid();

/** Monday of the week containing `date`. */
export const startOfWeek = (date: Dayjs): Dayjs =>
  date.subtract((date.day() + 6) % 7, 'day').startOf('day');

export const weekDays = (date: Dayjs): Dayjs[] => {
  const start = startOfWeek(date);
  return Array.from({ length: 7 }, (_, index) => start.add(index, 'day'));
};

/** 6 × 7 days covering the month (Monday-first), including leading/trailing days. */
export const monthGridDays = (date: Dayjs): Dayjs[] => {
  const start = startOfWeek(date.startOf('month'));
  return Array.from({ length: 42 }, (_, index) => start.add(index, 'day'));
};

/** Inclusive date range fetched for a view. */
export const viewRange = (view: CalendarView, date: Dayjs): { from: string; to: string } => {
  if (view === 'month') {
    const days = monthGridDays(date);
    return { from: toDateKey(days[0]?.toDate()), to: toDateKey(days[days.length - 1]?.toDate()) };
  }
  if (view === 'week') {
    const days = weekDays(date);
    return { from: toDateKey(days[0]?.toDate()), to: toDateKey(days[6]?.toDate()) };
  }
  const key = toDateKey(date.toDate());
  return { from: key, to: key };
};

export const shiftDate = (view: CalendarView, date: Dayjs, direction: 1 | -1): Dayjs =>
  date.add(direction, view);

/** "December 2026", "8 – 14 Dec 2026" or "Wednesday, 9 December 2026". */
export const viewTitle = (view: CalendarView, date: Dayjs): string => {
  if (view === 'month') return date.format('MMMM YYYY');
  if (view === 'day') return date.format('dddd, D MMMM YYYY');
  const days = weekDays(date);
  const first = days[0] ?? date;
  const last = days[6] ?? date;
  if (first.year() !== last.year())
    return `${first.format('D MMM YYYY')} – ${last.format('D MMM YYYY')}`;
  if (first.month() !== last.month())
    return `${first.format('D MMM')} – ${last.format('D MMM YYYY')}`;
  return `${first.format('D')} – ${last.format('D MMM YYYY')}`;
};

/** "10:30" → "10:30 am" */
export const formatClock = (time: string): string => dayjs(`2000-01-01T${time}`).format('h:mm a');

export const formatTimeRange = (start: string, end: string): string =>
  `${formatClock(start)} – ${formatClock(end)}`;

/** Minutes since midnight for "HH:mm". */
export const toMinutes = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export const hourLabel = (hour: number): string => dayjs().hour(hour).minute(0).format('h a');

/** "Today", "Tomorrow", "Yesterday" or "Fri, 12 Dec". */
export const relativeDayLabel = (dateKey: string): string => {
  const date = dayjs(dateKey);
  const today = dayjs().startOf('day');
  const diff = date.startOf('day').diff(today, 'day');
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return date.format(date.year() === today.year() ? 'ddd, D MMM' : 'ddd, D MMM YYYY');
};

export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
