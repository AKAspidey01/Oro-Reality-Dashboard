import { Navigate, useLocation } from 'react-router';

import loginPhoto from '@/assets/images/login-building.webp';
import { BrandMark } from '@/components/common/BrandMark';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { ROUTE_PATHS } from '@/constants/routes';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { DEFAULT_ADMIN_CREDENTIALS } from '@/services/local/admin-account';
import { useAuthStore } from '@/store/auth.store';

import { LoginForm } from '../components/LoginForm';

/** Reads the page the admin was sent away from, so sign-in returns them there. */
const getReturnPath = (state: unknown): string => {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    const { from } = state;
    if (typeof from === 'object' && from !== null && 'pathname' in from) {
      const { pathname } = from;
      if (typeof pathname === 'string' && pathname !== ROUTE_PATHS.login) return pathname;
    }
  }
  return ROUTE_PATHS.dashboard;
};

export const LoginPage = () => {
  useDocumentTitle('Sign in');
  const location = useLocation();
  const isSignedIn = useAuthStore((state) => state.admin !== null);
  const endReason = useAuthStore((state) => state.endReason);

  if (isSignedIn) return <Navigate to={getReturnPath(location.state)} replace />;

  return (
    <div className="grid min-h-dvh gap-3 bg-canvas p-3 sm:p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-4">
      <main className="flex">
        <section className="main-section flex w-full rounded-2xl bg-surface shadow-panel">
          <div className="inner-main-section flex w-full flex-col px-6 py-7 sm:px-12 sm:py-10 xl:px-20">
            <BrandMark />

            <div className="my-auto w-full max-w-sm py-14">
              <h1 className="text-3xl font-bold text-ink">Sign in</h1>
              <p className="mt-2 text-md text-ink-muted">
                Manage your properties, leads, customers and sales.
              </p>

              {endReason === 'expired' && (
                <InlineAlert tone="warning" className="mt-6">
                  Your session expired. Sign in again to continue.
                </InlineAlert>
              )}

              <div className="mt-8">
                <LoginForm />
              </div>

              {import.meta.env.DEV && (
                <p className="mt-6 text-sm text-ink-muted">
                  Development sign-in:{' '}
                  <span className="font-semibold text-ink">
                    {DEFAULT_ADMIN_CREDENTIALS.username}
                  </span>{' '}
                  /{' '}
                  <span className="font-semibold text-ink">
                    {DEFAULT_ADMIN_CREDENTIALS.password}
                  </span>{' '}
                  until you change it in Settings.
                </p>
              )}
            </div>

            <p className="text-sm text-ink-subtle">Administrator access only.</p>
          </div>
        </section>
      </main>

      <figure className="relative hidden overflow-hidden rounded-2xl bg-surface-sunken lg:block">
        <img
          src={loginPhoto}
          alt=""
          className="absolute inset-0 size-full object-cover object-[center_35%]"
          decoding="async"
        />
      </figure>
    </div>
  );
};
