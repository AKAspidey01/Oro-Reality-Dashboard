import { useApplyTheme } from '@/hooks/useApplyTheme';

import { AppProviders } from './providers/AppProviders';
import { AppRouter } from './router';

export const App = () => {
  useApplyTheme();

  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
};
