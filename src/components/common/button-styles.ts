/**
 * Button styling shared by <Button> and by links styled as buttons (e.g. router <Link>s).
 * Actions are pills; data-entry controls are boxes — the shape tells them apart.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export const BUTTON_BASE =
  'focus-ring inline-flex shrink-0 select-none items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[background-color,box-shadow,color,transform] duration-150 ease-out-soft active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45';

export const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-ink-inverse hover:bg-ink/88',
  secondary: 'bg-surface text-ink shadow-pill hover:bg-surface-muted',
  ghost: 'text-ink-muted hover:bg-surface-sunken/70 hover:text-ink',
  danger: 'bg-danger text-white hover:bg-danger/90',
};

export const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3.5 text-sm',
  md: 'h-10 px-4.5 text-base',
  lg: 'h-12 px-6 text-base',
};

export const BUTTON_ICON_SIZES: Record<ButtonSize, string> = {
  sm: 'size-3.5',
  md: 'size-4',
  lg: 'size-4.5',
};
