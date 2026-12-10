import type { RouteObject } from 'react-router';

import { ROUTE_PATHS } from '@/constants/routes';

export const calendarRoutes: RouteObject[] = [
  {
    path: ROUTE_PATHS.calendar,
    lazy: async () => {
      const { CalendarPage } = await import('./pages/CalendarPage');
      return { Component: CalendarPage };
    },
  },
];
