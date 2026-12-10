import { ChevronDown } from 'lucide-react';
import type { ComponentPropsWithRef } from 'react';

import { cn } from '@/utils/cn';

import { CONTROL_CLASSES } from './FieldShell';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps extends Omit<ComponentPropsWithRef<'select'>, 'size'> {
  options: readonly SelectOption[];
  /** Adds a first, empty option (e.g. "Any category"). */
  placeholder?: string;
  controlSize?: 'md' | 'lg';
}

/** Native select styled like the other controls. Native keeps keyboard and mobile pickers. */
export const Select = ({
  options,
  placeholder,
  controlSize = 'lg',
  className,
  ...props
}: SelectProps) => (
  <div className={cn('relative', className)}>
    <select
      {...props}
      className={cn(
        CONTROL_CLASSES,
        'cursor-pointer appearance-none pr-10',
        controlSize === 'lg' ? 'h-11' : 'h-10',
      )}
    >
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </option>
      ))}
    </select>
    <ChevronDown
      className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-subtle"
      strokeWidth={2}
      aria-hidden
    />
  </div>
);
