/**
 * DEMO DATA — realistic sample records for the frontend-only prototype. A fictional agency,
 * Bayview Realty, operating in Visakhapatnam, Hyderabad, Vijayawada, Kakinada and Rajahmundry.
 * All names, phone numbers and emails are fictional.
 *
 * Dates are generated relative to the moment the demo data is created, so the calendar and
 * "upcoming" lists are always populated.
 */
import type { DemoDatabase } from '../demo-db';
import { buildCustomers, CUSTOMER_SEED_COUNT } from './customers.seed';
import { buildEvents } from './events.seed';
import { buildLeads, LEAD_SEED_COUNT } from './leads.seed';
import { buildNotifications } from './notifications.seed';
import { buildProperties, PROPERTY_SEED_COUNT } from './properties.seed';
import { buildSales, SALE_SEED_COUNT } from './sales.seed';

export const buildSeedDatabase = (now: Date): DemoDatabase => {
  const properties = buildProperties(now);
  return {
    schemaVersion: 1,
    seededAt: now.toISOString(),
    counters: {
      property: PROPERTY_SEED_COUNT,
      lead: LEAD_SEED_COUNT,
      customer: CUSTOMER_SEED_COUNT,
      sale: SALE_SEED_COUNT,
    },
    properties,
    leads: buildLeads(now),
    customers: buildCustomers(now),
    sales: buildSales(now),
    events: buildEvents(now, properties),
    notifications: buildNotifications(now),
  };
};
