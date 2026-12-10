import type { RouteObject } from 'react-router';

import { ROUTE_PATHS } from '@/constants/routes';

export const salesRoutes: RouteObject[] = [
  {
    path: ROUTE_PATHS.sales,
    lazy: async () => {
      const { SalesPage } = await import('./pages/SalesPage');
      return { Component: SalesPage };
    },
  },
  {
    path: ROUTE_PATHS.saleCreate,
    lazy: async () => {
      const { SaleCreatePage } = await import('./pages/SaleCreatePage');
      return { Component: SaleCreatePage };
    },
  },
  {
    path: ROUTE_PATHS.saleDetail,
    lazy: async () => {
      const { SaleDetailPage } = await import('./pages/SaleDetailPage');
      return { Component: SaleDetailPage };
    },
  },
];
