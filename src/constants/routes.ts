/**
 * Single source of truth for URL paths. Use these constants for route definitions,
 * <Link>/<NavLink> targets and navigate() calls — never hard-code paths.
 */
export const ROUTE_PATHS = {
  root: '/',
  login: '/login',
  dashboard: '/dashboard',
  properties: '/properties',
  propertyCreate: '/properties/new',
  propertyDetail: '/properties/:propertyId',
  propertyEdit: '/properties/:propertyId/edit',
  leads: '/leads',
  leadDetail: '/leads/:leadId',
  customers: '/customers',
  customerDetail: '/customers/:customerId',
  sales: '/sales',
  saleCreate: '/sales/new',
  saleDetail: '/sales/:saleId',
  calendar: '/calendar',
  settings: '/settings',
} as const;

const segment = encodeURIComponent;

/** Builders for paths with parameters. */
export const PATHS = {
  propertyDetail: (propertyId: string) => `/properties/${segment(propertyId)}`,
  propertyEdit: (propertyId: string) => `/properties/${segment(propertyId)}/edit`,
  leadDetail: (leadId: string) => `/leads/${segment(leadId)}`,
  customerDetail: (customerId: string) => `/customers/${segment(customerId)}`,
  saleDetail: (saleId: string) => `/sales/${segment(saleId)}`,
  /** Record sale form, optionally pre-filled (e.g. from a lead, property or customer). */
  saleCreate: (prefill: { propertyId?: string; leadId?: string; customerId?: string } = {}) => {
    const params = new URLSearchParams(
      Object.entries(prefill).filter((entry): entry is [string, string] => Boolean(entry[1])),
    );
    const query = params.toString();
    return query ? `/sales/new?${query}` : '/sales/new';
  },
  /** Calendar, optionally opened on a date (YYYY-MM-DD) and view. */
  calendar: (
    options: { date?: string; view?: 'month' | 'week' | 'day'; eventId?: string } = {},
  ) => {
    const params = new URLSearchParams(
      Object.entries(options).filter((entry): entry is [string, string] => Boolean(entry[1])),
    );
    const query = params.toString();
    return query ? `/calendar?${query}` : '/calendar';
  },
} as const;
