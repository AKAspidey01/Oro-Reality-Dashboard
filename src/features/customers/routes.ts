import type { RouteObject } from 'react-router';

import { ROUTE_PATHS } from '@/constants/routes';

export const customersRoutes: RouteObject[] = [
  {
    path: ROUTE_PATHS.customers,
    lazy: async () => {
      const { CustomersPage } = await import('./pages/CustomersPage');
      return { Component: CustomersPage };
    },
  },
  {
    path: ROUTE_PATHS.customerDetail,
    lazy: async () => {
      const { CustomerProfilePage } = await import('./pages/CustomerProfilePage');
      return { Component: CustomerProfilePage };
    },
  },
];
