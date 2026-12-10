import { ConfirmDialog } from '@/components/overlays/ConfirmDialog';
import { useSignOut } from '@/hooks/useSignOut';

interface SignOutDialogProps {
  open: boolean;
  onClose: () => void;
}

/** Confirms before ending the session — used by the account menu and Settings. */
export const SignOutDialog = ({ open, onClose }: SignOutDialogProps) => {
  const signOut = useSignOut();

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={() => {
        onClose();
        signOut();
      }}
      title="Sign out?"
      description="You’ll need your username and password to sign in again. Your data stays saved in this browser."
      confirmLabel="Sign out"
      cancelLabel="Stay signed in"
    />
  );
};
