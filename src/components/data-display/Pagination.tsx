import { ChevronLeft, ChevronRight } from 'lucide-react';

import { IconButton } from '@/components/common/IconButton';
import { cn } from '@/utils/cn';
import { formatNumber } from '@/utils/format';

interface PaginationProps {
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
  /** Plural noun for the summary, e.g. "properties". */
  itemLabel: string;
  onPageChange: (page: number) => void;
}

/** Page numbers with gaps: 1 … 4 5 6 … 12 */
const getPageItems = (page: number, pageCount: number): (number | 'gap')[] => {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
  const pages = new Set([1, pageCount, page - 1, page, page + 1]);
  const sorted = [...pages]
    .filter((value) => value >= 1 && value <= pageCount)
    .sort((a, b) => a - b);
  const items: (number | 'gap')[] = [];
  sorted.forEach((value, index) => {
    const previous = sorted[index - 1];
    if (previous !== undefined && value - previous > 1) items.push('gap');
    items.push(value);
  });
  return items;
};

export const Pagination = ({
  page,
  pageCount,
  pageSize,
  total,
  itemLabel,
  onPageChange,
}: PaginationProps) => {
  if (total === 0) return null;
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-3 sm:flex-row"
    >
      <p className="text-sm text-ink-muted figures">
        Showing {formatNumber(first)}–{formatNumber(last)} of {formatNumber(total)} {itemLabel}
      </p>
      {pageCount > 1 && (
        <div className="flex items-center gap-1">
          <IconButton
            icon={ChevronLeft}
            label="Previous page"
            size="sm"
            disabled={page <= 1}
            onClick={() => {
              onPageChange(page - 1);
            }}
          />
          {getPageItems(page, pageCount).map((item, index) =>
            item === 'gap' ? (
              <span key={`gap-${String(index)}`} className="px-1 text-ink-subtle" aria-hidden>
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Page ${String(item)}`}
                onClick={() => {
                  onPageChange(item);
                }}
                className={cn(
                  'inline-flex size-8 items-center justify-center rounded-full text-sm font-semibold figures focus-ring transition-colors',
                  item === page
                    ? 'bg-ink text-ink-inverse'
                    : 'text-ink-muted hover:bg-surface-sunken/70 hover:text-ink',
                )}
              >
                {item}
              </button>
            ),
          )}
          <IconButton
            icon={ChevronRight}
            label="Next page"
            size="sm"
            disabled={page >= pageCount}
            onClick={() => {
              onPageChange(page + 1);
            }}
          />
        </div>
      )}
    </nav>
  );
};
