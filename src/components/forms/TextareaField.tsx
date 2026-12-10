import type { ComponentPropsWithRef } from 'react';

import { cn } from '@/utils/cn';

import { CONTROL_CLASSES, FieldShell } from './FieldShell';

interface TextareaFieldProps extends Omit<ComponentPropsWithRef<'textarea'>, 'id'> {
  label: string;
  hint?: string;
  error?: string;
}

export const TextareaField = ({
  label,
  hint,
  error,
  className,
  rows = 5,
  ...textareaProps
}: TextareaFieldProps) => (
  <FieldShell label={label} hint={hint} error={error} className={className}>
    {(control) => (
      <textarea
        {...textareaProps}
        {...control}
        rows={rows}
        className={cn(CONTROL_CLASSES, 'min-h-28 resize-y py-3 leading-relaxed')}
      />
    )}
  </FieldShell>
);
