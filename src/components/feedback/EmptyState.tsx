import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  /** The next step — usually a primary button that creates the first record. */
  action?: ReactNode;
  className?: string;
}

/** Shown when a list or view has no records yet; always points to the next step. */
export const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) => (
  <div
    className={cn('mx-auto flex max-w-md flex-col items-center px-6 py-14 text-center', className)}
  >
    <span className="mb-4 inline-flex size-12 items-center justify-center rounded-full bg-surface-muted text-ink-muted shadow-[inset_0_0_0_1px_var(--line)]">
      <Icon className="size-6" strokeWidth={1.5} aria-hidden />
    </span>
    <h2 className="text-lg font-bold text-ink">{title}</h2>
    {description && <p className="mt-1.5 text-base text-ink-muted">{description}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);
