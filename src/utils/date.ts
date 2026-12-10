import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import relativeTime from 'dayjs/plugin/relativeTime';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

/**
 * Application-wide Day.js instance. Plugins are registered once here; import `dayjs` from this
 * module (enforced by ESLint) so every feature shares the same configuration.
 */
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);
dayjs.extend(customParseFormat);

export { dayjs };
export type { Dayjs, ConfigType as DateInput } from 'dayjs';

/** Local calendar date as YYYY-MM-DD (the format used for event and sale dates). */
export const toDateKey = (date: Date | string = new Date()): string =>
  dayjs(date).format('YYYY-MM-DD');

/** Local wall-clock time as HH:mm (24-hour). */
export const toTimeKey = (date: Date | string = new Date()): string => dayjs(date).format('HH:mm');
