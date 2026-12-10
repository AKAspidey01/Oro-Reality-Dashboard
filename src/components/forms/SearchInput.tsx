import { Search, X } from 'lucide-react';
import type { ComponentPropsWithRef } from 'react';

import { cn } from '@/utils/cn';

import { CONTROL_CLASSES } from './FieldShell';

interface SearchInputProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'onChange'> {
  value: string;
  onValueChange: (value: string) => void;
  /** Accessible name; also used as the placeholder unless one is given. */
  label: string;
}

export const SearchInput = ({
  value,
  onValueChange,
  label,
  placeholder,
  className,
  ...props
}: SearchInputProps) => (
  <div className={cn('relative', className)}>
    <Search
      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-subtle"
      strokeWidth={2}
      aria-hidden
    />
    <input
      {...props}
      type="search"
      value={value}
      aria-label={label}
      placeholder={placeholder ?? label}
      onChange={(event) => {
        onValueChange(event.target.value);
      }}
      className={cn(
        CONTROL_CLASSES,
        'h-10 bg-surface pr-10 pl-10 [&::-webkit-search-cancel-button]:hidden',
      )}
    />
    {value && (
      <button
        type="button"
        onClick={() => {
          onValueChange('');
        }}
        className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-subtle focus-ring transition-colors hover:bg-surface-sunken/70 hover:text-ink"
        aria-label="Clear search"
      >
        <X className="size-4" aria-hidden />
      </button>
    )}
  </div>
);
