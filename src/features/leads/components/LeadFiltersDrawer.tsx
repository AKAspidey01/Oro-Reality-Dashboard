import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { SelectField } from '@/components/forms/SelectField';
import { Drawer } from '@/components/overlays/Drawer';
import { usePropertyOptions } from '@/features/properties';

import type { LeadDateRange, LeadFollowUpFilter } from '../api/leads.api';
import { CREATED_WITHIN_OPTIONS, FOLLOW_UP_OPTIONS } from '../constants/lead-filters';
import {
  LEAD_PRIORITIES,
  LEAD_PRIORITY_META,
  LEAD_SOURCE_META,
  LEAD_SOURCES,
} from '../constants/lead-meta';
import type { LeadFilters } from '../hooks/useLeadFilters';
import type { LeadPriority, LeadSource } from '../types/lead.types';

type Refinements = Pick<
  LeadFilters,
  'source' | 'priority' | 'propertyId' | 'createdWithin' | 'followUp'
>;

interface LeadFiltersDrawerProps {
  open: boolean;
  onClose: () => void;
  filters: LeadFilters;
  onApply: (refinements: Refinements) => void;
}

const EMPTY: Refinements = {
  source: null,
  priority: null,
  propertyId: null,
  createdWithin: 'ALL',
  followUp: 'ALL',
};

const SOURCE_OPTIONS = LEAD_SOURCES.map((value) => ({
  value,
  label: LEAD_SOURCE_META[value].label,
}));
const PRIORITY_OPTIONS = LEAD_PRIORITIES.map((value) => ({
  value,
  label: LEAD_PRIORITY_META[value].label,
}));

const FiltersForm = ({ filters, onApply, onClose }: Omit<LeadFiltersDrawerProps, 'open'>) => {
  const properties = usePropertyOptions();
  const [draft, setDraft] = useState<Refinements>({
    source: filters.source,
    priority: filters.priority,
    propertyId: filters.propertyId,
    createdWithin: filters.createdWithin,
    followUp: filters.followUp,
  });
  const update = (patch: Partial<Refinements>) => {
    setDraft((current) => ({ ...current, ...patch }));
  };

  return (
    <form
      className="flex h-full flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        onApply(draft);
      }}
    >
      <div className="flex flex-1 flex-col gap-5 px-6 py-5">
        <SelectField
          label="Source"
          placeholder="Website and manual"
          options={SOURCE_OPTIONS}
          value={draft.source ?? ''}
          onChange={(event) => {
            update({ source: (event.target.value || null) as LeadSource | null });
          }}
        />
        <SelectField
          label="Priority"
          placeholder="Any priority"
          options={PRIORITY_OPTIONS}
          value={draft.priority ?? ''}
          onChange={(event) => {
            update({ priority: (event.target.value || null) as LeadPriority | null });
          }}
        />
        <SelectField
          label="Interested property"
          placeholder="Any property"
          options={(properties.data ?? []).map((property) => ({
            value: property.id,
            label: property.name,
          }))}
          value={draft.propertyId ?? ''}
          onChange={(event) => {
            update({ propertyId: event.target.value || null });
          }}
        />
        <SelectField
          label="Received"
          placeholder="Any time"
          options={CREATED_WITHIN_OPTIONS}
          value={draft.createdWithin === 'ALL' ? '' : draft.createdWithin}
          onChange={(event) => {
            update({ createdWithin: (event.target.value || 'ALL') as LeadDateRange });
          }}
        />
        <SelectField
          label="Follow-up"
          placeholder="Any"
          options={FOLLOW_UP_OPTIONS}
          value={draft.followUp === 'ALL' ? '' : draft.followUp}
          onChange={(event) => {
            update({ followUp: (event.target.value || 'ALL') as LeadFollowUpFilter });
          }}
        />
      </div>
      <footer className="flex items-center justify-between gap-2 border-t border-line px-6 py-4">
        <Button
          variant="ghost"
          onClick={() => {
            setDraft(EMPTY);
          }}
        >
          Reset
        </Button>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Show results</Button>
        </div>
      </footer>
    </form>
  );
};

export const LeadFiltersDrawer = ({ open, onClose, filters, onApply }: LeadFiltersDrawerProps) => (
  <Drawer open={open} onClose={onClose} title="Filters" description="Narrow the lead list.">
    {open && <FiltersForm filters={filters} onApply={onApply} onClose={onClose} />}
  </Drawer>
);
