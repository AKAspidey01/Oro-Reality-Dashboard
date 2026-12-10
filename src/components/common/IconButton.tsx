import type { LucideIcon } from 'lucide-react';
import type { ComponentPropsWithRef } from 'react';

import { cn } from '@/utils/cn';

type IconButtonVariant = 'ghost' | 'secondary';
type IconButtonSize = 'sm' | 'md';

interface IconButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  icon: LucideIcon;
  /** Required: icon-only controls must have an accessible name. */
  label: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
}

const VARIANTS: Record<IconButtonVariant, string> = {
  ghost: 'text-ink-muted hover:bg-surface-sunken/70 hover:text-ink',
  secondary: 'bg-surface text-ink shadow-pill hover:bg-surface-muted',
};

const SIZES: Record<IconButtonSize, { button: string; icon: string }> = {
  sm: { button: 'size-8', icon: 'size-4' },
  md: { button: 'size-10', icon: 'size-[1.125rem]' },
};

export const IconButton = ({
  icon: Icon,
  label,
  variant = 'ghost',
  size = 'md',
  className,
  type = 'button',
  ...props
}: IconButtonProps) => (
  <button
    type={type}
    aria-label={label}
    title={label}
    className={cn(
      'inline-flex shrink-0 items-center justify-center rounded-full focus-ring transition-[background-color,color,transform] duration-150 ease-out-soft active:scale-[0.94] disabled:pointer-events-none disabled:opacity-45',
      VARIANTS[variant],
      SIZES[size].button,
      className,
    )}
    {...props}
  >
    <Icon className={SIZES[size].icon} strokeWidth={1.75} aria-hidden />
  </button>
);
