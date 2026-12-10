import { QueryClient } from '@tanstack/react-query';

import { ApiError } from '@/services/api/api-error';

const MAX_QUERY_RETRIES = 2;

/** Retry transient failures (network/5xx) but never client errors such as 401, 403 or 404. */
const shouldRetry = (failureCount: number, error: Error): boolean => {
  if (error instanceof ApiError && error.isClientError) return false;
  return failureCount < MAX_QUERY_RETRIES;
};

export const createQueryClient = (): QueryClient =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        retry: shouldRetry,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: false,
      },
    },
  });
