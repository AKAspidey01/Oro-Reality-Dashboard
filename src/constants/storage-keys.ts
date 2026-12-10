/** Namespaced keys for browser storage, to avoid collisions with other apps on the same origin. */
export const STORAGE_KEYS = {
  preferences: 'red:preferences',
  session: 'red:session',
  /** TEMPORARY: local administrator account until the backend handles authentication. */
  adminAccount: 'red:admin-account',
  /** Customers list layout: card or table. */
  customersView: 'red:customers-view',
} as const;
