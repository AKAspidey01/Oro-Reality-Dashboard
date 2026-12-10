import { X } from 'lucide-react';

import type { Property } from '@/features/properties';

import { CREATED_WITHIN_OPTIONS, FOLLOW_UP_OPTIONS } from '../constants/lead-filters';
import { LEAD_PRIORITY_META, LEAD_SOURCE_META } from '../constants/lead-meta';
import type { LeadFilters } from '../hooks/useLeadFilters';

interface LeadActiveFiltersProps {
  filters: LeadFilters;
  properties: ReadonlyMap<string, Property>;
  onRemove: (patch: Partial<LeadFilters>) => void;
  onClearAll: () => void;
}

const optionLabel = (options: readonly { value: string; label: string }[], value: string) =>
  options.find((option) => option.value === value)?.label ?? value;

export const LeadActiveFilters = ({
  filters,
  properties,
  onRemove,
  onClearAll,
}: LeadActiveFiltersProps) => {
  const chips: { key: string; label: string; patch: Partial<LeadFilters> }[] = [];
  if (filters.source) {
    chips.push({
      key: 'source',
      label: LEAD_SOURCE_META[filters.source].label,
      patch: { source: null },
    });
  }
  if (filters.priority) {
    chips.push({
      key: 'priority',
      label: `${LEAD_PRIORITY_META[filters.priority].label} priority`,
      patch: { priority: null },
    });
  }
  if (filters.propertyId) {
    chips.push({
      key: 'property',
      label: properties.get(filters.propertyId)?.name ?? 'Selected property',
      patch: { propertyId: null },
    });
  }
  if (filters.createdWithin !== 'ALL') {
    chips.push({
      key: 'created',
      label: `Received ${optionLabel(CREATED_WITHIN_OPTIONS, filters.createdWithin).toLowerCase()}`,
      patch: { createdWithin: 'ALL' },
    });
  }
  if (filters.followUp !== 'ALL') {
    chips.push({
      key: 'follow-up',
      label: `Follow-up: ${optionLabel(FOLLOW_UP_OPTIONS, filters.followUp).toLowerCase()}`,
      patch: { followUp: 'ALL' },
    });
  }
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
