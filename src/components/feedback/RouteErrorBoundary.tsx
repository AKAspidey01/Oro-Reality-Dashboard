import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

import { BUTTON_BASE, BUTTON_SIZES, BUTTON_VARIANTS } from '@/components/common/button-styles';
import { ROUTE_PATHS } from '@/constants/routes';
import { cn } from '@/utils/cn';

import { ErrorState } from './ErrorState';

const HTTP_NOT_FOUND = 404;

const BackToDashboard = () => (
  <Link
    to={ROUTE_PATHS.dashboard}
    className={cn(BUTTON_BASE, BUTTON_VARIANTS.secondary, BUTTON_SIZES.md)}
  >
    Go to dashboard
  </Link>
);

/** Error element for React Router routes: handles 404s, thrown responses and render errors. */
export const RouteErrorBoundary = () => {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === HTTP_NOT_FOUND) {
    return (
      <ErrorState
        headingLevel="h1"
        title="Page not found"
        description="This page doesn't exist. Check the address or go back to the dashboard."
        action={<BackToDashboard />}
      />
    );
  }

  if (import.meta.env.DEV) {
    console.error(error);
  }

  return (
    <ErrorState
      headingLevel="h1"
      title="This page couldn't load"
      description="Something went wrong while showing this page. Reload to try again."
      action={<BackToDashboard />}
    />
  );
};
