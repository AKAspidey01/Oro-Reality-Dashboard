import type { RouteObject } from 'react-router';

import { ROUTE_PATHS } from '@/constants/routes';

export const settingsRoutes: RouteObject[] = [
  {
    path: ROUTE_PATHS.settings,
    lazy: async () => {
      const { SettingsPage } = await import('./pages/SettingsPage');
      return { Component: SettingsPage };
    },
  },
];
