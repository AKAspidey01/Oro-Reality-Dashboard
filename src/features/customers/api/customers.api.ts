/**
 * Customers API. Frontend-only: reads and writes the demo data store (src/data). Purchases are
 * not stored on the customer — they are derived from Sales, so there is one source of truth.
 */
import { demoDb, newId, notFound, nowIso, respond } from '@/data/demo-db';
import type { DemoDatabase } from '@/data/demo-db';
import type { Lead } from '@/features/leads';
import type { Property } from '@/features/properties';
import type { Sale } from '@/features/sales';
import { ApiError } from '@/services/api/api-error';

import type { Customer } from '../types/customer.types';

export const customerKeys = {
  all: ['customers'] as const,
  lists: () => [...customerKeys.all, 'list'] as const,
  list: (params: CustomerListParams) => [...customerKeys.lists(), params] as const,
  options: () => [...customerKeys.all, 'options'] as const,
  detail: (id: string) => [...customerKeys.all, 'detail', id] as const,
  cities: () => [...customerKeys.all, 'cities'] as const,
};

export type CustomerSort = 'newest' | 'name' | 'total-spent' | 'last-purchase';
export type CustomerPurchaseFilter = 'ALL' | 'PURCHASED' | 'IN_PROGRESS' | 'NO_PURCHASE';

export interface CustomerListParams {
  search: string;
  city: string | null;
  purchase: CustomerPurchaseFilter;
  sort: CustomerSort;
  page: number;
  pageSize: number;
}

/** A customer with figures derived from their sales. */
export interface CustomerSummary {
  customer: Customer;
  /** Completed purchases. */
  purchasedCount: number;
  inProgressCount: number;
  /** Sum of completed sale prices (rupees). */
  totalSpent: number;
  /** Date of the most recent completed purchase (YYYY-MM-DD). */
  lastPurchaseDate: string | null;
  /** Names of completed-purchase properties, newest first. */
  propertyNames: string[];
}

export interface CustomerListResult {
  items: CustomerSummary[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

export interface CustomerPurchase {
  sale: Sale;
  property: Property | null;
}

export interface CustomerProfile {
  customer: Customer;
  summary: CustomerSummary;
  /** Every sale for this customer, newest first (completed, in progress and cancelled). */
  purchases: CustomerPurchase[];
  /** The lead the customer converted from, if any. */
  lead: Lead | null;
}

export type CustomerInput = Pick<
  Customer,
  | 'fullName'
  | 'email'
  | 'phone'
  | 'alternatePhone'
  | 'address'
  | 'city'
  | 'state'
  | 'pinCode'
  | 'notes'
>;

const CUSTOMER = 'customer';
const digits = (phone: string) => phone.replace(/\D/g, '').slice(-10);

const findCustomer = (db: DemoDatabase, id: string): Customer => {
  const customer = db.customers.find((candidate) => candidate.id === id);
  if (!customer) throw notFound(CUSTOMER);
  return customer;
};

const summarise = (db: DemoDatabase, customer: Customer): CustomerSummary => {
  const sales = db.sales.filter((sale) => sale.customerId === customer.id);
  const completed = sales
    .filter((sale) => sale.status === 'COMPLETED')
    .sort((a, b) => b.saleDate.localeCompare(a.saleDate));
  return {
    customer: structuredClone(customer),
    purchasedCount: completed.length,
    inProgressCount: sales.filter((sale) => sale.status === 'IN_PROGRESS').length,
    totalSpent: completed.reduce((sum, sale) => sum + sale.finalPrice, 0),
    lastPurchaseDate: completed[0]?.saleDate ?? null,
    propertyNames: completed.map(
      (sale) =>
        db.properties.find((property) => property.id === sale.propertyId)?.name ??
        'Deleted property',
    ),
  };
};

/** Rejects a second customer with the same phone or email. */
export const assertUniqueCustomer = (
  db: DemoDatabase,
  input: Pick<CustomerInput, 'email' | 'phone'>,
  ignoreId?: string,
): void => {
  const clash = db.customers.find(
    (customer) =>
      customer.id !== ignoreId &&
      (digits(customer.phone) === digits(input.phone) ||
        customer.email.toLowerCase() === input.email.trim().toLowerCase()),
  );
  if (clash) {
    const field = digits(clash.phone) === digits(input.phone) ? 'phone' : 'email';
    throw new ApiError(
      `${clash.fullName} (${clash.referenceId}) already uses this ${field === 'phone' ? 'phone number' : 'email'}.`,
      {
        status: 409,
        code: 'DUPLICATE_CUSTOMER',
        fieldErrors: { [field]: `Already used by ${clash.fullName} (${clash.referenceId}).` },
      },
    );
  }
};

/** Creates a customer inside an existing demo-db transaction (also used by the sales workflow). */
export const insertCustomer = (
  db: DemoDatabase,
  input: CustomerInput,
  leadId: string | null,
): Customer => {
  assertUniqueCustomer(db, input);
  const now = nowIso();
  const customer: Customer = {
    ...input,
    email: input.email.trim(),
    id: newId(),
    referenceId: demoDb.nextReference(db, 'customer'),
    leadId,
    createdAt: now,
    updatedAt: now,
  };
  db.customers.push(customer);
  return customer;
};

const SORTERS: Record<CustomerSort, (a: CustomerSummary, b: CustomerSummary) => number> = {
  newest: (a, b) => b.customer.createdAt.localeCompare(a.customer.createdAt),
  name: (a, b) => a.customer.fullName.localeCompare(b.customer.fullName),
  'total-spent': (a, b) => b.totalSpent - a.totalSpent,
  'last-purchase': (a, b) => (b.lastPurchaseDate ?? '').localeCompare(a.lastPurchaseDate ?? ''),
};

export const customersApi = {
  list: (params: CustomerListParams): Promise<CustomerListResult> => {
    const db = demoDb.read();
    const terms = params.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matching = db.customers
      .map((customer) => summarise(db, customer))
      .filter(({ customer, purchasedCount, inProgressCount, propertyNames }) => {
        const haystack = [
          customer.referenceId,
          customer.fullName,
          customer.email,
          customer.phone,
          customer.city,
          ...propertyNames,
        ]
          .join(' ')
          .toLowerCase();
        const purchaseMatch =
          params.purchase === 'ALL' ||
          (params.purchase === 'PURCHASED' && purchasedCount > 0) ||
          (params.purchase === 'IN_PROGRESS' && inProgressCount > 0) ||
          (params.purchase === 'NO_PURCHASE' && purchasedCount === 0 && inProgressCount === 0);
        return (
          terms.every((term) => haystack.includes(term) || digits(haystack).includes(term)) &&
          (!params.city || customer.city.toLowerCase() === params.city.toLowerCase()) &&
          purchaseMatch
        );
      })
      .sort(SORTERS[params.sort]);

    const pageCount = Math.max(1, Math.ceil(matching.length / params.pageSize));
    const page = Math.min(Math.max(1, params.page), pageCount);
    const start = (page - 1) * params.pageSize;
    return respond({
      items: matching.slice(start, start + params.pageSize),
      total: matching.length,
      page,
      pageSize: params.pageSize,
      pageCount,
    });
  },

  /** All customers by name — for pickers (sales, calendar). */
  all: (): Promise<Customer[]> =>
    respond(
      structuredClone(demoDb.read().customers).sort((a, b) => a.fullName.localeCompare(b.fullName)),
    ),

  cities: (): Promise<string[]> =>
    respond(
      [...new Set(demoDb.read().customers.map((customer) => customer.city))].sort((a, b) =>
        a.localeCompare(b),
      ),
    ),

  getProfile: (id: string): Promise<CustomerProfile> => {
    const db = demoDb.read();
    const customer = findCustomer(db, id);
    const purchases = db.sales
      .filter((sale) => sale.customerId === id)
      .sort((a, b) => b.saleDate.localeCompare(a.saleDate))
      .map((sale) => ({
        sale: structuredClone(sale),
        property: structuredClone(
          db.properties.find((property) => property.id === sale.propertyId) ?? null,
        ),
      }));
    const lead = customer.leadId
      ? (db.leads.find((candidate) => candidate.id === customer.leadId) ?? null)
      : null;
    return respond({
      customer: structuredClone(customer),
      summary: summarise(db, customer),
      purchases,
      lead: structuredClone(lead),
    });
  },

  create: (input: CustomerInput): Promise<Customer> =>
    respond(demoDb.write((db) => structuredClone(insertCustomer(db, input, null)))),

  update: (id: string, input: CustomerInput): Promise<Customer> =>
    respond(
      demoDb.write((db) => {
        const customer = findCustomer(db, id);
        assertUniqueCustomer(db, input, id);
        Object.assign(customer, input, { email: input.email.trim(), updatedAt: nowIso() });
        return structuredClone(customer);
      }),
    ),

  /** Customers with any sale are kept for the sales history. */
  remove: (id: string): Promise<void> => {
    demoDb.write((db) => {
      const customer = findCustomer(db, id);
      if (db.sales.some((sale) => sale.customerId === id)) {
        throw new ApiError(
          `${customer.fullName} has purchase records, so the profile is kept for the sales history.`,
          {
            status: 409,
          },
        );
      }
      db.customers = db.customers.filter((candidate) => candidate.id !== id);
      for (const event of db.events) if (event.customerId === id) event.customerId = null;
    });
    return respond(undefined);
  },
};
