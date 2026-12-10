import type { ReactNode } from 'react';

import { Toaster } from '@/components/feedback/Toaster';

import { QueryProvider } from './QueryProvider';

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Composition point for global providers. Add new providers here (e.g. feature flags,
 * real-time notifications) rather than nesting them in App.tsx.
 */
export const AppProviders = ({ children }: AppProvidersProps) => (
  <QueryProvider>
    {children}
    <Toaster />
  </QueryProvider>
);
