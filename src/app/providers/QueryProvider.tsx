import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import { createQueryClient } from '@/app/config/query-client';
import { demoDb } from '@/data/demo-db';
import { useAuthStore } from '@/store/auth.store';

interface QueryProviderProps {
  children: ReactNode;
}

export const QueryProvider = ({ children }: QueryProviderProps) => {
  // Lazily created once per app instance (stable across re-renders and StrictMode).
  const [queryClient] = useState(createQueryClient);

  // Drop all cached data when the session ends so nothing leaks into the next session.
  useEffect(
    () =>
      useAuthStore.subscribe((state, previous) => {
        if (previous.admin && !state.admin) queryClient.clear();
      }),
    [queryClient],
  );

  // Demo data: any write (e.g. completing a sale updates property, lead, customer and calendar)
  // refreshes every cached query so all modules stay consistent. Local writes are instant.
  useEffect(
    () =>
      demoDb.subscribe(() => {
        void queryClient.invalidateQueries();
      }),
    [queryClient],
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
};
