import { Menu as MenuIcon, Settings2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router';

import { BrandMark } from '@/components/common/BrandMark';
import { IconButton } from '@/components/common/IconButton';
import { TopBarNav } from '@/components/navigation/TopBarNav';
import { PRIMARY_NAV } from '@/constants/navigation';
import { ROUTE_PATHS } from '@/constants/routes';
import { cn } from '@/utils/cn';

interface TopNavProps {
  /** Opens the navigation drawer on small screens. */
  onOpenNavigation: () => void;
  /** Account controls, injected by the app shell. */
  account: ReactNode;
  /** Controls shown before the account menu (e.g. notifications). */
  actions?: ReactNode;
}

/**
 * Top bar: brand on the left, module pills in the centre, utilities and account on the right.
 * Translucent so content scrolls beneath it. Below `lg` the pills move into a drawer.
 */
export const TopNav = ({ onOpenNavigation, account, actions }: TopNavProps) => (
  <header className="sticky top-0 z-20 bg-canvas/80 backdrop-blur-xl backdrop-saturate-150 reduced-transparency:bg-canvas reduced-transparency:backdrop-blur-none">
    <section className="topnav-section">
      <div className="inner-topnav-section flex h-20 w-full items-center gap-3 px-4 sm:px-6 lg:px-8">
        <IconButton
          icon={MenuIcon}
          label="Open navigation"
          variant="secondary"
          onClick={onOpenNavigation}
          className="lg:hidden"
        />
        <div className="flex min-w-0 flex-1 items-center">
          <Link to={ROUTE_PATHS.dashboard} className="rounded-lg whitespace-nowrap focus-ring">
            <BrandMark />
          </Link>
        </div>

        <TopBarNav items={PRIMARY_NAV} label="Main" className="hidden lg:block" />

        <div className="flex flex-1 shrink-0 items-center justify-end gap-2">
          <NavLink
            to={ROUTE_PATHS.settings}
            aria-label="Settings"
            title="Settings"
            className={({ isActive }) =>
              cn(
                'hidden size-10 shrink-0 items-center justify-center rounded-full shadow-pill focus-ring transition-colors duration-150 sm:inline-flex',
                isActive
                  ? 'bg-chart-navy text-ink-inverse'
                  : 'bg-surface text-ink hover:bg-surface-muted',
              )
            }
          >
            <Settings2 className="size-[1.125rem]" strokeWidth={1.75} aria-hidden />
          </NavLink>
          {actions}
          {account}
        </div>
      </div>
    </section>
  </header>
);
