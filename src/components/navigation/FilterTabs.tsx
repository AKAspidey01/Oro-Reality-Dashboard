import { cn } from '@/utils/cn';
import { formatNumber } from '@/utils/format';

export interface FilterTab<TValue extends string> {
  value: TValue;
  label: string;
  count?: number;
}

interface FilterTabsProps<TValue extends string> {
  tabs: readonly FilterTab<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  label: string;
}

/**
 * Segmented quick filter (e.g. by status) with optional counts. Behaves as a single-choice
 * group of toggle buttons; scrolls horizontally on narrow screens.
 */
export const FilterTabs = <TValue extends string>({
  tabs,
  value,
  onChange,
  label,
}: FilterTabsProps<TValue>) => (
  <div
    role="group"
    aria-label={label}
    className="-mx-1 flex [scrollbar-width:none] gap-1 overflow-x-auto px-1 pb-1"
  >
    {tabs.map((tab) => {
      const selected = tab.value === value;
      return (
        <button
          key={tab.value}
          type="button"
          aria-pressed={selected}
          onClick={() => {
            onChange(tab.value);
          }}
          className={cn(
            'inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap focus-ring transition-[background-color,color,box-shadow] duration-150',
            selected
              ? 'bg-surface text-ink shadow-pill'
              : 'text-ink-muted hover:bg-surface/55 hover:text-ink',
          )}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span
              className={cn(
                'min-w-5 rounded-full px-1.5 text-center text-xs figures',
                selected ? 'bg-accent-soft text-accent' : 'bg-surface-sunken/70 text-ink-muted',
              )}
            >
              {formatNumber(tab.count)}
            </span>
          )}
        </button>
      );
    })}
  </div>
);
