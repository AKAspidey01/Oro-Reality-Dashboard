import { z } from 'zod';

import type { EventInput } from '../api/events.api';
import { EVENT_REMINDERS, EVENT_STATUSES, MANUAL_EVENT_TYPES } from '../constants/event-meta';
import type { CalendarEvent, EventType } from '../types/event.types';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const isManualType = (value: string): value is EventType =>
  (MANUAL_EVENT_TYPES as readonly string[]).includes(value);

const optionalId = z.string().transform((value) => (value === '' ? null : value));

/** Form values are strings (what inputs produce); the schema converts them to an EventInput. */
export const eventFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Give the event a title.')
      .max(120, 'Use at most 120 characters.'),
    type: z.string().refine(isManualType, 'Choose an event type.'),
    date: z.string().regex(DATE_PATTERN, 'Choose a date.'),
    startTime: z.string().regex(TIME_PATTERN, 'Choose a start time.'),
    endTime: z.string().regex(TIME_PATTERN, 'Choose an end time.'),
    location: z.string().trim().max(160, 'Use at most 160 characters.'),
    description: z.string().trim().max(2000, 'Use at most 2,000 characters.'),
    propertyId: optionalId,
    leadId: optionalId,
    customerId: optionalId,
    reminder: z.enum(EVENT_REMINDERS),
    status: z.enum(EVENT_STATUSES),
  })
  .refine((values) => values.endTime > values.startTime, {
    path: ['endTime'],
    error: 'The end time must be after the start time.',
  })
  .transform((values): EventInput => values);

export type EventFormValues = z.input<typeof eventFormSchema>;

const addHour = (time: string): string => {
  const [hours = 10, minutes = 0] = time.split(':').map(Number);
  const next = Math.min(hours + 1, 23);
  return `${String(next).padStart(2, '0')}:${String(next === 23 && hours === 23 ? 59 : minutes).padStart(2, '0')}`;
};

/** Blank form for a new event on `date`, optionally at a start time (end = +1 hour). */
export const newEventValues = (date: string, startTime = '10:00'): EventFormValues => ({
  title: '',
  type: 'SITE_VISIT',
  date,
  startTime,
  endTime: addHour(startTime),
  location: '',
  description: '',
  propertyId: '',
  leadId: '',
  customerId: '',
  reminder: 'HOUR_1',
  status: 'SCHEDULED',
});

export const toEventFormValues = (event: CalendarEvent): EventFormValues => ({
  title: event.title,
  type: event.type,
  date: event.date,
  startTime: event.startTime,
  endTime: event.endTime,
  location: event.location,
  description: event.description,
  propertyId: event.propertyId ?? '',
  leadId: event.leadId ?? '',
  customerId: event.customerId ?? '',
  reminder: event.reminder,
  status: event.status,
});
