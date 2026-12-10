import { LayoutGrid, List } from 'lucide-react';
import { useEffect, useState } from 'react';

import { SearchInput } from '@/components/forms/SearchInput';
import { Select } from '@/components/forms/Select';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { cn } from '@/utils/cn';

import type { CustomerPurchaseFilter, CustomerSort } from '../api/customers.api';
import { CUSTOMER_PURCHASE_OPTIONS, CUSTOMER_SORT_OPTIONS } from '../constants/customer-filters';
import type { CustomerFilters } from '../hooks/useCustomerFilters';
import { useCustomerCities } from '../hooks/useCustomers';

export type CustomerView = 'cards' | 'table';

const VIEWS = [
  { value: 'cards', label: 'Card view', icon: LayoutGrid },
  { value: 'table', label: 'Table view', icon: List },
] as const;

interface CustomerToolbarProps {
  filters: CustomerFilters;
  onChange: (patch: Partial<CustomerFilters>) => void;
  view: CustomerView;
  onViewChange: (view: CustomerView) => void;
}

export const CustomerToolbar = ({
  filters,
  onChange,
  view,
  onViewChange,
}: CustomerToolbarProps) => {
  const cities = useCustomerCities();
  const [search, setSearch] = useState(filters.search);
  const debouncedSearch = useDebouncedValue(search.trim());

  useEffect(() => {
    if (debouncedSearch !== filters.search) onChange({ search: debouncedSearch });
  }, [debouncedSearch, filters.search, onChange]);

  const cityOptions = (cities.data ?? []).map((city) => ({ value: city, label: city }));

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <SearchInput
        label="Search by name, phone, email, city or property"
        placeholder="Search customers"
        value={search}
        onValueChange={setSearch}
        className="lg:max-w-sm lg:flex-1"
      />
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center lg:ml-auto">
        <Select
          aria-label="Filter by city"
          controlSize="md"
          placeholder="All cities"
          options={cityOptions}
          value={filters.city ?? ''}
          onChange={(event) => {
            onChange({ city: event.target.value || null });
          }}
          className="sm:w-44 [&_select]:bg-surface"
        />
        <Select
          aria-label="Filter by purchase"
          controlSize="md"
          options={CUSTOMER_PURCHASE_OPTIONS}
          value={filters.purchase}
          onChange={(event) => {
            onChange({ purchase: event.target.value as CustomerPurchaseFilter });
          }}
          className="sm:w-48 [&_select]:bg-surface"
        />
        <Select
          aria-label="Sort customers"
          controlSize="md"
          options={CUSTOMER_SORT_OPTIONS}
          value={filters.sort}
          onChange={(event) => {
            onChange({ sort: event.target.value as CustomerSort });
          }}
          className="sm:w-44 [&_select]:bg-surface"
        />
        <div
          role="group"
          aria-label="Layout"
          className="flex justify-self-end rounded-full bg-surface p-1 shadow-pill"
        >
          {VIEWS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={view === value}
              onClick={() => {
                onViewChange(value);
              }}
              className={cn(
                'inline-flex size-8 items-center justify-center rounded-full focus-ring transition-colors duration-200',
                view === value ? 'bg-ink text-ink-inverse' : 'text-ink-muted hover:text-ink',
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
