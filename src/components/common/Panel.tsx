import { useId } from 'react';
import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

interface PanelProps {
  title?: string;
  description?: string;
  /** Controls aligned to the end of the header (filters, links, menus). */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** White content surface. Panels rest on a hairline; they never stack shadows. */
export const Panel = ({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
}: PanelProps) => {
  const headingId = useId();
  const hasHeader = Boolean(title ?? actions);

  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      className={cn('rounded-xl bg-surface shadow-panel', className)}
    >
      {hasHeader && (
        <header className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            {title && (
              <h2 id={headingId} className="text-md font-bold text-ink">
                {title}
              </h2>
            )}
            {description && <p className="mt-0.5 text-sm text-ink-muted">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn('p-5 sm:p-6', hasHeader && 'pt-4 sm:pt-5', bodyClassName)}>{children}</div>
    </section>
  );
};
