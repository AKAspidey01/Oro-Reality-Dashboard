import { Handshake, Plus, SearchX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/common/Button';
import { BUTTON_BASE, BUTTON_SIZES, BUTTON_VARIANTS } from '@/components/common/button-styles';
import { Panel } from '@/components/common/Panel';
import { Pagination } from '@/components/data-display/Pagination';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { SearchInput } from '@/components/forms/SearchInput';
import { Select } from '@/components/forms/Select';
import { PageHeader } from '@/components/layout/PageHeader';
import { FilterTabs } from '@/components/navigation/FilterTabs';
import type { FilterTab } from '@/components/navigation/FilterTabs';
import { PATHS } from '@/constants/routes';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { getErrorMessage } from '@/services/api/api-error';
import { cn } from '@/utils/cn';

import type { SaleListResult, SaleSort } from '../api/sales.api';
import { SalesSummary } from '../components/SalesSummary';
import { SalesTable } from '../components/SalesTable';
import {
  PAYMENT_STATUSES,
  PAYMENT_STATUS_META,
  SALE_STATUSES,
  SALE_STATUS_META,
} from '../constants/sale-meta';
import { useSaleFilters } from '../hooks/useSaleFilters';
import { useSales } from '../hooks/useSales';
import type { PaymentStatus, SaleStatus } from '../types/sale.types';

type StatusTab = SaleStatus | 'ALL';

const SORT_OPTIONS: { value: SaleSort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'price-asc', label: 'Price: low to high' },
];

const PAYMENT_OPTIONS = PAYMENT_STATUSES.map((status) => ({
  value: status,
  label: PAYMENT_STATUS_META[status].label,
}));

const buildTabs = (counts: SaleListResult['statusCounts'] | undefined): FilterTab<StatusTab>[] => [
  { value: 'ALL', label: 'All', count: counts?.ALL },
  ...SALE_STATUSES.map((status) => ({
    value: status,
    label: SALE_STATUS_META[status].label,
    count: counts?.[status],
  })),
];

const RecordSaleLink = () => (
  <Link
    to={PATHS.saleCreate()}
    className={cn(BUTTON_BASE, BUTTON_VARIANTS.primary, BUTTON_SIZES.md)}
  >
    <Plus className="size-4" strokeWidth={2.25} aria-hidden />
    Record sale
  </Link>
);

const TableSkeleton = () => (
  <div className="space-y-3 rounded-xl bg-surface p-6 shadow-panel">
    {Array.from({ length: 6 }, (_, index) => (
      <div key={index} className="flex items-center gap-4">
        <Skeleton className="size-12 rounded-md" />
        <Skeleton className="h-4 flex-1" />
        <Skeleton className="h-4 w-24" />
      </div>
    ))}
  </div>
);

export const SalesPage = () => {
  const { filters, listParams, setFilters } = useSaleFilters();
  const sales = useSales(listParams);
  const [search, setSearch] = useState(filters.search);
  const debouncedSearch = useDebouncedValue(search.trim());

  useEffect(() => {
    if (debouncedSearch !== filters.search) setFilters({ search: debouncedSearch });
  }, [debouncedSearch, filters.search, setFilters]);

  const result = sales.data;
  const isFiltered = filters.search !== '' || filters.status !== null || filters.payment !== null;

  const renderResults = () => {
    if (sales.isPending) return <TableSkeleton />;
    if (sales.isError) {
      return (
        <Panel>
          <ErrorState
            title="Sales didn’t load"
            description={getErrorMessage(sales.error)}
            action={
              <Button variant="secondary" onClick={() => void sales.refetch()}>
                Try again
              </Button>
            }
          />
        </Panel>
      );
    }
    if (sales.data.items.length === 0) {
      return (
        <Panel>
          {isFiltered ? (
            <EmptyState
              icon={SearchX}
              title="No sales match"
              description="Try a different search or clear the filters."
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearch('');
                    setFilters({ search: '', status: null, payment: null });
                  }}
                >
                  Clear search and filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={Handshake}
              title="Record your first sale"
              description="Recording a sale reserves or sells the property, links the customer and updates the calendar."
              action={<RecordSaleLink />}
            />
          )}
        </Panel>
      );
    }
    return <SalesTable items={sales.data.items} />;
  };

  return (
    <>
      <PageHeader
        title="Sales"
        description="Ongoing and completed property transactions."
        actions={<RecordSaleLink />}
      />

      <div className="flex flex-col gap-5">
        {result ? (
          <SalesSummary result={result} />
        ) : (
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-28 rounded-xl" />
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <SearchInput
            label="Search by reference, property, customer or city"
            placeholder="Search sales"
            value={search}
            onValueChange={setSearch}
            className="md:max-w-sm md:flex-1"
          />
          <div className="flex flex-wrap items-center gap-2 md:ml-auto">
            <Select
              aria-label="Filter by payment"
              controlSize="md"
              placeholder="Any payment status"
              options={PAYMENT_OPTIONS}
              value={filters.payment ?? ''}
              onChange={(event) => {
                setFilters({ payment: (event.target.value || null) as PaymentStatus | null });
              }}
              className="w-52 [&_select]:bg-surface"
            />
            <Select
              aria-label="Sort sales"
              controlSize="md"
              options={SORT_OPTIONS}
              value={filters.sort}
              onChange={(event) => {
                setFilters({ sort: event.target.value as SaleSort });
              }}
              className="w-48 [&_select]:bg-surface"
            />
          </div>
        </div>

        <FilterTabs
          label="Sale status"
          tabs={buildTabs(result?.statusCounts)}
          value={filters.status ?? 'ALL'}
          onChange={(value) => {
            setFilters({ status: value === 'ALL' ? null : value });
          }}
        />

        <div
          className={cn('transition-opacity duration-150', sales.isPlaceholderData && 'opacity-60')}
        >
          {renderResults()}
        </div>

        {result && result.items.length > 0 && (
          <Pagination
            page={result.page}
            pageCount={result.pageCount}
            pageSize={result.pageSize}
            total={result.total}
            itemLabel={result.total === 1 ? 'sale' : 'sales'}
            onPageChange={(page) => {
              setFilters({ page });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </div>
    </>
  );
};
