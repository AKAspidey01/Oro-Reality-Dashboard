import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import type { BadgeTone } from '@/components/common/Badge';
import { cn } from '@/utils/cn';

/** Solid status dot (identity is always repeated in text beside it). */
const TONE_DOT: Record<BadgeTone, string> = {
  neutral: 'bg-ink-subtle',
  accent: 'bg-accent',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  violet: 'bg-violet',
  ink: 'bg-ink',
};

export const ToneDot = ({ tone, className }: { tone: BadgeTone; className?: string }) => (
  <span
    aria-hidden
    className={cn('inline-block size-2 shrink-0 rounded-full', TONE_DOT[tone], className)}
  />
);

/** "View all" link used in panel headers. */
export const PanelLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link
    to={to}
    className="inline-flex items-center gap-0.5 rounded-full py-1 pr-1.5 pl-2.5 text-sm font-semibold text-ink-muted focus-ring transition-colors hover:bg-surface-muted hover:text-ink"
  >
    {children}
    <ChevronRight className="size-4" strokeWidth={2} aria-hidden />
  </Link>
);

/** Pill segmented control; the selected option is a solid graphite pill. */
export const Segmented = <T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) => (
  <div role="group" aria-label={label} className="flex rounded-full border border-line p-0.5">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={value === option.value}
        onClick={() => {
          onChange(option.value);
        }}
        className={cn(
          'rounded-full px-3 py-1 text-sm font-semibold focus-ring transition-colors duration-200',
          value === option.value
            ? 'bg-chart-navy text-ink-inverse'
            : 'text-ink-muted hover:text-ink',
        )}
      >
        {option.label}
      </button>
    ))}
  </div>
);

/** Dark tooltip card used by every dashboard chart. */
export const ChartTooltipCard = ({
  title,
  value,
  detail,
}: {
  title: string;
  value: string;
  detail?: string;
}) => (
  <div className="min-w-36 rounded-lg bg-chart-navy px-3.5 py-3 text-ink-inverse shadow-overlay">
    <p className="text-xs text-white/70">{title}</p>
    <p className="mt-1 text-lg leading-tight font-bold figures">{value}</p>
    {detail && <p className="mt-0.5 text-xs text-white/70">{detail}</p>}
  </div>
);

/**
 * Diagonal hatch used for the "everything else" marks, so the highlighted mark carries the
 * colour. Render inside an <svg> (or a Recharts chart's <defs>).
 */
export const HatchPattern = ({ id }: { id: string }) => (
  <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="6" height="6" fill="var(--surface-muted)" />
    <line x1="0" y1="0" x2="0" y2="6" stroke="var(--chart-muted)" strokeWidth="2.5" />
  </pattern>
);

/** Horizontal meter: one-hue fill on a lighter track of the same hue. */
export const MeterBar = ({
  ratio,
  className,
  fillClassName = 'bg-accent',
  trackClassName = 'bg-accent-soft',
}: {
  ratio: number;
  className?: string;
  fillClassName?: string;
  trackClassName?: string;
}) => (
  <div aria-hidden className={cn('h-2 overflow-hidden rounded-full', trackClassName, className)}>
    <div
      className={cn(
        'h-full rounded-full transition-[width] duration-500 ease-out-soft',
        fillClassName,
      )}
      style={{ width: `${String(Math.max(0, Math.min(1, ratio)) * 100)}%` }}
    />
  </div>
);
