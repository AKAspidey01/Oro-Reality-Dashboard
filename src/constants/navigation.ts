import {
  Handshake,
  Building2,
  CalendarDays,
  LayoutDashboard,
  Settings2,
  UserRoundSearch,
  UsersRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { ROUTE_PATHS } from './routes';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

/** Primary modules, in the order the business works: listing → inquiry → buyer → sale → schedule. */
export const PRIMARY_NAV: readonly NavItem[] = [
  { label: 'Dashboard', path: ROUTE_PATHS.dashboard, icon: LayoutDashboard },
  { label: 'Properties', path: ROUTE_PATHS.properties, icon: Building2 },
  { label: 'Leads', path: ROUTE_PATHS.leads, icon: UserRoundSearch },
  { label: 'Customers', path: ROUTE_PATHS.customers, icon: UsersRound },
  { label: 'Sales', path: ROUTE_PATHS.sales, icon: Handshake },
  { label: 'Calendar', path: ROUTE_PATHS.calendar, icon: CalendarDays },
];

export const SECONDARY_NAV: readonly NavItem[] = [
  { label: 'Settings', path: ROUTE_PATHS.settings, icon: Settings2 },
];
