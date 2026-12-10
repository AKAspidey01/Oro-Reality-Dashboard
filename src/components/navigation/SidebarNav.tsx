import { NavLink } from 'react-router';

import type { NavItem } from '@/constants/navigation';
import { cn } from '@/utils/cn';

interface SidebarNavProps {
  items: readonly NavItem[];
  label: string;
  /** Called after a link is chosen (closes the mobile navigation drawer). */
  onNavigate?: () => void;
}

export const SidebarNav = ({ items, label, onNavigate }: SidebarNavProps) => (
  <nav aria-label={label}>
    <ul className="flex flex-col gap-1">
      {items.map(({ label: itemLabel, path, icon: Icon }) => (
        <li key={path}>
          <NavLink
            to={path}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'group flex h-11 items-center gap-3 rounded-full px-4 text-base font-semibold focus-ring transition-[background-color,color,box-shadow] duration-150 ease-out-soft',
                isActive
                  ? 'bg-surface text-ink shadow-pill'
                  : 'text-ink-muted hover:bg-surface/55 hover:text-ink',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn(
                    'size-[1.125rem] shrink-0 transition-colors',
                    isActive ? 'text-accent' : 'text-ink-subtle group-hover:text-ink-muted',
                  )}
                  strokeWidth={isActive ? 2 : 1.75}
                  aria-hidden
                />
                {itemLabel}
              </>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  </nav>
);
