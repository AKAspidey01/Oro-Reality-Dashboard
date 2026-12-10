import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { SelectField } from '@/components/forms/SelectField';
import { Drawer } from '@/components/overlays/Drawer';

import {
  CATEGORY_OPTIONS,
  getTypesForCategory,
  isPropertyCategory,
  isPropertyType,
} from '../constants/property-catalog';
import { PRICE_STEPS } from '../constants/property-filters';
import {
  isPublicationStatus,
  PUBLICATION_META,
  PUBLICATION_STATUSES,
} from '../constants/property-status';
import { usePropertyCities } from '../hooks/useProperties';
import type { PropertyFilters } from '../hooks/usePropertyFilters';

type Refinements = Pick<
  PropertyFilters,
  'category' | 'type' | 'city' | 'publication' | 'visibility' | 'minPrice' | 'maxPrice'
>;

interface PropertyFiltersDrawerProps {
  open: boolean;
  onClose: () => void;
  filters: PropertyFilters;
  onApply: (refinements: Refinements) => void;
}

const EMPTY: Refinements = {
  category: null,
  type: null,
  city: null,
  publication: null,
  visibility: null,
  minPrice: null,
  maxPrice: null,
};

const PUBLICATION_OPTIONS = PUBLICATION_STATUSES.map((status) => ({
  value: status,
  label: PUBLICATION_META[status].label,
}));

const VISIBILITY_OPTIONS = [
  { value: 'LIVE', label: 'Live on website' },
  { value: 'HIDDEN', label: 'Not on website' },
];

const toNumber = (value: string): number | null => (value === '' ? null : Number(value));

const DrawerForm = ({ filters, onApply, onClose }: Omit<PropertyFiltersDrawerProps, 'open'>) => {
  const cities = usePropertyCities();
  const [draft, setDraft] = useState<Refinements>({
    category: filters.category,
    type: filters.type,
    city: filters.city,
    publication: filters.publication,
    visibility: filters.visibility,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
  });
  const update = (patch: Partial<Refinements>) => {
    setDraft((current) => ({ ...current, ...patch }));
  };

  const typeOptions = getTypesForCategory(draft.category ?? '');
  const cityOptions = (cities.data ?? []).map((city) => ({ value: city, label: city }));
  const maxOptions = PRICE_STEPS.filter(
    (step) => draft.minPrice === null || Number(step.value) > draft.minPrice,
  );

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
          label="Category"
          placeholder="Any category"
          options={CATEGORY_OPTIONS}
          value={draft.category ?? ''}
          onChange={(event) => {
            const value = event.target.value;
            update({ category: isPropertyCategory(value) ? value : null, type: null });
          }}
        />
        <SelectField
          label="Type"
          placeholder={draft.category ? 'Any type' : 'Choose a category first'}
          options={typeOptions}
          disabled={!draft.category}
          value={draft.type ?? ''}
          onChange={(event) => {
            const value = event.target.value;
            update({ type: isPropertyType(value) ? value : null });
          }}
        />
        <SelectField
          label="City"
          placeholder={cityOptions.length > 0 ? 'Any city' : 'No cities yet'}
          options={cityOptions}
          value={draft.city ?? ''}
          onChange={(event) => {
            update({ city: event.target.value || null });
          }}
        />
        <fieldset className="grid grid-cols-2 gap-3">
          <legend className="mb-1.5 text-sm font-semibold text-ink">Price</legend>
          <SelectField
            label="Minimum"
            placeholder="No minimum"
            options={PRICE_STEPS}
            value={draft.minPrice === null ? '' : String(draft.minPrice)}
            onChange={(event) => {
              const minPrice = toNumber(event.target.value);
              update({
                minPrice,
                maxPrice:
                  minPrice !== null && draft.maxPrice !== null && draft.maxPrice <= minPrice
                    ? null
                    : draft.maxPrice,
              });
            }}
          />
          <SelectField
            label="Maximum"
            placeholder="No maximum"
            options={maxOptions}
            value={draft.maxPrice === null ? '' : String(draft.maxPrice)}
            onChange={(event) => {
              update({ maxPrice: toNumber(event.target.value) });
            }}
          />
        </fieldset>
        <SelectField
          label="Publication"
          placeholder="Any publication status"
          options={PUBLICATION_OPTIONS}
          value={draft.publication ?? ''}
          onChange={(event) => {
            const value = event.target.value;
            update({ publication: isPublicationStatus(value) ? value : null });
          }}
        />
        <SelectField
          label="Website"
          placeholder="Listed or not"
          options={VISIBILITY_OPTIONS}
          value={draft.visibility ?? ''}
          onChange={(event) => {
            const value = event.target.value;
            update({ visibility: value === 'LIVE' || value === 'HIDDEN' ? value : null });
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

/** Secondary filters. Changes apply together, so the list doesn't jump while choosing. */
export const PropertyFiltersDrawer = ({
  open,
  onClose,
  filters,
  onApply,
}: PropertyFiltersDrawerProps) => (
  <Drawer open={open} onClose={onClose} title="Filters" description="Narrow the property list.">
    {/* Remount on open so the draft starts from the applied filters. */}
    {open && <DrawerForm filters={filters} onApply={onApply} onClose={onClose} />}
  </Drawer>
);
