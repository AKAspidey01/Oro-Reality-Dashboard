import { Link } from 'react-router';

import { BrandMark } from '@/components/common/BrandMark';
import { SidebarNav } from '@/components/navigation/SidebarNav';
import { PRIMARY_NAV, SECONDARY_NAV } from '@/constants/navigation';
import { ROUTE_PATHS } from '@/constants/routes';

interface SidebarProps {
  /** Called after navigation (used to close the mobile drawer). */
  onNavigate?: () => void;
}

/** Primary navigation. Sits directly on the canvas so content panels stay the focus. */
export const Sidebar = ({ onNavigate }: SidebarProps) => (
  <aside aria-label="Sidebar" className="h-full">
    <section className="sidemenu-section h-full">
      <div className="inner-side-menu-section flex h-full flex-col px-4 pt-6 pb-5">
        <Link
          to={ROUTE_PATHS.dashboard}
          onClick={onNavigate}
          className="mb-9 self-start rounded-lg px-2 focus-ring"
        >
          <BrandMark />
        </Link>

        <SidebarNav items={PRIMARY_NAV} label="Main" onNavigate={onNavigate} />

        <div className="mt-auto pt-6">
          <SidebarNav items={SECONDARY_NAV} label="Account" onNavigate={onNavigate} />
        </div>
      </div>
    </section>
  </aside>
);
