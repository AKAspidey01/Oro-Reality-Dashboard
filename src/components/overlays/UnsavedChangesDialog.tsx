import type { Blocker } from 'react-router';

import { ConfirmDialog } from './ConfirmDialog';

interface UnsavedChangesDialogProps {
  blocker: Blocker;
}

/** Shown when navigation is blocked by `useUnsavedChangesGuard`. */
export const UnsavedChangesDialog = ({ blocker }: UnsavedChangesDialogProps) => (
  <ConfirmDialog
    open={blocker.state === 'blocked'}
    onClose={() => {
      blocker.reset?.();
    }}
    onConfirm={() => {
      blocker.proceed?.();
    }}
    title="Discard unsaved changes?"
    description="You have changes that haven't been saved. Leaving this page discards them."
    confirmLabel="Discard changes"
    cancelLabel="Keep editing"
    tone="danger"
  />
);
