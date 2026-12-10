import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'violet' | 'ink';

interface BadgeProps {
  tone?: BadgeTone;
  /** Leading status dot — use for lifecycle states (Available, Reserved, …). */
  dot?: boolean;
  children: ReactNode;
  className?: string;
}

const TONES: Record<BadgeTone, { badge: string; dot: string }> = {
  neutral: { badge: 'bg-surface-sunken/70 text-ink-muted', dot: 'bg-ink-subtle' },
  accent: { badge: 'bg-accent-soft text-accent', dot: 'bg-accent' },
  success: { badge: 'bg-success-soft text-success', dot: 'bg-success' },
  warning: { badge: 'bg-warning-soft text-warning', dot: 'bg-warning' },
  danger: { badge: 'bg-danger-soft text-danger', dot: 'bg-danger' },
  violet: { badge: 'bg-violet-soft text-violet', dot: 'bg-violet' },
  ink: { badge: 'bg-ink text-ink-inverse', dot: 'bg-ink-inverse' },
};

export const Badge = ({ tone = 'neutral', dot = false, children, className }: BadgeProps) => (
  <span
    className={cn(
      'inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap',
      TONES[tone].badge,
      className,
    )}
  >
    {dot && <span aria-hidden className={cn('size-1.5 rounded-full', TONES[tone].dot)} />}
    {children}
  </span>
);
