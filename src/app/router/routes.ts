import { data, redirect } from 'react-router';
import type { RouteObject } from 'react-router';

import { AppLayout } from '@/app/layouts/AppLayout';
import { FullPageLoader } from '@/components/feedback/PageLoader';
import { RouteErrorBoundary } from '@/components/feedback/RouteErrorBoundary';
import { ROUTE_PATHS } from '@/constants/routes';
import { authRoutes } from '@/features/auth';
import { calendarRoutes } from '@/features/calendar';
import { customersRoutes } from '@/features/customers';
import { dashboardRoutes } from '@/features/dashboard';
import { leadsRoutes } from '@/features/leads';
import { propertiesRoutes } from '@/features/properties';
import { salesRoutes } from '@/features/sales';
import { settingsRoutes } from '@/features/settings';

import { ProtectedRoute } from './ProtectedRoute';

const HTTP_NOT_FOUND = 404;

/**
 * Route tree. Each feature owns its route definitions (lazy-loaded, code-split per feature) and
 * this file only composes them.
 *
 *   /                      root — global error boundary + initial-load fallback
 *   ├─ /login              public
 *   └─ (ProtectedRoute)    requires a signed-in administrator
 *      └─ (AppLayout)      sidebar + top navigation + main content shell
 *         └─ (boundary)    page-level errors render inside the shell
 *            ├─ index      → /dashboard
 *            ├─ feature routes
 *            └─ *          404 inside the shell
 */
export const routes: RouteObject[] = [
  {
    path: ROUTE_PATHS.root,
    ErrorBoundary: RouteErrorBoundary,
    HydrateFallback: FullPageLoader,
    children: [
      ...authRoutes,
      {
        Component: ProtectedRoute,
        children: [
          {
            Component: AppLayout,
            children: [
              {
                ErrorBoundary: RouteErrorBoundary,
                children: [
                  { index: true, loader: () => redirect(ROUTE_PATHS.dashboard) },
                  ...dashboardRoutes,
                  ...propertiesRoutes,
                  ...leadsRoutes,
                  ...customersRoutes,
                  ...salesRoutes,
                  ...calendarRoutes,
                  ...settingsRoutes,
                  {
                    path: '*',
                    loader: () => {
                      // eslint-disable-next-line @typescript-eslint/only-throw-error -- React Router convention for HTTP error responses
                      throw data(null, { status: HTTP_NOT_FOUND, statusText: 'Not Found' });
                    },
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
