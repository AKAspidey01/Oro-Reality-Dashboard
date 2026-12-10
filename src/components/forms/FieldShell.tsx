import { useId } from 'react';
import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

export interface FieldControlProps {
  id: string;
  'aria-describedby': string | undefined;
  'aria-invalid': true | undefined;
}

interface FieldShellProps {
  label: string;
  hint?: string;
  error?: string;
  /** Content aligned to the end of the label row (e.g. a "Forgot password" link). */
  labelAside?: ReactNode;
  className?: string;
  /** Receives the props that wire the control to its label, hint and error. */
  children: (control: FieldControlProps) => ReactNode;
}

/**
 * Label + control + hint/error layout shared by every form field. Handles the id and ARIA
 * wiring so individual controls stay simple.
 */
export const FieldShell = ({
  label,
  hint,
  error,
  labelAside,
  className,
  children,
}: FieldShellProps) => {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ');

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
        </label>
        {labelAside}
      </div>
      {children({
        id,
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {error ? (
        <p id={errorId} className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="text-sm text-ink-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
};

/** Visual style shared by text-like controls (input, select, textarea). */
export const CONTROL_CLASSES =
  'w-full rounded-md bg-surface-muted px-3.5 text-base text-ink shadow-[inset_0_0_0_1px_var(--line)] outline-2 outline-offset-0 outline-transparent transition-[box-shadow,background-color,outline-color] duration-150 placeholder:text-ink-subtle hover:shadow-[inset_0_0_0_1px_var(--line-strong)] focus-visible:bg-surface focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:shadow-[inset_0_0_0_1px_var(--danger)] aria-invalid:focus-visible:outline-danger';
