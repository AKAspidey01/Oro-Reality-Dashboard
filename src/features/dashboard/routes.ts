import type { RouteObject } from 'react-router';

import { ROUTE_PATHS } from '@/constants/routes';

export const dashboardRoutes: RouteObject[] = [
  {
    path: ROUTE_PATHS.dashboard,
    lazy: async () => {
      const { DashboardPage } = await import('./pages/DashboardPage');
      return { Component: DashboardPage };
    },
  },
];
