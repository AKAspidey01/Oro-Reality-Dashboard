import { useCallback, useEffect, useRef } from 'react';
import { useBlocker } from 'react-router';
import type { Blocker } from 'react-router';

/**
 * Stops in-app navigation and tab closing while a form has unsaved changes. Call `allow()`
 * right before navigating away after a successful save.
 */
export const useUnsavedChangesGuard = (
  hasChanges: boolean,
): { blocker: Blocker; allow: () => void } => {
  const allowed = useRef(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasChanges && !allowed.current && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!hasChanges) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
    };
  }, [hasChanges]);

  const allow = useCallback(() => {
    allowed.current = true;
  }, []);

  return { blocker, allow };
};
