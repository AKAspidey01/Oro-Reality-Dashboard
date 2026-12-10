/** Static hatched fill for HTML bars (same look as the SVG HatchPattern). */
export const HATCH_STYLE = {
  backgroundColor: 'var(--surface-muted)',
  backgroundImage:
    'repeating-linear-gradient(135deg, var(--chart-muted) 0 2px, transparent 2px 6px)',
} as const;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const AXIS_TICK = {
  fill: 'var(--ink-subtle)',
  fontSize: 12,
  style: { fontVariantNumeric: 'tabular-nums' },
} as const;
