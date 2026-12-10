import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

interface ErrorStateProps {
  title: string;
  description?: string;
  /** Recovery action, e.g. a "Try again" button or a link back to the dashboard. */
  action?: ReactNode;
  className?: string;
  /** Heading level; page-level states use h1, in-panel states h2. */
  headingLevel?: 'h1' | 'h2';
}

/** Explains what went wrong and how to recover. Used by route boundaries and failed queries. */
export const ErrorState = ({
  title,
  description,
  action,
  className,
  headingLevel: Heading = 'h2',
}: ErrorStateProps) => (
  <div
    className={cn('mx-auto flex max-w-md flex-col items-center px-6 py-14 text-center', className)}
  >
    <span className="mb-4 inline-flex size-12 items-center justify-center rounded-full bg-danger-soft text-danger">
      <CircleAlert className="size-6" strokeWidth={1.75} aria-hidden />
    </span>
    <Heading className="text-lg font-bold text-ink">{title}</Heading>
    {description && <p className="mt-1.5 text-base text-ink-muted">{description}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);
