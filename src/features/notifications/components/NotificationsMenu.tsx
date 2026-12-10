import {
  Banknote,
  Bell,
  Building2,
  CalendarClock,
  CheckCheck,
  Handshake,
  UserRoundSearch,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import type { CSSProperties, ToggleEvent } from 'react';
import { useNavigate } from 'react-router';

import { cn } from '@/utils/cn';
import { formatRelative } from '@/utils/format';

import { useNotificationActions, useNotifications } from '../hooks/useNotifications';
import type { AppNotification, NotificationType } from '../types/notification.types';

const TYPE_ICONS: Record<NotificationType, { icon: LucideIcon; className: string }> = {
  LEAD: { icon: UserRoundSearch, className: 'bg-accent-soft text-accent' },
  SALE: { icon: Handshake, className: 'bg-success-soft text-success' },
  EVENT: { icon: CalendarClock, className: 'bg-warning-soft text-warning' },
  PROPERTY: { icon: Building2, className: 'bg-surface-muted text-ink-muted' },
  PAYMENT: { icon: Banknote, className: 'bg-violet-soft text-violet' },
};

const OFFSET_PX = 8;
const VIEWPORT_GUTTER_PX = 12;

/** Bell button with an unread count, opening the notification panel. */
export const NotificationsMenu = () => {
  const panelId = useId();
  const headingId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const notifications = useNotifications();
  const { markRead, markAllRead, dismiss } = useNotificationActions();
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<CSSProperties>({});

  const items = notifications.data ?? [];
  const unread = items.filter((item) => !item.read).length;

  const handleToggle = (event: ToggleEvent<HTMLDivElement>) => {
    const isOpen = event.newState === 'open';
    setOpen(isOpen);
    if (!isOpen) return;
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      setPosition({
        top: rect.bottom + OFFSET_PX,
        right: Math.max(VIEWPORT_GUTTER_PX, window.innerWidth - rect.right),
      });
    }
  };

  const openNotification = (notification: AppNotification) => {
    if (!notification.read) markRead.mutate(notification.id);
    panelRef.current?.hidePopover();
    if (notification.link) void navigate(notification.link);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        popoverTarget={panelId}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={unread > 0 ? `Notifications, ${String(unread)} unread` : 'Notifications'}
        title="Notifications"
        className="relative inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-ink shadow-pill focus-ring transition-colors duration-150 hover:bg-surface-muted"
      >
        <Bell className="size-[1.125rem]" strokeWidth={1.75} aria-hidden />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute -top-0.5 -right-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-2xs font-bold text-white ring-2 ring-canvas"
          >
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      <div
        ref={panelRef}
        id={panelId}
        popover="auto"
        role="dialog"
        aria-labelledby={headingId}
        onToggle={handleToggle}
        style={position}
        className={cn(
          // `flex` only while open: a display value on the closed popover would override the
          // browser's hidden state and leave an invisible panel blocking clicks.
          'fixed inset-auto m-0 max-h-[min(36rem,calc(100dvh-6rem))] w-[min(24rem,calc(100vw-1.5rem))] origin-top-right flex-col overflow-hidden rounded-lg bg-surface text-ink shadow-raised open:flex',
          'transition-[opacity,scale,display,overlay] transition-discrete duration-150 ease-out-soft',
          'scale-[0.97] opacity-0 open:scale-100 open:opacity-100',
          'starting:open:scale-[0.97] starting:open:opacity-0',
        )}
      >
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div>
            <h2 id={headingId} className="text-md font-bold text-ink">
              Notifications
            </h2>
            <p className="text-sm text-ink-muted">
              {unread > 0 ? `${String(unread)} unread` : 'You’re all caught up'}
            </p>
          </div>
          {unread > 0 && (
            <button
              type="button"
              onClick={() => {
                markAllRead.mutate();
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-semibold text-accent focus-ring transition-colors hover:bg-accent-soft"
            >
              <CheckCheck className="size-4" strokeWidth={2} aria-hidden />
              Mark all as read
            </button>
          )}
        </header>

        {items.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <span className="mb-3 inline-flex size-11 items-center justify-center rounded-full bg-surface-muted text-ink-muted">
              <Bell className="size-5" strokeWidth={1.5} aria-hidden />
            </span>
            <p className="text-base font-semibold text-ink">No notifications</p>
            <p className="mt-1 text-sm text-ink-muted">
              New inquiries, sales and reminders will appear here.
            </p>
          </div>
        ) : (
          <ul className="min-h-0 flex-1 overflow-y-auto p-1.5">
            {items.map((notification) => {
              const { icon: Icon, className } = TYPE_ICONS[notification.type];
              return (
                <li key={notification.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => {
                      openNotification(notification);
                    }}
                    className={cn(
                      'flex w-full items-start gap-3 rounded-md py-2.5 pr-9 pl-2.5 text-left transition-colors duration-100 outline-none',
                      'hover:bg-surface-muted focus-visible:bg-surface-muted',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full',
                        className,
                      )}
                    >
                      <Icon className="size-4" strokeWidth={2} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span
                          className={cn(
                            'truncate text-base text-ink',
                            notification.read ? 'font-medium' : 'font-bold',
                          )}
                        >
                          {notification.title}
                        </span>
                        {!notification.read && (
                          <span aria-hidden className="size-2 shrink-0 rounded-full bg-accent" />
                        )}
                        {!notification.read && <span className="sr-only">(unread)</span>}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-sm text-ink-muted">
                        {notification.message}
                      </span>
                      <span className="mt-1 block text-xs text-ink-subtle">
                        {formatRelative(notification.createdAt)}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Dismiss: ${notification.title}`}
                    title="Dismiss"
                    onClick={() => {
                      dismiss.mutate(notification.id);
                    }}
                    className="absolute top-2.5 right-2 inline-flex size-7 items-center justify-center rounded-full text-ink-subtle opacity-70 focus-ring transition-[opacity,color,background-color] hover:bg-surface-sunken/70 hover:text-ink hover:opacity-100 focus-visible:opacity-100"
                  >
                    <X className="size-3.5" strokeWidth={2.25} aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
};
