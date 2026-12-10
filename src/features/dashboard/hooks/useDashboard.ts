import { useQuery } from '@tanstack/react-query';

import { dashboardApi, dashboardKeys } from '../api/dashboard.api';

/** Refreshes automatically after any demo-data write (see QueryProvider). */
export const useDashboardOverview = () =>
  useQuery({ queryKey: dashboardKeys.overview, queryFn: dashboardApi.overview });
