/**
 * Sales API and the sale workflow. Frontend-only: reads and writes the demo data store.
 *
 * Every workflow step runs inside one `demoDb.write`, so related records change together or
 * not at all (the backend will use a database transaction):
 * - Recording an IN_PROGRESS sale reserves the property and moves the lead to Negotiation.
 * - Completing a sale marks the property SOLD, converts the lead, links the customer and
 *   generates a system SALE calendar event (kept in sync with the sale date).
 * - Cancelling an in-progress sale releases the property back to AVAILABLE.
 * A property can have only one active (in-progress or completed) sale.
 */
import { demoDb, newId, notFound, nowIso, respond } from '@/data/demo-db';
import type { DemoDatabase } from '@/data/demo-db';
import { pushNotification } from '@/data/notify';
import type { CalendarEvent } from '@/features/calendar';
import { insertCustomer } from '@/features/customers';
import type { Customer, CustomerInput } from '@/features/customers';
import type { Lead } from '@/features/leads';
import type { Property } from '@/features/properties';
import { ApiError } from '@/services/api/api-error';
import { formatCurrency } from '@/utils/format';

import { SALE_STATUSES } from '../constants/sale-meta';
import type { PaymentStatus, Sale, SaleStatus } from '../types/sale.types';

export const saleKeys = {
  all: ['sales'] as const,
  lists: () => [...saleKeys.all, 'list'] as const,
  list: (params: SaleListParams) => [...saleKeys.lists(), params] as const,
  detail: (id: string) => [...saleKeys.all, 'detail', id] as const,
  options: () => [...saleKeys.all, 'options'] as const,
};

export type SaleSort = 'newest' | 'oldest' | 'price-desc' | 'price-asc';

export interface SaleListParams {
  search: string;
  status: SaleStatus | null;
  payment: PaymentStatus | null;
  sort: SaleSort;
  page: number;
  pageSize: number;
}

export interface SaleSummary {
  sale: Sale;
  property: Property | null;
  customer: Customer | null;
}

export interface SaleListResult {
  items: SaleSummary[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
  statusCounts: Record<SaleStatus | 'ALL', number>;
  /** Sum of completed final prices (rupees), all time. */
  completedRevenue: number;
  /** Sum of in-progress final prices (rupees). */
  pipelineValue: number;
}

export interface SaleDetail extends SaleSummary {
  lead: Lead | null;
  /** The system calendar event recording this sale (completed sales only). */
  event: CalendarEvent | null;
}

export type SaleCustomerInput =
  { mode: 'existing'; customerId: string } | { mode: 'new'; details: CustomerInput };

export interface RecordSaleInput {
  propertyId: string;
  customer: SaleCustomerInput;
  leadId: string | null;
  finalPrice: number;
  /** YYYY-MM-DD */
  saleDate: string;
  status: Extract<SaleStatus, 'IN_PROGRESS' | 'COMPLETED'>;
  paymentStatus: PaymentStatus;
  amountPaid: number;
  transactionRef: string;
  notes: string;
}

export type SaleDetailsInput = Pick<Sale, 'finalPrice' | 'saleDate' | 'transactionRef' | 'notes'>;

export interface PaymentInput {
  paymentStatus: PaymentStatus;
  amountPaid: number;
}

const SALE = 'sale';

const findSale = (db: DemoDatabase, id: string): Sale => {
  const sale = db.sales.find((candidate) => candidate.id === id);
  if (!sale) throw notFound(SALE);
  return sale;
};

const findProperty = (db: DemoDatabase, id: string): Property => {
  const property = db.properties.find((candidate) => candidate.id === id);
  if (!property) throw notFound('property');
  return property;
};

const leadLog = (
  lead: Lead,
  type: Lead['activities'][number]['type'],
  description: string,
): void => {
  const now = nowIso();
  lead.activities.unshift({ id: newId(), type, description, createdAt: now });
  lead.updatedAt = now;
};

const validatePayment = (finalPrice: number, input: PaymentInput): PaymentInput => {
  if (input.amountPaid < 0 || input.amountPaid > finalPrice) {
    throw new ApiError('The amount received must be between ₹0 and the selling price.', {
      status: 400,
      fieldErrors: { amountPaid: `Enter up to ${formatCurrency(finalPrice)}.` },
    });
  }
  if (input.paymentStatus === 'PAID') return { paymentStatus: 'PAID', amountPaid: finalPrice };
  if (input.paymentStatus === 'PENDING') return { paymentStatus: 'PENDING', amountPaid: 0 };
  if (input.amountPaid === 0 || input.amountPaid === finalPrice) {
    throw new ApiError('A partial payment must be more than ₹0 and less than the selling price.', {
      status: 400,
      fieldErrors: { amountPaid: 'Enter the amount received so far.' },
    });
  }
  return input;
};

const saleEventTitle = (property: Property) => `Property sold – ${property.name}`;

/** Creates or re-syncs the system SALE event for a completed sale. */
const syncSaleEvent = (db: DemoDatabase, sale: Sale, property: Property): void => {
  const now = nowIso();
  const existing = db.events.find((event) => event.source === 'SYSTEM' && event.saleId === sale.id);
  const fields = {
    title: saleEventTitle(property),
    description: `Sale ${sale.referenceId} completed for ${formatCurrency(sale.finalPrice)}.`,
    date: sale.saleDate,
    location: `${property.location.locality}, ${property.location.city}`,
    propertyId: property.id,
    customerId: sale.customerId,
    leadId: sale.leadId,
    updatedAt: now,
  };
  if (existing) {
    Object.assign(existing, fields);
    return;
  }
  db.events.push({
    ...fields,
    id: newId(),
    type: 'SALE',
    startTime: '12:00',
    endTime: '13:00',
    saleId: sale.id,
    reminder: 'NONE',
    status: 'COMPLETED',
    source: 'SYSTEM',
    createdAt: now,
  });
};

/** The completion step shared by "record as completed" and "complete sale". */
const applyCompletion = (db: DemoDatabase, sale: Sale): void => {
  const property = findProperty(db, sale.propertyId);
  const now = nowIso();
  sale.status = 'COMPLETED';
  sale.completedAt = now;
  sale.updatedAt = now;

  property.availabilityStatus = 'SOLD'; // website visibility follows automatically
  property.updatedAt = now;

  const customer = db.customers.find((candidate) => candidate.id === sale.customerId);
  const lead = sale.leadId ? db.leads.find((candidate) => candidate.id === sale.leadId) : undefined;
  if (lead) {
    if (lead.status !== 'CONVERTED') {
      leadLog(
        lead,
        'CONVERTED',
        `Converted to a customer — bought ${property.name} (${sale.referenceId})`,
      );
    }
    lead.status = 'CONVERTED';
    lead.customerId = sale.customerId;
    lead.followUpAt = null;
  }
  if (customer && lead) customer.leadId ??= lead.id;

  syncSaleEvent(db, sale, property);
  pushNotification(db, {
    type: 'SALE',
    title: 'Sale completed',
    message: `${property.name} sold${customer ? ` to ${customer.fullName}` : ''} for ${formatCurrency(sale.finalPrice)}.`,
    link: `/sales/${sale.id}`,
  });
};

const summary = (db: DemoDatabase, sale: Sale): SaleSummary => ({
  sale: structuredClone(sale),
  property: structuredClone(
    db.properties.find((property) => property.id === sale.propertyId) ?? null,
  ),
  customer: structuredClone(
    db.customers.find((customer) => customer.id === sale.customerId) ?? null,
  ),
});

const SORTERS: Record<SaleSort, (a: Sale, b: Sale) => number> = {
  newest: (a, b) => b.saleDate.localeCompare(a.saleDate),
  oldest: (a, b) => a.saleDate.localeCompare(b.saleDate),
  'price-desc': (a, b) => b.finalPrice - a.finalPrice,
  'price-asc': (a, b) => a.finalPrice - b.finalPrice,
};

/** Properties that can be sold now: not SOLD and without another active sale. */
export const getSellableProperties = (db: DemoDatabase): Property[] =>
  db.properties.filter(
    (property) =>
      property.availabilityStatus !== 'SOLD' &&
      property.availabilityStatus !== 'INACTIVE' &&
      !db.sales.some((sale) => sale.propertyId === property.id && sale.status === 'IN_PROGRESS'),
  );

export const salesApi = {
  list: (params: SaleListParams): Promise<SaleListResult> => {
    const db = demoDb.read();
    const terms = params.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = db.sales.filter((sale) => {
      const property = db.properties.find((candidate) => candidate.id === sale.propertyId);
      const customer = db.customers.find((candidate) => candidate.id === sale.customerId);
      const haystack = [
        sale.referenceId,
        sale.transactionRef,
        property?.name ?? '',
        property?.location.city ?? '',
        customer?.fullName ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return (
        terms.every((term) => haystack.includes(term)) &&
        (!params.payment || sale.paymentStatus === params.payment)
      );
    });

    const statusCounts = Object.fromEntries([
      ['ALL', filtered.length],
      ...SALE_STATUSES.map((status) => [
        status,
        filtered.filter((sale) => sale.status === status).length,
      ]),
    ]) as SaleListResult['statusCounts'];

    const matching = (
      params.status ? filtered.filter((sale) => sale.status === params.status) : filtered
    ).sort(SORTERS[params.sort]);
    const pageCount = Math.max(1, Math.ceil(matching.length / params.pageSize));
    const page = Math.min(Math.max(1, params.page), pageCount);
    const start = (page - 1) * params.pageSize;

    return respond({
      items: matching.slice(start, start + params.pageSize).map((sale) => summary(db, sale)),
      total: matching.length,
      page,
      pageSize: params.pageSize,
      pageCount,
      statusCounts,
      completedRevenue: db.sales
        .filter((sale) => sale.status === 'COMPLETED')
        .reduce((sum, sale) => sum + sale.finalPrice, 0),
      pipelineValue: db.sales
        .filter((sale) => sale.status === 'IN_PROGRESS')
        .reduce((sum, sale) => sum + sale.finalPrice, 0),
    });
  },

  get: (id: string): Promise<SaleDetail> => {
    const db = demoDb.read();
    const sale = findSale(db, id);
    return respond({
      ...summary(db, sale),
      lead: structuredClone(
        sale.leadId ? (db.leads.find((lead) => lead.id === sale.leadId) ?? null) : null,
      ),
      event: structuredClone(
        db.events.find((event) => event.source === 'SYSTEM' && event.saleId === id) ?? null,
      ),
    });
  },

  /** Properties that can be sold right now (for the Record sale form). */
  sellableProperties: (): Promise<Property[]> =>
    respond(
      structuredClone(getSellableProperties(demoDb.read())).sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
    ),

  /** Records a sale (the full workflow). Creates the customer first when needed. */
  record: (input: RecordSaleInput): Promise<Sale> =>
    respond(
      demoDb.write((db) => {
        const property = findProperty(db, input.propertyId);
        if (property.availabilityStatus === 'SOLD') {
          throw new ApiError(
            `${property.name} is already sold. A property can be sold only once.`,
            {
              status: 409,
              fieldErrors: { propertyId: 'Already sold.' },
            },
          );
        }
        if (
          db.sales.some((sale) => sale.propertyId === property.id && sale.status === 'IN_PROGRESS')
        ) {
          throw new ApiError(
            `${property.name} already has a sale in progress. Complete or cancel it first.`,
            {
              status: 409,
              fieldErrors: { propertyId: 'Has a sale in progress.' },
            },
          );
        }
        if (input.finalPrice <= 0) {
          throw new ApiError('Enter the selling price.', {
            status: 400,
            fieldErrors: { finalPrice: 'Enter the selling price.' },
          });
        }
        const lead = input.leadId
          ? db.leads.find((candidate) => candidate.id === input.leadId)
          : undefined;
        if (input.leadId && !lead) throw notFound('lead');
        if (lead?.status === 'CONVERTED') {
          throw new ApiError(`${lead.fullName} is already converted through another sale.`, {
            status: 409,
            fieldErrors: { leadId: 'Already converted.' },
          });
        }

        const customerChoice = input.customer;
        let customer: Customer;
        if (customerChoice.mode === 'existing') {
          const existing = db.customers.find(
            (candidate) => candidate.id === customerChoice.customerId,
          );
          if (!existing) throw notFound('customer');
          customer = existing;
          if (lead) customer.leadId ??= lead.id;
        } else {
          customer = insertCustomer(db, customerChoice.details, lead?.id ?? null);
        }

        const payment = validatePayment(input.finalPrice, input);
        const now = nowIso();
        const sale: Sale = {
          id: newId(),
          referenceId: demoDb.nextReference(db, 'sale'),
          propertyId: property.id,
          customerId: customer.id,
          leadId: lead?.id ?? null,
          originalPrice: property.pricing.price,
          finalPrice: input.finalPrice,
          saleDate: input.saleDate,
          status: 'IN_PROGRESS',
          paymentStatus: payment.paymentStatus,
          amountPaid: payment.amountPaid,
          transactionRef: input.transactionRef.trim(),
          notes: input.notes.trim(),
          createdAt: now,
          updatedAt: now,
          completedAt: null,
          cancelledAt: null,
        };
        db.sales.push(sale);

        if (input.status === 'COMPLETED') {
          applyCompletion(db, sale);
        } else {
          property.availabilityStatus = 'RESERVED';
          property.updatedAt = now;
          if (lead) {
            if (lead.status !== 'NEGOTIATION') {
              leadLog(
                lead,
                'STATUS_CHANGED',
                `Status changed to Negotiation — sale ${sale.referenceId} recorded for ${property.name}`,
              );
            }
            lead.status = 'NEGOTIATION';
          }
          pushNotification(db, {
            type: 'SALE',
            title: 'Sale in progress',
            message: `${property.name} reserved for ${customer.fullName} (${sale.referenceId}).`,
            link: `/sales/${sale.id}`,
          });
        }
        return structuredClone(sale);
      }),
    ),

  /** IN_PROGRESS → COMPLETED, with every related update. */
  complete: (id: string): Promise<Sale> =>
    respond(
      demoDb.write((db) => {
        const sale = findSale(db, id);
        if (sale.status !== 'IN_PROGRESS') {
          throw new ApiError('Only sales in progress can be completed.', { status: 409 });
        }
        applyCompletion(db, sale);
        return structuredClone(sale);
      }),
    ),

  /** IN_PROGRESS → CANCELLED. Releases the property. Completed sales can't be cancelled. */
  cancel: (id: string, reason: string): Promise<Sale> =>
    respond(
      demoDb.write((db) => {
        const sale = findSale(db, id);
        if (sale.status !== 'IN_PROGRESS') {
          throw new ApiError(
            'Only sales in progress can be cancelled. Completed sales are permanent records.',
            {
              status: 409,
            },
          );
        }
        const now = nowIso();
        sale.status = 'CANCELLED';
        sale.cancelledAt = now;
        sale.updatedAt = now;
        if (reason.trim())
          sale.notes = [sale.notes, `Cancelled: ${reason.trim()}`].filter(Boolean).join('\n');

        const property = db.properties.find((candidate) => candidate.id === sale.propertyId);
        if (property?.availabilityStatus === 'RESERVED') {
          property.availabilityStatus = 'AVAILABLE';
          property.updatedAt = now;
        }
        const lead = sale.leadId
          ? db.leads.find((candidate) => candidate.id === sale.leadId)
          : undefined;
        if (lead)
          leadLog(
            lead,
            'UPDATED',
            `Sale ${sale.referenceId} was cancelled${reason.trim() ? `: ${reason.trim()}` : ''}`,
          );
        return structuredClone(sale);
      }),
    ),

  /** Edits price, date, reference and notes. Keeps the system SALE event in sync. */
  updateDetails: (id: string, input: SaleDetailsInput): Promise<Sale> =>
    respond(
      demoDb.write((db) => {
        const sale = findSale(db, id);
        if (sale.status === 'CANCELLED') {
          throw new ApiError('Cancelled sales can’t be edited.', { status: 409 });
        }
        if (input.finalPrice <= 0) {
          throw new ApiError('Enter the selling price.', {
            status: 400,
            fieldErrors: { finalPrice: 'Enter the selling price.' },
          });
        }
        Object.assign(sale, {
          finalPrice: input.finalPrice,
          saleDate: input.saleDate,
          transactionRef: input.transactionRef.trim(),
          notes: input.notes.trim(),
          updatedAt: nowIso(),
        });
        if (sale.amountPaid > sale.finalPrice || sale.paymentStatus === 'PAID') {
          sale.amountPaid =
            sale.paymentStatus === 'PAID'
              ? sale.finalPrice
              : Math.min(sale.amountPaid, sale.finalPrice);
        }
        if (sale.status === 'COMPLETED') syncSaleEvent(db, sale, findProperty(db, sale.propertyId));
        return structuredClone(sale);
      }),
    ),

  updatePayment: (id: string, input: PaymentInput): Promise<Sale> =>
    respond(
      demoDb.write((db) => {
        const sale = findSale(db, id);
        if (sale.status === 'CANCELLED')
          throw new ApiError('Cancelled sales can’t take payments.', { status: 409 });
        const payment = validatePayment(sale.finalPrice, input);
        const increased = payment.amountPaid > sale.amountPaid;
        Object.assign(sale, payment, { updatedAt: nowIso() });
        if (increased) {
          const customer = db.customers.find((candidate) => candidate.id === sale.customerId);
          pushNotification(db, {
            type: 'PAYMENT',
            title: payment.paymentStatus === 'PAID' ? 'Paid in full' : 'Payment received',
            message: `${formatCurrency(payment.amountPaid)} received so far${customer ? ` from ${customer.fullName}` : ''} (${sale.referenceId}).`,
            link: `/sales/${sale.id}`,
          });
        }
        return structuredClone(sale);
      }),
    ),
};
