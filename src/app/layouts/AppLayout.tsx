import { X } from 'lucide-react';
import { useState } from 'react';
import { Outlet } from 'react-router';

import { IconButton } from '@/components/common/IconButton';
import { MainContent } from '@/components/layout/MainContent';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopNav } from '@/components/layout/TopNav';
import { DialogBase } from '@/components/overlays/DialogBase';
import { AccountMenu } from '@/features/auth';
import { NotificationsMenu } from '@/features/notifications';

/**
 * Signed-in application shell, full width. On large screens the module navigation lives in
 * the top bar; on smaller screens the modules open as a drawer.
 */
export const AppLayout = () => {
  const [navigationOpen, setNavigationOpen] = useState(false);
  const closeNavigation = () => {
    setNavigationOpen(false);
  };

  return (
    <div className="app-layout min-h-dvh bg-canvas">
      <DialogBase
        open={navigationOpen}
        onClose={closeNavigation}
        placement="left"
        width="18rem"
        labelledBy="mobile-navigation-title"
      >
        <div className="relative h-full rounded-r-xl bg-canvas shadow-overlay">
          <h2 id="mobile-navigation-title" className="sr-only">
            Navigation
          </h2>
          <IconButton
            icon={X}
            label="Close navigation"
            size="sm"
            onClick={closeNavigation}
            className="absolute top-6 right-4 z-10"
          />
          <Sidebar onNavigate={closeNavigation} />
        </div>
      </DialogBase>

      <div className="flex min-h-dvh min-w-0 flex-col bg-canvas">
        <TopNav
          onOpenNavigation={() => {
            setNavigationOpen(true);
          }}
          actions={<NotificationsMenu />}
          account={<AccountMenu />}
        />
        <MainContent>
          <Outlet />
        </MainContent>
      </div>
    </div>
  );
};
