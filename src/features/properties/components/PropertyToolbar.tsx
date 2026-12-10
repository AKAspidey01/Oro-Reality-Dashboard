import { LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/common/Button';
import { SearchInput } from '@/components/forms/SearchInput';
import { Select } from '@/components/forms/Select';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { cn } from '@/utils/cn';

import { SORT_OPTIONS } from '../constants/property-filters';
import type { PropertyFilters, PropertyView } from '../hooks/usePropertyFilters';
import type { PropertySort } from '../types/property.types';

interface PropertyToolbarProps {
  filters: PropertyFilters;
  refinementCount: number;
  onChange: (patch: Partial<PropertyFilters>) => void;
  onOpenFilters: () => void;
}

const VIEWS: { value: PropertyView; label: string; icon: typeof LayoutGrid }[] = [
  { value: 'grid', label: 'Card view', icon: LayoutGrid },
  { value: 'table', label: 'Table view', icon: List },
];

export const PropertyToolbar = ({
  filters,
  refinementCount,
  onChange,
  onOpenFilters,
}: PropertyToolbarProps) => {
  const [search, setSearch] = useState(filters.search);
  const debouncedSearch = useDebouncedValue(search.trim());

  useEffect(() => {
    if (debouncedSearch !== filters.search) onChange({ search: debouncedSearch });
  }, [debouncedSearch, filters.search, onChange]);

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <SearchInput
        label="Search by title, reference, locality or PIN code"
        placeholder="Search properties"
        value={search}
        onValueChange={setSearch}
        className="md:max-w-sm md:flex-1"
      />
      <div className="flex flex-wrap items-center gap-2 md:ml-auto">
        <Button variant="secondary" leadingIcon={SlidersHorizontal} onClick={onOpenFilters}>
          Filters
          {refinementCount > 0 && (
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs text-white figures">
              {refinementCount}
            </span>
          )}
        </Button>
        <Select
          aria-label="Sort properties"
          controlSize="md"
          options={SORT_OPTIONS}
          value={filters.sort}
          onChange={(event) => {
            onChange({ sort: event.target.value as PropertySort });
          }}
          className="w-48 [&_select]:bg-surface"
        />
        <div
          role="group"
          aria-label="Layout"
          className="flex rounded-full bg-surface p-1 shadow-pill"
        >
          {VIEWS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={filters.view === value}
              onClick={() => {
                onChange({ view: value, page: filters.page });
              }}
              className={cn(
                'inline-flex size-8 items-center justify-center rounded-full focus-ring transition-colors',
                filters.view === value
                  ? 'bg-ink text-ink-inverse'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              <Icon className="size-4" strokeWidth={2} aria-hidden />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
