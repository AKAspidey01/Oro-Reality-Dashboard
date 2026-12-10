import { NavLink } from 'react-router';

import type { NavItem } from '@/constants/navigation';
import { cn } from '@/utils/cn';

interface TopBarNavProps {
  items: readonly NavItem[];
  label: string;
  className?: string;
}

/** Horizontal pill navigation: modules sit in one white capsule, the current one filled. */
export const TopBarNav = ({ items, label, className }: TopBarNavProps) => (
  <nav aria-label={label} className={className}>
    <ul className="flex items-center gap-0.5 rounded-full bg-surface p-1 shadow-pill">
      {items.map(({ label: itemLabel, path }) => (
        <li key={path}>
          <NavLink
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              cn(
                'flex h-9 items-center rounded-full px-3.5 text-sm font-semibold whitespace-nowrap focus-ring transition-[background-color,color] duration-200 ease-out-soft xl:px-4.5',
                isActive
                  ? 'bg-chart-navy text-ink-inverse'
                  : 'text-ink-muted hover:bg-surface-muted hover:text-ink',
              )
            }
          >
            {itemLabel}
          </NavLink>
        </li>
      ))}
    </ul>
  </nav>
);
