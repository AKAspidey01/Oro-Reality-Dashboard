import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect } from 'react';

import { useToastStore } from '@/store/toast.store';
import type { Toast, ToastTone } from '@/store/toast.store';
import { cn } from '@/utils/cn';

const AUTO_DISMISS_MS = 5000;

const TONE_ICONS: Record<ToastTone, { icon: LucideIcon; className: string }> = {
  success: { icon: CircleCheck, className: 'text-success' },
  error: { icon: CircleAlert, className: 'text-danger' },
  info: { icon: Info, className: 'text-accent' },
};

const ToastItem = ({ toast }: { toast: Toast }) => {
  const dismiss = useToastStore((state) => state.dismiss);
  const { icon: Icon, className } = TONE_ICONS[toast.tone];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      dismiss(toast.id);
    }, AUTO_DISMISS_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [dismiss, toast.id]);

  return (
    <li
      className={cn(
        'pointer-events-auto flex w-full items-start gap-3 rounded-lg bg-surface p-4 shadow-raised',
        'transition-[opacity,translate] duration-300 ease-out-soft starting:translate-y-2 starting:opacity-0',
      )}
    >
      <Icon
        className={cn('mt-0.5 size-[1.125rem] shrink-0', className)}
        strokeWidth={2}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <p className="text-base font-semibold text-ink">{toast.title}</p>
        {toast.description && <p className="mt-0.5 text-sm text-ink-muted">{toast.description}</p>}
      </div>
      <button
        type="button"
        onClick={() => {
          dismiss(toast.id);
        }}
        className="-m-1 rounded-full p-1 text-ink-subtle focus-ring transition-colors hover:text-ink"
        aria-label="Dismiss notification"
      >
        <X className="size-4" aria-hidden />
      </button>
    </li>
  );
};

/** Global notification stack. Rendered once by AppProviders; trigger with `toast.*()`. */
export const Toaster = () => {
  const toasts = useToastStore((state) => state.toasts);

  return (
    <section
      aria-label="Notifications"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6"
    >
      <ol className="flex w-full flex-col gap-2 sm:w-[22rem]">
        {toasts.map((item) => (
          <ToastItem key={item.id} toast={item} />
        ))}
      </ol>
    </section>
  );
};
