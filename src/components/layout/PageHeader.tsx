import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { useDocumentTitle } from '@/hooks/useDocumentTitle';

interface PageHeaderProps {
  title: string;
  description?: string;
  /** Badges or identifiers shown under the title (detail pages). */
  meta?: ReactNode;
  /** Page-level actions, e.g. "Add property". */
  actions?: ReactNode;
  /** Link back to the parent list, for wayfinding on detail pages. */
  backTo?: { to: string; label: string };
}

/** Page title row. Also sets the browser tab title so each page is identifiable. */
export const PageHeader = ({ title, description, meta, actions, backTo }: PageHeaderProps) => {
  useDocumentTitle(title);

  return (
    <div className="py-6">
      {backTo && (
        <Link
          to={backTo.to}
          className="mb-3 -ml-1 inline-flex items-center gap-1 rounded-full py-1 pr-2.5 pl-1 text-sm font-semibold text-ink-muted focus-ring transition-colors hover:bg-surface/60 hover:text-ink"
        >
          <ChevronLeft className="size-4" strokeWidth={2.25} aria-hidden />
          {backTo.label}
        </Link>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
          {description && <p className="mt-1.5 max-w-2xl text-md text-ink-muted">{description}</p>}
          {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
};
