import { SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/common/Button';
import { SearchInput } from '@/components/forms/SearchInput';
import { Select } from '@/components/forms/Select';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

import type { LeadSort } from '../api/leads.api';
import { LEAD_SORT_OPTIONS } from '../constants/lead-filters';
import type { LeadFilters } from '../hooks/useLeadFilters';

interface LeadToolbarProps {
  filters: LeadFilters;
  refinementCount: number;
  onChange: (patch: Partial<LeadFilters>) => void;
  onOpenFilters: () => void;
}

export const LeadToolbar = ({
  filters,
  refinementCount,
  onChange,
  onOpenFilters,
}: LeadToolbarProps) => {
  const [search, setSearch] = useState(filters.search);
  const debouncedSearch = useDebouncedValue(search.trim());

  useEffect(() => {
    if (debouncedSearch !== filters.search) onChange({ search: debouncedSearch });
  }, [debouncedSearch, filters.search, onChange]);

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <SearchInput
        label="Search by name, phone, email, reference or property"
        placeholder="Search leads"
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
          aria-label="Sort leads"
          controlSize="md"
          options={LEAD_SORT_OPTIONS}
          value={filters.sort}
          onChange={(event) => {
            onChange({ sort: event.target.value as LeadSort });
          }}
          className="w-48 [&_select]:bg-surface"
        />
      </div>
    </div>
  );
};
