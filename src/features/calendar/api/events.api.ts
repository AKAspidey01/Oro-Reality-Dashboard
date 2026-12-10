/**
 * Calendar API. Frontend-only: reads and writes the demo data store. SYSTEM events (recorded
 * sales) are generated and kept in sync by the sales workflow, so they can't be edited or
 * deleted here.
 */
import { demoDb, newId, notFound, nowIso, respond } from '@/data/demo-db';
import type { DemoDatabase } from '@/data/demo-db';
import { ApiError } from '@/services/api/api-error';
import { toDateKey, toTimeKey } from '@/utils/date';

import { MANUAL_EVENT_TYPES } from '../constants/event-meta';
import type { CalendarEvent, EventStatus, EventType } from '../types/event.types';

export const eventKeys = {
  all: ['events'] as const,
  range: (params: EventRangeParams) => [...eventKeys.all, 'range', params] as const,
  upcoming: (limit: number) => [...eventKeys.all, 'upcoming', limit] as const,
  detail: (id: string) => [...eventKeys.all, 'detail', id] as const,
};

export interface EventRangeParams {
  /** Inclusive YYYY-MM-DD */
  from: string;
  /** Inclusive YYYY-MM-DD */
  to: string;
  /** Only these types (empty = all). */
  types: readonly EventType[];
}

/** An event with display names of the records it links to. */
export interface EventWithLinks extends CalendarEvent {
  links: {
    property: { id: string; name: string } | null;
    lead: { id: string; name: string } | null;
    customer: { id: string; name: string } | null;
    sale: { id: string; referenceId: string } | null;
  };
}

export type EventInput = Pick<
  CalendarEvent,
  | 'title'
  | 'description'
  | 'type'
  | 'date'
  | 'startTime'
  | 'endTime'
  | 'location'
  | 'propertyId'
  | 'leadId'
  | 'customerId'
  | 'reminder'
  | 'status'
>;

const EVENT = 'event';

const byStart = (a: CalendarEvent, b: CalendarEvent) =>
  `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`);

const withLinks = (db: DemoDatabase, event: CalendarEvent): EventWithLinks => {
  const property = event.propertyId
    ? db.properties.find((p) => p.id === event.propertyId)
    : undefined;
  const lead = event.leadId ? db.leads.find((l) => l.id === event.leadId) : undefined;
  const customer = event.customerId
    ? db.customers.find((c) => c.id === event.customerId)
    : undefined;
  const sale = event.saleId ? db.sales.find((s) => s.id === event.saleId) : undefined;
  return {
    ...structuredClone(event),
    links: {
      property: property ? { id: property.id, name: property.name } : null,
      lead: lead ? { id: lead.id, name: lead.fullName } : null,
      customer: customer ? { id: customer.id, name: customer.fullName } : null,
      sale: sale ? { id: sale.id, referenceId: sale.referenceId } : null,
    },
  };
};

const findEvent = (db: DemoDatabase, id: string): CalendarEvent => {
  const event = db.events.find((candidate) => candidate.id === id);
  if (!event) throw notFound(EVENT);
  return event;
};

const assertManual = (event: CalendarEvent): void => {
  if (event.source === 'SYSTEM') {
    throw new ApiError(
      'This event was created by a recorded sale and stays in sync with it. Change the sale instead.',
      {
        status: 409,
      },
    );
  }
};

const validate = (db: DemoDatabase, input: EventInput): void => {
  if (!MANUAL_EVENT_TYPES.includes(input.type)) {
    throw new ApiError('Sale events are created automatically when a sale is completed.', {
      status: 400,
      fieldErrors: { type: 'Choose another event type.' },
    });
  }
  if (input.endTime <= input.startTime) {
    throw new ApiError('The end time must be after the start time.', {
      status: 400,
      fieldErrors: { endTime: 'Must be after the start time.' },
    });
  }
  const missing = (
    [
      ['propertyId', input.propertyId, db.properties],
      ['leadId', input.leadId, db.leads],
      ['customerId', input.customerId, db.customers],
    ] as const
  ).find(([, id, records]) => id !== null && !records.some((record) => record.id === id));
  if (missing) {
    throw new ApiError('A linked record no longer exists.', {
      status: 400,
      fieldErrors: { [missing[0]]: 'Choose again.' },
    });
  }
};

export const eventsApi = {
  /** Events whose date falls in the range, ordered by start. */
  range: (params: EventRangeParams): Promise<EventWithLinks[]> => {
    const db = demoDb.read();
    return respond(
      db.events
        .filter(
          (event) =>
            event.date >= params.from &&
            event.date <= params.to &&
            (params.types.length === 0 || params.types.includes(event.type)),
        )
        .sort(byStart)
        .map((event) => withLinks(db, event)),
    );
  },

  /** Next scheduled events from now (cancelled and completed excluded). */
  upcoming: (limit: number): Promise<EventWithLinks[]> => {
    const db = demoDb.read();
    const now = new Date();
    const nowKey = `${toDateKey(now)}T${toTimeKey(now)}`;
    return respond(
      db.events
        .filter(
          (event) => event.status === 'SCHEDULED' && `${event.date}T${event.endTime}` >= nowKey,
        )
        .sort(byStart)
        .slice(0, limit)
        .map((event) => withLinks(db, event)),
    );
  },

  get: (id: string): Promise<EventWithLinks> => {
    const db = demoDb.read();
    return respond(withLinks(db, findEvent(db, id)));
  },

  create: (input: EventInput): Promise<CalendarEvent> =>
    respond(
      demoDb.write((db) => {
        validate(db, input);
        const now = nowIso();
        const event: CalendarEvent = {
          ...input,
          id: newId(),
          saleId: null,
          source: 'MANUAL',
          createdAt: now,
          updatedAt: now,
        };
        db.events.push(event);
        return structuredClone(event);
      }),
    ),

  update: (id: string, input: EventInput): Promise<CalendarEvent> =>
    respond(
      demoDb.write((db) => {
        const event = findEvent(db, id);
        assertManual(event);
        validate(db, input);
        Object.assign(event, input, { updatedAt: nowIso() });
        return structuredClone(event);
      }),
    ),

  setStatus: (id: string, status: EventStatus): Promise<CalendarEvent> =>
    respond(
      demoDb.write((db) => {
        const event = findEvent(db, id);
        assertManual(event);
        event.status = status;
        event.updatedAt = nowIso();
        return structuredClone(event);
      }),
    ),

  remove: (id: string): Promise<void> => {
    demoDb.write((db) => {
      assertManual(findEvent(db, id));
      db.events = db.events.filter((event) => event.id !== id);
    });
    return respond(undefined);
  },
};
