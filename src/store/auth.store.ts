import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { STORAGE_KEYS } from '@/constants/storage-keys';
import type { AdminAccount } from '@/types/auth';

/** Sessions end automatically after this long; the admin then signs in again. */
export const SESSION_DURATION_MS = 12 * 60 * 60 * 1000;

export type SessionEndReason = 'expired' | 'signed-out';

interface AuthState {
  admin: AdminAccount | null;
  /** Epoch milliseconds after which the session is no longer valid. */
  expiresAt: number | null;
  /** Why the last session ended — lets the login page explain an expired session. */
  endReason: SessionEndReason | null;
  startSession: (admin: AdminAccount) => void;
  updateAdmin: (admin: AdminAccount) => void;
  endSession: (reason: SessionEndReason) => void;
}

/**
 * Session state, persisted so a page reload keeps the admin signed in until it expires.
 * When the backend arrives, it will issue the session; this store keeps the same shape.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      admin: null,
      expiresAt: null,
      endReason: null,
      startSession: (admin) => {
        set({ admin, expiresAt: Date.now() + SESSION_DURATION_MS, endReason: null });
      },
      updateAdmin: (admin) => {
        set({ admin });
      },
      endSession: (reason) => {
        set({ admin: null, expiresAt: null, endReason: reason });
      },
    }),
    {
      name: STORAGE_KEYS.session,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ admin, expiresAt }) => ({ admin, expiresAt }),
      // A session that expired while the tab was closed ends on load.
      onRehydrateStorage: () => (state) => {
        if (state?.expiresAt && state.expiresAt <= Date.now()) state.endSession('expired');
      },
    },
  ),
);
