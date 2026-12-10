import type { RouteObject } from 'react-router';

import { ROUTE_PATHS } from '@/constants/routes';

export const leadsRoutes: RouteObject[] = [
  {
    path: ROUTE_PATHS.leads,
    lazy: async () => {
      const { LeadsPage } = await import('./pages/LeadsPage');
      return { Component: LeadsPage };
    },
  },
  {
    path: ROUTE_PATHS.leadDetail,
    lazy: async () => {
      const { LeadDetailPage } = await import('./pages/LeadDetailPage');
      return { Component: LeadDetailPage };
    },
  },
];
