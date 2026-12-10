import { X } from 'lucide-react';

import { formatCompactCurrency } from '@/utils/format';

import { getCategoryLabel, getTypeLabel } from '../constants/property-catalog';
import { PUBLICATION_META } from '../constants/property-status';
import type { PropertyFilters } from '../hooks/usePropertyFilters';

interface ActiveFiltersProps {
  filters: PropertyFilters;
  onRemove: (patch: Partial<PropertyFilters>) => void;
  onClearAll: () => void;
}

interface Chip {
  key: string;
  label: string;
  patch: Partial<PropertyFilters>;
}

const getChips = (filters: PropertyFilters): Chip[] => {
  const chips: Chip[] = [];
  if (filters.category) {
    chips.push({
      key: 'category',
      label: getCategoryLabel(filters.category),
      patch: { category: null, type: null },
    });
  }
  if (filters.type)
    chips.push({ key: 'type', label: getTypeLabel(filters.type), patch: { type: null } });
  if (filters.city) chips.push({ key: 'city', label: filters.city, patch: { city: null } });
  if (filters.minPrice !== null || filters.maxPrice !== null) {
    const min = filters.minPrice === null ? null : formatCompactCurrency(filters.minPrice);
    const max = filters.maxPrice === null ? null : formatCompactCurrency(filters.maxPrice);
    const label = min && max ? `${min} – ${max}` : min ? `From ${min}` : `Up to ${max ?? ''}`;
    chips.push({ key: 'price', label, patch: { minPrice: null, maxPrice: null } });
  }
  if (filters.publication) {
    chips.push({
      key: 'publication',
      label: PUBLICATION_META[filters.publication].label,
      patch: { publication: null },
    });
  }
  if (filters.visibility) {
    chips.push({
      key: 'visibility',
      label: filters.visibility === 'LIVE' ? 'Live on website' : 'Not on website',
      patch: { visibility: null },
    });
  }
  return chips;
};

/** Applied secondary filters as removable chips. */
export const ActiveFilters = ({ filters, onRemove, onClearAll }: ActiveFiltersProps) => {
  const chips = getChips(filters);
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => {
            onRemove(chip.patch);
          }}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-accent-soft pr-2 pl-3 text-sm font-semibold text-accent focus-ring transition-colors hover:bg-accent-soft/70"
          aria-label={`Remove filter: ${chip.label}`}
        >
          {chip.label}
          <X className="size-3.5" strokeWidth={2.5} aria-hidden />
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="ml-1 rounded-sm text-sm font-semibold text-ink-muted focus-ring hover:text-ink"
      >
        Clear filters
      </button>
    </div>
  );
};
