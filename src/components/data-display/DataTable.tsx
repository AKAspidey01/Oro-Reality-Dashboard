import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

export interface DataTableColumn<TRow> {
  id: string;
  header: string;
  cell: (row: TRow) => ReactNode;
  align?: 'start' | 'end';
  /** Applied to header and body cells of this column (e.g. widths, responsive hiding). */
  className?: string;
}

interface DataTableProps<TRow> {
  columns: readonly DataTableColumn<TRow>[];
  rows: readonly TRow[];
  getRowId: (row: TRow) => string;
  /** Describes the table for screen readers. */
  caption: string;
  /** Makes the whole row clickable. Keep a real link in one cell for keyboard users. */
  onRowClick?: (row: TRow) => void;
}

/** Data table for list screens. Scrolls horizontally on narrow screens. */
export const DataTable = <TRow,>({
  columns,
  rows,
  getRowId,
  caption,
  onRowClick,
}: DataTableProps<TRow>) => (
  <div className="overflow-x-auto">
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.id}
              scope="col"
              className={cn(
                'px-5 pt-4 pb-3 text-sm font-semibold whitespace-nowrap text-ink-muted first:pl-6 last:pr-6',
                column.align === 'end' && 'text-right',
                column.className,
              )}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr
            key={getRowId(row)}
            onClick={
              onRowClick
                ? () => {
                    onRowClick(row);
                  }
                : undefined
            }
            className={cn(
              'border-t border-line transition-colors duration-100',
              onRowClick && 'cursor-pointer hover:bg-surface-muted/70',
            )}
          >
            {columns.map((column) => (
              <td
                key={column.id}
                className={cn(
                  'px-5 py-3.5 align-middle text-base text-ink first:pl-6 last:pr-6',
                  column.align === 'end' && 'text-right',
                  column.className,
                )}
              >
                {column.cell(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
