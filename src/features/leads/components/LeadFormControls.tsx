import { ChevronDown } from 'lucide-react';
import type { ComponentPropsWithRef, ReactNode } from 'react';

import { CONTROL_CLASSES, FieldShell } from '@/components/forms/FieldShell';
import { cn } from '@/utils/cn';

export interface OptionGroup {
  label: string;
  options: readonly { value: string; label: string }[];
}

interface GroupedSelectFieldProps extends Omit<ComponentPropsWithRef<'select'>, 'id' | 'size'> {
  label: string;
  groups: readonly OptionGroup[];
  placeholder: string;
  hint?: string;
  error?: string;
}

/** Labelled native select with option groups (e.g. property types by category). */
export const GroupedSelectField = ({
  label,
  groups,
  placeholder,
  hint,
  error,
  className,
  ...selectProps
}: GroupedSelectFieldProps) => (
  <FieldShell label={label} hint={hint} error={error} className={className}>
    {(control) => (
      <div className="relative">
        <select
          {...selectProps}
          {...control}
          className={cn(CONTROL_CLASSES, 'h-11 cursor-pointer appearance-none pr-10')}
        >
          <option value="">{placeholder}</option>
          {groups.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-subtle"
          strokeWidth={2}
          aria-hidden
        />
      </div>
    )}
  </FieldShell>
);

interface CheckboxFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
  label: ReactNode;
  description?: string;
}

/** Checkbox with a clickable label. */
export const CheckboxField = ({
  label,
  description,
  className,
  ...inputProps
}: CheckboxFieldProps) => (
  <label className={cn('flex cursor-pointer items-start gap-3', className)}>
    <input
      {...inputProps}
      type="checkbox"
      className="mt-0.5 size-[1.125rem] shrink-0 cursor-pointer rounded-sm accent-accent focus-ring"
    />
    <span className="flex flex-col">
      <span className="text-sm font-semibold text-ink">{label}</span>
      {description && <span className="text-sm text-ink-muted">{description}</span>}
    </span>
  </label>
);
