import { Navigate, Outlet, useLocation } from 'react-router';

import { ROUTE_PATHS } from '@/constants/routes';
import { useSessionTimeout } from '@/features/auth';
import { useAuthStore } from '@/store/auth.store';

/**
 * Route guard: without an active session the admin is sent to the login page, which returns
 * them to the requested page after signing in.
 *
 * Client-side guards are a convenience only. Once the backend exists it must enforce
 * authentication on every request.
 */
export const ProtectedRoute = () => {
  const location = useLocation();
  const isSignedIn = useAuthStore((state) => state.admin !== null);
  useSessionTimeout();

  if (!isSignedIn) {
    return <Navigate to={ROUTE_PATHS.login} replace state={{ from: location }} />;
  }

  return <Outlet />;
};
