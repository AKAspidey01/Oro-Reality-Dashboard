/**
 * DEMO DATA STORE — the frontend-only stand-in for the future backend database.
 *
 * Every record (properties, leads, customers, sales, calendar events, notifications) lives in
 * one document persisted to localStorage, seeded with realistic sample data on first load.
 * Feature API modules read and write through this store only; when the backend exists they
 * switch to HTTP calls and this folder is deleted.
 *
 * `write()` applies a change to a copy and persists it in one step, so multi-record workflows
 * (e.g. completing a sale) are all-or-nothing, like a database transaction.
 */
import type { CalendarEvent } from '@/features/calendar';
import type { Customer } from '@/features/customers';
import type { Lead } from '@/features/leads';
import type { AppNotification } from '@/features/notifications';
import type { Property } from '@/features/properties';
import type { Sale } from '@/features/sales';
import { ApiError } from '@/services/api/api-error';

import { buildSeedDatabase } from './seed';

const STORAGE_KEY = 'red:demo-db';
export const DEMO_SCHEMA_VERSION = 1;

export interface DemoCounters {
  property: number;
  lead: number;
  customer: number;
  sale: number;
}

export interface DemoDatabase {
  schemaVersion: number;
  seededAt: string;
  counters: DemoCounters;
  properties: Property[];
  leads: Lead[];
  customers: Customer[];
  sales: Sale[];
  events: CalendarEvent[];
  notifications: AppNotification[];
}

type Listener = () => void;

let current: DemoDatabase | null = null;
const listeners = new Set<Listener>();

const isDemoDatabase = (value: unknown): value is DemoDatabase =>
  typeof value === 'object' &&
  value !== null &&
  'schemaVersion' in value &&
  value.schemaVersion === DEMO_SCHEMA_VERSION;

const persist = (db: DemoDatabase): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    throw new ApiError(
      'Your browser storage is full, so the change could not be saved. Remove some photos or reset the demo data in Settings.',
      { status: 507 },
    );
  }
};

const load = (): DemoDatabase => {
  if (current) return current;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (isDemoDatabase(parsed)) {
      current = parsed;
      return current;
    }
  } catch {
    // Corrupt or unavailable storage: fall back to a fresh seed.
  }
  current = buildSeedDatabase(new Date());
  try {
    persist(current);
  } catch {
    // Storage blocked (e.g. private mode): keep working in memory for this session.
  }
  return current;
};

const PREFIXES: Record<keyof DemoCounters, string> = {
  property: 'PRP',
  lead: 'LD',
  customer: 'CUS',
  sale: 'SAL',
};

export const demoDb = {
  /** Current snapshot. Treat as read-only; change data through `write`. */
  read: (): DemoDatabase => load(),

  /** Applies `change` to a copy, persists it, then publishes it. All-or-nothing. */
  write: <T>(change: (draft: DemoDatabase) => T): T => {
    const draft = structuredClone(load());
    const result = change(draft);
    persist(draft);
    current = draft;
    listeners.forEach((listener) => {
      listener();
    });
    return result;
  },

  /** Next human-readable reference for a record type, e.g. LD-00025. Call inside `write`. */
  nextReference: (draft: DemoDatabase, kind: keyof DemoCounters): string => {
    draft.counters[kind] += 1;
    return `${PREFIXES[kind]}-${String(draft.counters[kind]).padStart(5, '0')}`;
  },

  /** Discards every change and restores the original sample data. */
  reset: (): void => {
    current = buildSeedDatabase(new Date());
    persist(current);
    listeners.forEach((listener) => {
      listener();
    });
  },

  /** Notified after every write or reset (used to refresh cached queries). */
  subscribe: (listener: Listener): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

/** Resolves like a network call so loading states and async code paths stay realistic. */
export const respond = <T>(value: T): Promise<T> => Promise.resolve(value);

export const nowIso = (): string => new Date().toISOString();

export const newId = (): string => crypto.randomUUID();

export const notFound = (what: string) =>
  new ApiError(`This ${what} no longer exists. It may have been deleted.`, { status: 404 });
