import { useEffect, useSyncExternalStore } from 'react';

import { usePreferencesStore } from '@/store/preferences.store';
import type { ResolvedTheme } from '@/types/theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';

const subscribeToSystemTheme = (onChange: () => void): (() => void) => {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener('change', onChange);
  return () => {
    media.removeEventListener('change', onChange);
  };
};

const getSystemTheme = (): ResolvedTheme =>
  window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';

/**
 * Resolves the user's theme preference (including "system") and reflects it as
 * `data-theme` on <html>, which drives Tailwind's `dark:` variant and the SCSS theme files.
 */
export const useApplyTheme = (): ResolvedTheme => {
  const preference = usePreferencesStore((state) => state.theme);
  const systemTheme = useSyncExternalStore(subscribeToSystemTheme, getSystemTheme);
  const resolvedTheme = preference === 'system' ? systemTheme : preference;

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
  }, [resolvedTheme]);

  return resolvedTheme;
};
