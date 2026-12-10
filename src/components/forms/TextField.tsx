import type { ComponentPropsWithRef, ReactNode } from 'react';

import { cn } from '@/utils/cn';

import { CONTROL_CLASSES, FieldShell } from './FieldShell';

interface TextFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'id'> {
  label: string;
  hint?: string;
  error?: string;
  labelAside?: ReactNode;
  /** Element rendered inside the end of the input (e.g. a visibility toggle). */
  endAdornment?: ReactNode;
}

/** Labelled text input. Spread React Hook Form's `register()` result onto it. */
export const TextField = ({
  label,
  hint,
  error,
  labelAside,
  endAdornment,
  className,
  ...inputProps
}: TextFieldProps) => (
  <FieldShell label={label} hint={hint} error={error} labelAside={labelAside} className={className}>
    {(control) => (
      <div className="relative">
        <input
          {...inputProps}
          {...control}
          className={cn(CONTROL_CLASSES, 'h-11', endAdornment ? 'pr-12' : undefined)}
        />
        {endAdornment && (
          <div className="absolute inset-y-0 right-1 flex items-center">{endAdornment}</div>
        )}
      </div>
    )}
  </FieldShell>
);
