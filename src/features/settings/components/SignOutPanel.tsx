import { LogOut } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { SignOutDialog } from '@/features/auth';

export const SignOutPanel = () => {
  const [confirming, setConfirming] = useState(false);

  return (
    <Panel>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-md font-bold text-ink">Sign out</h2>
          <p className="mt-0.5 text-sm text-ink-muted">End your session on this device.</p>
        </div>
        <Button
          variant="secondary"
          leadingIcon={LogOut}
          onClick={() => {
            setConfirming(true);
          }}
        >
          Sign out
        </Button>
      </div>
      <SignOutDialog
        open={confirming}
        onClose={() => {
          setConfirming(false);
        }}
      />
    </Panel>
  );
};
