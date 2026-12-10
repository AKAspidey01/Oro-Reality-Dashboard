import type { ComponentPropsWithRef } from 'react';

import { FieldShell } from './FieldShell';
import { Select } from './Select';
import type { SelectOption } from './Select';

interface SelectFieldProps extends Omit<ComponentPropsWithRef<'select'>, 'id' | 'size'> {
  label: string;
  options: readonly SelectOption[];
  placeholder?: string;
  hint?: string;
  error?: string;
}

/** Labelled select. Spread React Hook Form's `register()` result onto it. */
export const SelectField = ({
  label,
  options,
  placeholder,
  hint,
  error,
  className,
  ...selectProps
}: SelectFieldProps) => (
  <FieldShell label={label} hint={hint} error={error} className={className}>
    {(control) => (
      <Select {...selectProps} {...control} options={options} placeholder={placeholder} />
    )}
  </FieldShell>
);
