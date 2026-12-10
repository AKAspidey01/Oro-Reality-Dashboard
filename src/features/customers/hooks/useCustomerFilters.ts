import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';

import type {
  CustomerListParams,
  CustomerPurchaseFilter,
  CustomerSort,
} from '../api/customers.api';
import {
  CUSTOMER_PAGE_SIZE,
  CUSTOMER_PURCHASE_OPTIONS,
  CUSTOMER_SORT_OPTIONS,
} from '../constants/customer-filters';

export type CustomerFilters = Omit<CustomerListParams, 'pageSize'>;

const DEFAULTS: CustomerFilters = {
  search: '',
  city: null,
  purchase: 'ALL',
  sort: 'newest',
  page: 1,
};

const SORTS = new Set<string>(CUSTOMER_SORT_OPTIONS.map((option) => option.value));
const PURCHASES = new Set<string>(CUSTOMER_PURCHASE_OPTIONS.map((option) => option.value));

const URL_KEYS: Record<keyof CustomerFilters, string> = {
  search: 'q',
  city: 'city',
  purchase: 'purchase',
  sort: 'sort',
  page: 'page',
};

/** Parses URL params defensively: anything invalid falls back to its default. */
const parse = (params: URLSearchParams): CustomerFilters => {
  const city = params.get('city');
  const purchase = params.get('purchase') ?? '';
  const sort = params.get('sort') ?? '';
  const page = Math.floor(Number(params.get('page') ?? '1'));
  return {
    search: params.get('q') ?? '',
    city: city === null || city.trim() === '' ? null : city,
    purchase: PURCHASES.has(purchase) ? (purchase as CustomerPurchaseFilter) : DEFAULTS.purchase,
    sort: SORTS.has(sort) ? (sort as CustomerSort) : DEFAULTS.sort,
    page: Number.isFinite(page) && page >= 1 ? page : 1,
  };
};

/** Customer list filters stored in the URL. Changing a filter returns to page 1. */
export const useCustomerFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parse(searchParams), [searchParams]);

  const setFilters = useCallback(
    (patch: Partial<CustomerFilters>) => {
      setSearchParams(
        (previous) => {
          const next = { ...parse(previous), ...patch };
          if (!('page' in patch)) next.page = 1;
          const params = new URLSearchParams();
          for (const key of Object.keys(URL_KEYS) as (keyof CustomerFilters)[]) {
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

  const listParams: CustomerListParams = useMemo(
    () => ({ ...filters, pageSize: CUSTOMER_PAGE_SIZE }),
    [filters],
  );

  const isFiltered = filters.search !== '' || filters.city !== null || filters.purchase !== 'ALL';

  return { filters, listParams, setFilters, isFiltered };
};
