import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';

import type { LeadDateRange, LeadFollowUpFilter, LeadListParams, LeadSort } from '../api/leads.api';
import {
  CREATED_WITHIN_OPTIONS,
  FOLLOW_UP_OPTIONS,
  LEAD_PAGE_SIZE,
  LEAD_SORT_OPTIONS,
} from '../constants/lead-filters';
import { LEAD_PRIORITIES, LEAD_SOURCES, LEAD_STATUSES } from '../constants/lead-meta';
import type { LeadPriority, LeadSource, LeadStatus } from '../types/lead.types';

export type LeadFilters = Omit<LeadListParams, 'pageSize'>;

const DEFAULTS: LeadFilters = {
  search: '',
  status: null,
  source: null,
  priority: null,
  propertyId: null,
  createdWithin: 'ALL',
  followUp: 'ALL',
  sort: 'newest',
  page: 1,
};

const URL_KEYS: Record<keyof LeadFilters, string> = {
  search: 'q',
  status: 'status',
  source: 'source',
  priority: 'priority',
  propertyId: 'property',
  createdWithin: 'created',
  followUp: 'followUp',
  sort: 'sort',
  page: 'page',
};

/** Filters shown as chips and counted on the Filters button. */
export const LEAD_REFINEMENT_KEYS = [
  'source',
  'priority',
  'propertyId',
  'createdWithin',
  'followUp',
] as const satisfies readonly (keyof LeadFilters)[];

const oneOf = <T extends string>(values: readonly T[], value: string | null): T | null =>
  value !== null && (values as readonly string[]).includes(value) ? (value as T) : null;

const parseFilters = (params: URLSearchParams): LeadFilters => {
  const page = Number(params.get('page'));
  return {
    search: params.get('q') ?? '',
    status: oneOf<LeadStatus>(LEAD_STATUSES, params.get('status')),
    source: oneOf<LeadSource>(LEAD_SOURCES, params.get('source')),
    priority: oneOf<LeadPriority>(LEAD_PRIORITIES, params.get('priority')),
    propertyId: params.get('property') ?? null,
    createdWithin:
      oneOf<LeadDateRange>(
        CREATED_WITHIN_OPTIONS.map((option) => option.value),
        params.get('created'),
      ) ?? 'ALL',
    followUp:
      oneOf<LeadFollowUpFilter>(
        FOLLOW_UP_OPTIONS.map((option) => option.value),
        params.get('followUp'),
      ) ?? 'ALL',
    sort:
      oneOf<LeadSort>(
        LEAD_SORT_OPTIONS.map((option) => option.value),
        params.get('sort'),
      ) ?? DEFAULTS.sort,
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
};

/** Lead list filters, stored in the URL. Changing any filter returns to page 1. */
export const useLeadFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const setFilters = useCallback(
    (patch: Partial<LeadFilters>) => {
      setSearchParams(
        (previous) => {
          const next = { ...parseFilters(previous), ...patch };
          if (!('page' in patch)) next.page = 1;
          const params = new URLSearchParams();
          for (const key of Object.keys(URL_KEYS) as (keyof LeadFilters)[]) {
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
    setFilters({
      source: null,
      priority: null,
      propertyId: null,
      createdWithin: 'ALL',
      followUp: 'ALL',
    });
  }, [setFilters]);

  const listParams: LeadListParams = useMemo(
    () => ({ ...filters, pageSize: LEAD_PAGE_SIZE }),
    [filters],
  );

  const refinementCount = LEAD_REFINEMENT_KEYS.filter(
    (key) => filters[key] !== DEFAULTS[key],
  ).length;

  return { filters, listParams, setFilters, clearRefinements, refinementCount };
};
