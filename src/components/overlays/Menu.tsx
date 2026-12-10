import type { LucideIcon } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode, RefObject, ToggleEvent } from 'react';

import { cn } from '@/utils/cn';

export interface MenuItem {
  label: string;
  icon?: LucideIcon;
  onSelect: () => void;
  tone?: 'default' | 'danger';
}

export interface MenuTriggerProps {
  ref: RefObject<HTMLButtonElement | null>;
  popoverTarget: string;
  'aria-haspopup': 'menu';
  'aria-expanded': boolean;
  'aria-controls': string;
}

interface MenuProps {
  /** Renders the trigger button; spread the provided props onto a <button>. */
  trigger: (props: MenuTriggerProps) => ReactNode;
  items: readonly MenuItem[];
  /** Optional non-interactive content above the items (e.g. signed-in account). */
  header?: ReactNode;
  align?: 'start' | 'end';
  label: string;
}

const OFFSET_PX = 8;

/**
 * Dropdown menu on the native Popover API: top-layer stacking, light dismiss and Esc handling
 * come from the browser. Opens anchored to its trigger and scales from that corner.
 */
export const Menu = ({ trigger, items, header, align = 'end', label }: MenuProps) => {
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<CSSProperties>({});

  const getItems = (): HTMLButtonElement[] =>
    Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);

  const handleToggle = (event: ToggleEvent<HTMLDivElement>) => {
    const isOpen = event.newState === 'open';
    setOpen(isOpen);
    if (!isOpen) return;

    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      setPosition(
        align === 'end'
          ? { top: rect.bottom + OFFSET_PX, right: window.innerWidth - rect.right }
          : { top: rect.bottom + OFFSET_PX, left: rect.left },
      );
    }
    getItems()[0]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const menuItems = getItems();
    const index = menuItems.findIndex((item) => item === document.activeElement);
    const moves: Record<string, number | undefined> = {
      ArrowDown: (index + 1) % menuItems.length,
      ArrowUp: (index - 1 + menuItems.length) % menuItems.length,
      Home: 0,
      End: menuItems.length - 1,
    };
    const next = moves[event.key];
    if (next !== undefined) {
      event.preventDefault();
      menuItems[next]?.focus();
    }
  };

  const select = (item: MenuItem) => {
    menuRef.current?.hidePopover();
    triggerRef.current?.focus();
    item.onSelect();
  };

  return (
    <>
      {trigger({
        ref: triggerRef,
        popoverTarget: menuId,
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        'aria-controls': menuId,
      })}
      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        onToggle={handleToggle}
        onKeyDown={handleKeyDown}
        style={position}
        className={cn(
          // inset-auto overrides the popover UA default (inset: 0) so only top/left/right apply.
          'fixed inset-auto m-0 min-w-56 rounded-lg bg-surface p-1.5 text-ink shadow-raised',
          align === 'end' ? 'origin-top-right' : 'origin-top-left',
          'transition-[opacity,scale,display,overlay] transition-discrete duration-150 ease-out-soft',
          'scale-[0.97] opacity-0 open:scale-100 open:opacity-100',
          'starting:open:scale-[0.97] starting:open:opacity-0',
        )}
      >
        {header && <div className="border-b border-line px-3 pt-2 pb-3">{header}</div>}
        <div role="menu" aria-label={label} className={cn(header ? 'pt-1.5' : undefined)}>
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  select(item);
                }}
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-base font-medium outline-none',
                  'transition-colors duration-100 hover:bg-surface-muted focus-visible:bg-surface-muted',
                  item.tone === 'danger' ? 'text-danger' : 'text-ink',
                )}
              >
                {Icon && (
                  <Icon className="size-4 shrink-0 opacity-80" strokeWidth={1.75} aria-hidden />
                )}
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
