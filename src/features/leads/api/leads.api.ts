/**
 * Leads API. Frontend-only: reads and writes the demo data store (src/data). Enforces the lead
 * rules itself — duplicate detection, CONVERTED only through a sale, history on every change —
 * so the UI can't bypass them. Swapping in HTTP calls later changes only this file.
 */
import { demoDb, newId, notFound, nowIso, respond } from '@/data/demo-db';
import type { DemoDatabase } from '@/data/demo-db';
import { pushNotification } from '@/data/notify';
import { ApiError } from '@/services/api/api-error';
import { formatDateTime } from '@/utils/format';

import { LEAD_STATUS_META, MANUAL_LEAD_STATUSES } from '../constants/lead-meta';
import type {
  Lead,
  LeadActivityType,
  LeadPriority,
  LeadSource,
  LeadStatus,
} from '../types/lead.types';

export const leadKeys = {
  all: ['leads'] as const,
  lists: () => [...leadKeys.all, 'list'] as const,
  list: (params: LeadListParams) => [...leadKeys.lists(), params] as const,
  options: () => [...leadKeys.all, 'options'] as const,
  detail: (id: string) => [...leadKeys.all, 'detail', id] as const,
};

export type LeadSort = 'newest' | 'oldest' | 'follow-up' | 'priority' | 'name';
export type LeadDateRange = 'ALL' | 'TODAY' | 'LAST_7_DAYS' | 'LAST_30_DAYS';
export type LeadFollowUpFilter = 'ALL' | 'DUE' | 'UPCOMING' | 'NONE';

export interface LeadListParams {
  search: string;
  status: LeadStatus | null;
  source: LeadSource | null;
  priority: LeadPriority | null;
  propertyId: string | null;
  createdWithin: LeadDateRange;
  followUp: LeadFollowUpFilter;
  sort: LeadSort;
  page: number;
  pageSize: number;
}

export interface LeadListResult {
  items: Lead[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
  /** Counts per status for the current filters (ignoring the status filter). */
  statusCounts: Record<LeadStatus | 'ALL', number>;
}

/** Editable lead fields. Status, notes and history change through dedicated actions. */
export interface LeadInput {
  fullName: string;
  email: string | null;
  phone: string;
  whatsapp: string | null;
  propertyId: string | null;
  interestedType: Lead['interestedType'];
  preferredLocation: string;
  budgetMin: number | null;
  budgetMax: number | null;
  message: string;
  source: LeadSource;
  priority: LeadPriority;
}

export interface FollowUpInput {
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  time: string;
  note: string;
  /** Also add the follow-up to the calendar (default true). */
  addToCalendar?: boolean;
}

const LEAD = 'lead';
const PRIORITY_RANK: Record<LeadPriority, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };
const DAY_MS = 86_400_000;

const digits = (phone: string) => phone.replace(/\D/g, '').slice(-10);

const findLead = (db: DemoDatabase, id: string): Lead => {
  const lead = db.leads.find((candidate) => candidate.id === id);
  if (!lead) throw notFound(LEAD);
  return lead;
};

const log = (lead: Lead, type: LeadActivityType, description: string): void => {
  const now = nowIso();
  lead.activities.unshift({ id: newId(), type, description, createdAt: now });
  lead.updatedAt = now;
};

/** Another open lead with the same phone or email — used to prevent duplicates. */
const findDuplicate = (
  db: DemoDatabase,
  input: Pick<LeadInput, 'phone' | 'email'>,
  ignoreId?: string,
) =>
  db.leads.find(
    (lead) =>
      lead.id !== ignoreId &&
      lead.status !== 'LOST' &&
      lead.status !== 'CONVERTED' &&
      (digits(lead.phone) === digits(input.phone) ||
        (input.email !== null &&
          lead.email !== null &&
          lead.email.toLowerCase() === input.email.toLowerCase())),
  );

const duplicateError = (lead: Lead) =>
  new ApiError(
    `${lead.fullName} (${lead.referenceId}) already has an open lead with this phone or email.`,
    {
      status: 409,
      code: 'DUPLICATE_LEAD',
      fieldErrors: { phone: `Already used by ${lead.fullName} (${lead.referenceId}).` },
    },
  );

const matchesSearch = (lead: Lead, search: string, db: DemoDatabase): boolean => {
  if (!search) return true;
  const property = lead.propertyId ? db.properties.find((p) => p.id === lead.propertyId) : null;
  const haystack = [
    lead.referenceId,
    lead.fullName,
    lead.email ?? '',
    lead.phone,
    lead.preferredLocation,
    property?.name ?? '',
  ]
    .join(' ')
    .toLowerCase();
  return search
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((term) => haystack.includes(term) || digits(haystack).includes(term));
};

const withinRange = (createdAt: string, range: LeadDateRange, now: number): boolean => {
  const age = now - new Date(createdAt).getTime();
  switch (range) {
    case 'TODAY':
      return new Date(createdAt).toDateString() === new Date(now).toDateString();
    case 'LAST_7_DAYS':
      return age <= 7 * DAY_MS;
    case 'LAST_30_DAYS':
      return age <= 30 * DAY_MS;
    default:
      return true;
  }
};

const matchesFollowUp = (lead: Lead, filter: LeadFollowUpFilter, now: number): boolean => {
  if (filter === 'ALL') return true;
  if (filter === 'NONE') return lead.followUpAt === null;
  if (lead.followUpAt === null) return false;
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);
  const due = new Date(lead.followUpAt).getTime() <= endOfToday.getTime();
  return filter === 'DUE' ? due : !due;
};

const SORTERS: Record<LeadSort, (a: Lead, b: Lead) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
  name: (a, b) => a.fullName.localeCompare(b.fullName),
  priority: (a, b) =>
    PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || b.createdAt.localeCompare(a.createdAt),
  'follow-up': (a, b) => (a.followUpAt ?? '9999').localeCompare(b.followUpAt ?? '9999'),
};

const validateInput = (db: DemoDatabase, input: LeadInput): void => {
  if (input.propertyId && !db.properties.some((property) => property.id === input.propertyId)) {
    throw new ApiError('The selected property no longer exists.', {
      status: 400,
      fieldErrors: { propertyId: 'Choose another property.' },
    });
  }
  if (input.budgetMin !== null && input.budgetMax !== null && input.budgetMin > input.budgetMax) {
    throw new ApiError('The minimum budget is above the maximum.', {
      status: 400,
      fieldErrors: { budgetMax: 'Must be at least the minimum budget.' },
    });
  }
};

/** Sample inquiries for "Simulate website inquiry" — shows how the website form feeds leads. */
const WEBSITE_INQUIRIES = [
  {
    fullName: 'Sai Charan Yerra',
    email: 'saicharan.yerra@gmail.com',
    phone: '+91 98855 40172',
    message: 'Is this property still available? I would like to schedule a visit this Sunday.',
  },
  {
    fullName: 'Nikhila Vemuri',
    email: 'nikhila.vemuri@gmail.com',
    phone: '+91 90527 83316',
    message: 'Please share the brochure and the final price.',
  },
  {
    fullName: 'Prakash Rao Bodda',
    email: 'prakash.bodda@yahoo.com',
    phone: '+91 94401 22958',
    message: 'Interested. Do you assist with home loans?',
  },
  {
    fullName: 'Sravani Gudivada',
    email: 'sravani.g@outlook.com',
    phone: '+91 87900 51247',
    message: 'Can I get the floor plan and the society maintenance details?',
  },
  {
    fullName: 'Hemanth Kumar Tadi',
    email: 'hemanth.tadi@gmail.com',
    phone: '+91 99665 70831',
    message: 'Looking to buy within two months. Is the price negotiable?',
  },
];

export const leadsApi = {
  list: (params: LeadListParams): Promise<LeadListResult> => {
    const db = demoDb.read();
    const now = Date.now();
    const filtered = db.leads.filter(
      (lead) =>
        matchesSearch(lead, params.search, db) &&
        (!params.source || lead.source === params.source) &&
        (!params.priority || lead.priority === params.priority) &&
        (!params.propertyId || lead.propertyId === params.propertyId) &&
        withinRange(lead.createdAt, params.createdWithin, now) &&
        matchesFollowUp(lead, params.followUp, now),
    );

    const statusCounts = Object.fromEntries([
      ['ALL', filtered.length],
      ...Object.keys(LEAD_STATUS_META).map((status) => [
        status,
        filtered.filter((lead) => lead.status === status).length,
      ]),
    ]) as LeadListResult['statusCounts'];

    const matching = (
      params.status ? filtered.filter((lead) => lead.status === params.status) : filtered
    ).sort(SORTERS[params.sort]);
    const pageCount = Math.max(1, Math.ceil(matching.length / params.pageSize));
    const page = Math.min(Math.max(1, params.page), pageCount);
    const start = (page - 1) * params.pageSize;

    return respond({
      items: structuredClone(matching.slice(start, start + params.pageSize)),
      total: matching.length,
      page,
      pageSize: params.pageSize,
      pageCount,
      statusCounts,
    });
  },

  /** All leads, newest first — for pickers (sales, calendar). */
  all: (): Promise<Lead[]> => respond(structuredClone(demoDb.read().leads).sort(SORTERS.newest)),

  get: (id: string): Promise<Lead> => respond(structuredClone(findLead(demoDb.read(), id))),

  create: (
    input: LeadInput,
    options: { status?: LeadStatus; followUpAt?: string | null } = {},
  ): Promise<Lead> =>
    respond(
      demoDb.write((db) => {
        validateInput(db, input);
        const duplicate = findDuplicate(db, input);
        if (duplicate) throw duplicateError(duplicate);
        const status = options.status ?? 'NEW';
        if (!MANUAL_LEAD_STATUSES.includes(status)) {
          throw new ApiError('Leads become Converted only by completing a sale.', { status: 409 });
        }
        const now = nowIso();
        const lead: Lead = {
          ...input,
          id: newId(),
          referenceId: demoDb.nextReference(db, 'lead'),
          status,
          followUpAt: options.followUpAt ?? null,
          notes: [],
          activities: [],
          customerId: null,
          createdAt: now,
          updatedAt: now,
          lastContactedAt: null,
        };
        log(
          lead,
          'CREATED',
          input.source === 'WEBSITE'
            ? 'Inquiry received from the website contact form'
            : 'Lead added manually',
        );
        db.leads.push(lead);
        return structuredClone(lead);
      }),
    ),

  update: (id: string, input: LeadInput): Promise<Lead> =>
    respond(
      demoDb.write((db) => {
        validateInput(db, input);
        const lead = findLead(db, id);
        const duplicate = findDuplicate(db, input, id);
        if (duplicate) throw duplicateError(duplicate);
        Object.assign(lead, input);
        log(lead, 'UPDATED', 'Lead details updated');
        return structuredClone(lead);
      }),
    ),

  setStatus: (id: string, status: LeadStatus): Promise<Lead> =>
    respond(
      demoDb.write((db) => {
        const lead = findLead(db, id);
        if (lead.status === 'CONVERTED') {
          throw new ApiError(
            'Converted leads keep their status; they are linked to a completed sale.',
            { status: 409 },
          );
        }
        if (!MANUAL_LEAD_STATUSES.includes(status)) {
          throw new ApiError('Leads become Converted only by completing a sale in Sales.', {
            status: 409,
          });
        }
        if (lead.status === status) return structuredClone(lead);
        log(
          lead,
          'STATUS_CHANGED',
          `Status changed from ${LEAD_STATUS_META[lead.status].label} to ${LEAD_STATUS_META[status].label}`,
        );
        lead.status = status;
        return structuredClone(lead);
      }),
    ),

  /** Records a call/message. A NEW lead moves to CONTACTED. */
  markContacted: (id: string, summary: string): Promise<Lead> =>
    respond(
      demoDb.write((db) => {
        const lead = findLead(db, id);
        lead.lastContactedAt = nowIso();
        log(lead, 'CONTACTED', summary.trim() || 'Contacted the lead');
        if (lead.status === 'NEW') {
          log(lead, 'STATUS_CHANGED', 'Status changed from New to Contacted');
          lead.status = 'CONTACTED';
        }
        return structuredClone(lead);
      }),
    ),

  addNote: (id: string, text: string): Promise<Lead> =>
    respond(
      demoDb.write((db) => {
        const trimmed = text.trim();
        if (!trimmed)
          throw new ApiError('Write a note first.', {
            status: 400,
            fieldErrors: { text: 'Write a note first.' },
          });
        const lead = findLead(db, id);
        const now = nowIso();
        lead.notes.unshift({ id: newId(), text: trimmed, createdAt: now });
        log(
          lead,
          'NOTE_ADDED',
          `Note added: “${trimmed.length > 80 ? `${trimmed.slice(0, 80)}…` : trimmed}”`,
        );
        return structuredClone(lead);
      }),
    ),

  deleteNote: (id: string, noteId: string): Promise<Lead> =>
    respond(
      demoDb.write((db) => {
        const lead = findLead(db, id);
        lead.notes = lead.notes.filter((note) => note.id !== noteId);
        lead.updatedAt = nowIso();
        return structuredClone(lead);
      }),
    ),

  /** Sets the next follow-up and (by default) adds it to the calendar, linked to the lead. */
  scheduleFollowUp: (id: string, input: FollowUpInput): Promise<Lead> =>
    respond(
      demoDb.write((db) => {
        const lead = findLead(db, id);
        if (lead.status === 'CONVERTED' || lead.status === 'LOST') {
          throw new ApiError('Follow-ups can only be scheduled for open leads.', { status: 409 });
        }
        const start = new Date(`${input.date}T${input.time}`);
        if (Number.isNaN(start.getTime())) {
          throw new ApiError('Choose a valid date and time.', {
            status: 400,
            fieldErrors: { date: 'Choose a valid date.' },
          });
        }
        lead.followUpAt = start.toISOString();
        log(lead, 'FOLLOW_UP_SCHEDULED', `Follow-up scheduled for ${formatDateTime(start)}`);
        if (input.addToCalendar ?? true) {
          const end = new Date(start.getTime() + 30 * 60_000);
          const now = nowIso();
          db.events.push({
            id: newId(),
            title: `Follow-up – ${lead.fullName}`,
            description:
              input.note.trim() || `Follow up with ${lead.fullName} (${lead.referenceId}).`,
            type: 'FOLLOW_UP',
            date: input.date,
            startTime: input.time,
            endTime: `${String(end.getHours()).padStart(2, '0')}:${String(end.getMinutes()).padStart(2, '0')}`,
            location: 'Phone call',
            propertyId: lead.propertyId,
            leadId: lead.id,
            customerId: lead.customerId,
            saleId: null,
            reminder: 'MINUTES_15',
            status: 'SCHEDULED',
            source: 'MANUAL',
            createdAt: now,
            updatedAt: now,
          });
        }
        return structuredClone(lead);
      }),
    ),

  clearFollowUp: (id: string): Promise<Lead> =>
    respond(
      demoDb.write((db) => {
        const lead = findLead(db, id);
        lead.followUpAt = null;
        lead.updatedAt = nowIso();
        return structuredClone(lead);
      }),
    ),

  /** Leads linked to a sale are kept for the sales history. Linked events stay, unlinked. */
  remove: (id: string): Promise<void> => {
    demoDb.write((db) => {
      const lead = findLead(db, id);
      if (lead.status === 'CONVERTED' || db.sales.some((sale) => sale.leadId === id)) {
        throw new ApiError(
          `${lead.fullName} is linked to a sale, so the lead is kept for the sales history.`,
          {
            status: 409,
          },
        );
      }
      db.leads = db.leads.filter((candidate) => candidate.id !== id);
      for (const event of db.events) if (event.leadId === id) event.leadId = null;
      for (const customer of db.customers) if (customer.leadId === id) customer.leadId = null;
    });
    return respond(undefined);
  },

  /**
   * DEMO: simulates the public website's contact form submitting an inquiry. Mirrors what the
   * backend endpoint will do: create a WEBSITE lead linked to the property, or — if the same
   * person already has an open lead — record a repeat inquiry instead of a duplicate.
   */
  simulateWebsiteInquiry: (): Promise<{ lead: Lead; duplicate: boolean }> =>
    respond(
      demoDb.write((db) => {
        const published = db.properties.filter(
          (property) =>
            property.publicationStatus === 'PUBLISHED' &&
            (property.availabilityStatus === 'AVAILABLE' ||
              property.availabilityStatus === 'UNDER_NEGOTIATION'),
        );
        const property = published[Math.floor(Math.random() * published.length)] ?? null;
        const sample =
          WEBSITE_INQUIRIES[db.counters.lead % WEBSITE_INQUIRIES.length] ?? WEBSITE_INQUIRIES[0];
        if (!sample) throw new ApiError('No sample inquiry available.');

        const existing = findDuplicate(db, sample);
        if (existing) {
          log(
            existing,
            'CREATED',
            `Repeat website inquiry${property ? ` about ${property.name}` : ''}: “${sample.message}”`,
          );
          pushNotification(db, {
            type: 'LEAD',
            title: 'Repeat website inquiry',
            message: `${existing.fullName} sent another inquiry — added to the existing lead.`,
            link: `/leads/${existing.id}`,
          });
          return { lead: structuredClone(existing), duplicate: true };
        }

        const now = nowIso();
        const lead: Lead = {
          ...sample,
          id: newId(),
          referenceId: demoDb.nextReference(db, 'lead'),
          whatsapp: sample.phone,
          propertyId: property?.id ?? null,
          interestedType: property?.type ?? null,
          preferredLocation: property
            ? `${property.location.locality}, ${property.location.city}`
            : '',
          budgetMin: null,
          budgetMax: null,
          source: 'WEBSITE',
          status: 'NEW',
          priority: 'MEDIUM',
          followUpAt: null,
          notes: [],
          activities: [],
          customerId: null,
          createdAt: now,
          updatedAt: now,
          lastContactedAt: null,
        };
        log(
          lead,
          'CREATED',
          `Inquiry received from the website contact form${property ? ` about ${property.name}` : ''}`,
        );
        db.leads.push(lead);
        pushNotification(db, {
          type: 'LEAD',
          title: 'New website inquiry',
          message: `${lead.fullName}${property ? ` asked about ${property.name}` : ' sent an inquiry'}.`,
          link: `/leads/${lead.id}`,
        });
        return { lead: structuredClone(lead), duplicate: false };
      }),
    ),
};
