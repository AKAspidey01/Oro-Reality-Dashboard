import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';

import { isPropertyCategory, isPropertyType } from '../constants/property-catalog';
import { PROPERTY_PAGE_SIZE, SORT_OPTIONS } from '../constants/property-filters';
import { isAvailabilityStatus, isPublicationStatus } from '../constants/property-status';
import type { PropertyListParams, PropertySort } from '../types/property.types';

export type PropertyView = 'grid' | 'table';

export interface PropertyFilters extends Omit<PropertyListParams, 'pageSize'> {
  view: PropertyView;
}

const DEFAULTS: PropertyFilters = {
  search: '',
  category: null,
  type: null,
  city: null,
  availability: null,
  publication: null,
  visibility: null,
  minPrice: null,
  maxPrice: null,
  sort: 'newest',
  page: 1,
  view: 'grid',
};

const SORT_VALUES = new Set<string>(SORT_OPTIONS.map((option) => option.value));

const readNumber = (value: string | null): number | null => {
  if (value === null || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};

/** Parses URL search params defensively: anything invalid falls back to its default. */
const parseFilters = (params: URLSearchParams): PropertyFilters => {
  const category = params.get('category') ?? '';
  const type = params.get('type') ?? '';
  const availability = params.get('availability') ?? '';
  const publication = params.get('publication') ?? '';
  const visibility = params.get('visibility');
  const city = params.get('city');
  const sort = params.get('sort') ?? '';
  const page = Math.floor(readNumber(params.get('page')) ?? 1);

  return {
    search: params.get('q') ?? '',
    category: isPropertyCategory(category) ? category : null,
    type: isPropertyType(type) ? type : null,
    city: city === null || city.trim() === '' ? null : city,
    availability: isAvailabilityStatus(availability) ? availability : null,
    publication: isPublicationStatus(publication) ? publication : null,
    visibility: visibility === 'LIVE' || visibility === 'HIDDEN' ? visibility : null,
    minPrice: readNumber(params.get('minPrice')),
    maxPrice: readNumber(params.get('maxPrice')),
    sort: SORT_VALUES.has(sort) ? (sort as PropertySort) : DEFAULTS.sort,
    page: page >= 1 ? page : 1,
    view: params.get('view') === 'table' ? 'table' : 'grid',
  };
};

const URL_KEYS: Record<keyof PropertyFilters, string> = {
  search: 'q',
  category: 'category',
  type: 'type',
  city: 'city',
  availability: 'availability',
  publication: 'publication',
  visibility: 'visibility',
  minPrice: 'minPrice',
  maxPrice: 'maxPrice',
  sort: 'sort',
  page: 'page',
  view: 'view',
};

/** Filters that narrow the results (shown as removable chips and in the count badge). */
export const REFINEMENT_KEYS = [
  'category',
  'type',
  'city',
  'publication',
  'visibility',
  'minPrice',
  'maxPrice',
] as const satisfies readonly (keyof PropertyFilters)[];

/**
 * Property list filters, stored in the URL so a filtered view can be bookmarked, shared and
 * survives a reload. Changing any filter returns to page 1.
 */
export const usePropertyFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const setFilters = useCallback(
    (patch: Partial<PropertyFilters>) => {
      setSearchParams(
        (previous) => {
          const next = { ...parseFilters(previous), ...patch };
          if (!('page' in patch)) next.page = 1;
          const params = new URLSearchParams();
          for (const key of Object.keys(URL_KEYS) as (keyof PropertyFilters)[]) {
            const value = next[key];
            if (value !== null && value !== '' && value !== DEFAULTS[key]) {
              params.set(URL_KEYS[key], String(value));
            }
          }
          return params;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const clearRefinements = useCallback(() => {
    setFilters(Object.fromEntries(REFINEMENT_KEYS.map((key) => [key, null])));
  }, [setFilters]);

  const listParams: PropertyListParams = useMemo(() => {
    const { view: _view, ...params } = filters;
    return { ...params, pageSize: PROPERTY_PAGE_SIZE };
  }, [filters]);

  const refinementCount = REFINEMENT_KEYS.filter((key) => filters[key] !== null).length;

  return { filters, listParams, setFilters, clearRefinements, refinementCount };
};
