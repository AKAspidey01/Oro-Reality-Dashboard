import { demoDb, respond } from '@/data/demo-db';

export const demoDataKeys = { summary: ['demo-data', 'summary'] as const };

export interface DemoDataSummary {
  properties: number;
  leads: number;
  customers: number;
  sales: number;
  events: number;
  notifications: number;
  /** When the sample data was first created in this browser. */
  seededAt: string;
}

/** Demo data controls. Removed together with the demo store once the backend exists. */
export const demoDataApi = {
  summary: (): Promise<DemoDataSummary> => {
    const db = demoDb.read();
    return respond({
      properties: db.properties.length,
      leads: db.leads.length,
      customers: db.customers.length,
      sales: db.sales.length,
      events: db.events.length,
      notifications: db.notifications.length,
      seededAt: db.seededAt,
    });
  },

  /** Discards every change and restores the original sample records. */
  reset: (): Promise<void> => {
    demoDb.reset();
    return respond(undefined);
  },
};
