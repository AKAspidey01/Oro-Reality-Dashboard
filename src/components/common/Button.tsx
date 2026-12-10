import type { LucideIcon } from 'lucide-react';
import type { ComponentPropsWithRef } from 'react';

import { cn } from '@/utils/cn';

import { BUTTON_BASE, BUTTON_ICON_SIZES, BUTTON_SIZES, BUTTON_VARIANTS } from './button-styles';
import type { ButtonSize, ButtonVariant } from './button-styles';
import { Spinner } from './Spinner';

interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner, disables the button and marks it busy. */
  loading?: boolean;
  leadingIcon?: LucideIcon;
  fullWidth?: boolean;
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  leadingIcon: LeadingIcon,
  fullWidth = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) => (
  <button
    type={type}
    disabled={Boolean(disabled) || loading}
    aria-busy={loading || undefined}
    className={cn(
      BUTTON_BASE,
      BUTTON_VARIANTS[variant],
      BUTTON_SIZES[size],
      fullWidth && 'w-full',
      className,
    )}
    {...props}
  >
    {loading ? (
      <Spinner className={BUTTON_ICON_SIZES[size]} />
    ) : (
      LeadingIcon && <LeadingIcon className={BUTTON_ICON_SIZES[size]} strokeWidth={2} aria-hidden />
    )}
    {children}
  </button>
);
