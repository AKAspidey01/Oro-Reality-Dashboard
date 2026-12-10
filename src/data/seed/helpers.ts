/** Date helpers for seed data, relative to the moment the demo data is created. */

const pad = (value: number) => String(value).padStart(2, '0');

/** YYYY-MM-DD in local time, `days` from `now` (negative = past). */
export const dateOnly = (now: Date, days: number): string => {
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  return `${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/** ISO timestamp `days` from `now` at a local wall-clock time, e.g. at(now, -3, '10:30'). */
export const at = (now: Date, days: number, time = '10:00'): string => {
  const [hours = 10, minutes = 0] = time.split(':').map(Number);
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};

/** ISO timestamp `hours` before `now`. */
export const hoursAgo = (now: Date, hours: number): string =>
  new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString();

let sequence = 0;
/** Deterministic, readable ids for seed sub-records (notes, activities). */
export const seedId = (prefix: string): string => {
  sequence += 1;
  return `${prefix}-${String(sequence).padStart(4, '0')}`;
};
