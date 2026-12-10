import type { RouteObject } from 'react-router';

import { ROUTE_PATHS } from '@/constants/routes';

export const authRoutes: RouteObject[] = [
  {
    path: ROUTE_PATHS.login,
    lazy: async () => {
      const { LoginPage } = await import('./pages/LoginPage');
      return { Component: LoginPage };
    },
  },
];
