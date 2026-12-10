import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { STORAGE_KEYS } from '@/constants/storage-keys';
import type { ThemePreference } from '@/types/theme';

interface PreferencesState {
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
}

/** User interface preferences, persisted per browser. Light theme ships first. */
export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      theme: 'light',
      setTheme: (theme) => {
        set({ theme });
      },
    }),
    {
      name: STORAGE_KEYS.preferences,
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ theme }) => ({ theme }),
      // v1 defaulted to "system"; dark tokens are not designed yet, so reset to light.
      migrate: () => ({ theme: 'light' as ThemePreference }),
    },
  ),
);
