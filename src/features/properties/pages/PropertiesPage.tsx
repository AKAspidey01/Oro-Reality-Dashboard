import { Building2, Plus, SearchX } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/common/Button';
import { BUTTON_BASE, BUTTON_SIZES, BUTTON_VARIANTS } from '@/components/common/button-styles';
import { Panel } from '@/components/common/Panel';
import { Pagination } from '@/components/data-display/Pagination';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { PageHeader } from '@/components/layout/PageHeader';
import { FilterTabs } from '@/components/navigation/FilterTabs';
import type { FilterTab } from '@/components/navigation/FilterTabs';
import { ROUTE_PATHS } from '@/constants/routes';
import { getErrorMessage } from '@/services/api/api-error';
import { cn } from '@/utils/cn';

import { ActiveFilters } from '../components/ActiveFilters';
import { PropertyCard } from '../components/PropertyCard';
import { PropertyFiltersDrawer } from '../components/PropertyFiltersDrawer';
import { PropertyTable } from '../components/PropertyTable';
import { PropertyToolbar } from '../components/PropertyToolbar';
import { AVAILABILITY_META, AVAILABILITY_STATUSES } from '../constants/property-status';
import { useProperties } from '../hooks/useProperties';
import { usePropertyFilters } from '../hooks/usePropertyFilters';
import type { AvailabilityStatus, PropertyListResult } from '../types/property.types';

type AvailabilityTab = AvailabilityStatus | 'ALL';

const buildTabs = (
  counts: PropertyListResult['availabilityCounts'] | undefined,
): FilterTab<AvailabilityTab>[] => [
  { value: 'ALL', label: 'All', count: counts?.ALL },
  ...AVAILABILITY_STATUSES.map((status) => ({
    value: status,
    label: AVAILABILITY_META[status].label,
    count: counts?.[status],
  })),
];

const AddPropertyLink = ({ variant = 'primary' }: { variant?: 'primary' | 'secondary' }) => (
  <Link
    to={ROUTE_PATHS.propertyCreate}
    className={cn(BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES.md)}
  >
    <Plus className="size-4" strokeWidth={2.25} aria-hidden />
    Add property
  </Link>
);

const GridSkeleton = () => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
    {Array.from({ length: 6 }, (_, index) => (
      <div key={index} className="rounded-xl bg-surface p-2 shadow-panel">
        <Skeleton className="aspect-[4/3] rounded-lg" />
        <div className="space-y-2.5 px-2.5 pt-4 pb-3">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="mt-5 h-6 w-24" />
        </div>
      </div>
    ))}
  </div>
);

export const PropertiesPage = () => {
  const { filters, listParams, setFilters, clearRefinements, refinementCount } =
    usePropertyFilters();
  const properties = useProperties(listParams);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const result = properties.data;
  const hasAnyProperty =
    (result?.availabilityCounts.ALL ?? 0) > 0 || refinementCount > 0 || filters.search !== '';
  const isFiltered = refinementCount > 0 || filters.search !== '' || filters.availability !== null;

  const renderResults = () => {
    if (properties.isPending) return <GridSkeleton />;

    if (properties.isError) {
      return (
        <Panel>
          <ErrorState
            title="Properties didn’t load"
            description={getErrorMessage(properties.error)}
            action={
              <Button variant="secondary" onClick={() => void properties.refetch()}>
                Try again
              </Button>
            }
          />
        </Panel>
      );
    }

    if (properties.data.items.length === 0) {
      return (
        <Panel>
          {isFiltered ? (
            <EmptyState
              icon={SearchX}
              title="No properties match"
              description="Try a different search or remove some filters."
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    clearRefinements();
                    setFilters({ search: '', availability: null });
                  }}
                >
                  Clear search and filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={Building2}
              title="Add your first property"
              description="Properties start as drafts. Publish them when they’re ready for the website."
              action={<AddPropertyLink />}
            />
          )}
        </Panel>
      );
    }

    return filters.view === 'table' ? (
      <PropertyTable properties={properties.data.items} />
    ) : (
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {properties.data.items.map((property) => (
          <li key={property.id} className="flex">
            <div className="w-full">
              <PropertyCard property={property} />
            </div>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <>
      <PageHeader
        title="Properties"
        description="Listings, availability and what’s live on the website."
        actions={<AddPropertyLink />}
      />

      {hasAnyProperty && (
        <div className="mb-5 flex flex-col gap-4">
          <PropertyToolbar
            filters={filters}
            refinementCount={refinementCount}
            onChange={setFilters}
            onOpenFilters={() => {
              setFiltersOpen(true);
            }}
          />
          <FilterTabs
            label="Availability"
            tabs={buildTabs(result?.availabilityCounts)}
            value={filters.availability ?? 'ALL'}
            onChange={(value) => {
              setFilters({ availability: value === 'ALL' ? null : value });
            }}
          />
          <ActiveFilters filters={filters} onRemove={setFilters} onClearAll={clearRefinements} />
        </div>
      )}

      <div
        className={cn(
          'transition-opacity duration-150',
          properties.isPlaceholderData && 'opacity-60',
        )}
      >
        {renderResults()}
      </div>

      {result && result.items.length > 0 && (
        <div className="mt-6">
          <Pagination
            page={result.page}
            pageCount={result.pageCount}
            pageSize={result.pageSize}
            total={result.total}
            itemLabel={result.total === 1 ? 'property' : 'properties'}
            onPageChange={(page) => {
              setFilters({ page });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      )}

      <PropertyFiltersDrawer
        open={filtersOpen}
        onClose={() => {
          setFiltersOpen(false);
        }}
        filters={filters}
        onApply={(refinements) => {
          setFilters(refinements);
          setFiltersOpen(false);
        }}
      />
    </>
  );
};
