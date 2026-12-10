import { useEffect } from 'react';

import { useAuthStore } from '@/store/auth.store';

/** Ends the session the moment it expires while the app is open. */
export const useSessionTimeout = (): void => {
  const expiresAt = useAuthStore((state) => state.expiresAt);
  const endSession = useAuthStore((state) => state.endSession);

  useEffect(() => {
    if (expiresAt === null) return;
    const timer = window.setTimeout(
      () => {
        endSession('expired');
      },
      Math.max(0, expiresAt - Date.now()),
    );
    return () => {
      window.clearTimeout(timer);
    };
  }, [expiresAt, endSession]);
};
