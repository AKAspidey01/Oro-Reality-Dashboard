import { useAuthStore } from '@/store/auth.store';

/**
 * Returns a function that signs the administrator out. Cached data is cleared by QueryProvider
 * when the session ends, and route guards send the admin back to the login page.
 */
export const useSignOut = (): (() => void) => {
  const endSession = useAuthStore((state) => state.endSession);
  return () => {
    endSession('signed-out');
  };
};
