import { ChevronDown, LogOut, Settings2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import { Avatar } from '@/components/common/Avatar';
import { Menu } from '@/components/overlays/Menu';
import { ROUTE_PATHS } from '@/constants/routes';
import { adminAccountService } from '@/services/local/admin-account';
import { useAuthStore } from '@/store/auth.store';

import { SignOutDialog } from './SignOutDialog';

/** Signed-in account control in the top bar. */
export const AccountMenu = () => {
  const admin = useAuthStore((state) => state.admin);
  const updateAdmin = useAuthStore((state) => state.updateAdmin);
  const navigate = useNavigate();
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  // The session keeps a copy of the profile; refresh it once so stored changes show up.
  useEffect(() => {
    void adminAccountService.get().then((account) => {
      const current = useAuthStore.getState().admin;
      if (current && (current.fullName !== account.fullName || current.email !== account.email)) {
        updateAdmin(account);
      }
    });
  }, [updateAdmin]);

  if (!admin) return null;
  const displayName = admin.fullName || admin.username;

  return (
    <>
      <Menu
        label="Account"
        header={
          <div className="flex items-center gap-3">
            <Avatar name={displayName} size="md" />
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-ink">{displayName}</p>
              <p className="truncate text-sm text-ink-muted">{admin.email || admin.username}</p>
            </div>
          </div>
        }
        items={[
          {
            label: 'Account settings',
            icon: Settings2,
            onSelect: () => {
              void navigate(ROUTE_PATHS.settings);
            },
          },
          {
            label: 'Sign out',
            icon: LogOut,
            tone: 'danger',
            onSelect: () => {
              setConfirmSignOut(true);
            },
          },
        ]}
        trigger={(props) => (
          <button
            {...props}
            type="button"
            className="flex h-12 items-center gap-2.5 rounded-full bg-surface py-1 pr-3.5 pl-1.5 shadow-pill focus-ring transition-colors duration-150 hover:bg-surface-muted"
          >
            <Avatar name={displayName} size="md" />
            <span className="hidden min-w-0 flex-col text-left leading-tight xl:flex">
              <span className="max-w-36 truncate text-sm font-semibold text-ink">
                {displayName}
              </span>
              <span className="text-xs text-ink-muted">Administrator</span>
            </span>
            <ChevronDown className="size-4 text-ink-subtle" strokeWidth={2} aria-hidden />
            <span className="sr-only">Open account menu</span>
          </button>
        )}
      />
      <SignOutDialog
        open={confirmSignOut}
        onClose={() => {
          setConfirmSignOut(false);
        }}
      />
    </>
  );
};
