import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';

import type { SaleListParams, SaleSort } from '../api/sales.api';
import { PAYMENT_STATUSES, SALE_STATUSES } from '../constants/sale-meta';
import type { PaymentStatus, SaleStatus } from '../types/sale.types';

export const SALE_PAGE_SIZE = 10;

export type SaleFilters = Omit<SaleListParams, 'pageSize'>;

const DEFAULTS: SaleFilters = {
  search: '',
  status: null,
  payment: null,
  sort: 'newest',
  page: 1,
};

const SORTS: readonly SaleSort[] = ['newest', 'oldest', 'price-desc', 'price-asc'];

const isSaleStatus = (value: string): value is SaleStatus =>
  (SALE_STATUSES as readonly string[]).includes(value);
const isPaymentStatus = (value: string): value is PaymentStatus =>
  (PAYMENT_STATUSES as readonly string[]).includes(value);

const parse = (params: URLSearchParams): SaleFilters => {
  const status = params.get('status') ?? '';
  const payment = params.get('payment') ?? '';
  const sort = params.get('sort') ?? '';
  const page = Math.floor(Number(params.get('page') ?? '1'));
  return {
    search: params.get('q') ?? '',
    status: isSaleStatus(status) ? status : null,
    payment: isPaymentStatus(payment) ? payment : null,
    sort: (SORTS as readonly string[]).includes(sort) ? (sort as SaleSort) : DEFAULTS.sort,
    page: Number.isFinite(page) && page >= 1 ? page : 1,
  };
};

const URL_KEYS: Record<keyof SaleFilters, string> = {
  search: 'q',
  status: 'status',
  payment: 'payment',
  sort: 'sort',
  page: 'page',
};

/** Sales list filters, kept in the URL so a filtered view survives reloads and can be shared. */
export const useSaleFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parse(searchParams), [searchParams]);

  const setFilters = useCallback(
    (patch: Partial<SaleFilters>) => {
      setSearchParams(
        (previous) => {
          const next = { ...parse(previous), ...patch };
          if (!('page' in patch)) next.page = 1;
          const params = new URLSearchParams();
          for (const key of Object.keys(URL_KEYS) as (keyof SaleFilters)[]) {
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

  const listParams: SaleListParams = useMemo(
    () => ({ ...filters, pageSize: SALE_PAGE_SIZE }),
    [filters],
  );

  return { filters, listParams, setFilters };
};
