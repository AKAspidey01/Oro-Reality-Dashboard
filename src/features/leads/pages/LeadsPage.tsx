import { Globe, Plus, SearchX, UserRoundSearch } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { Pagination } from '@/components/data-display/Pagination';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { PageHeader } from '@/components/layout/PageHeader';
import { FilterTabs } from '@/components/navigation/FilterTabs';
import type { FilterTab } from '@/components/navigation/FilterTabs';
import { PATHS } from '@/constants/routes';
import { usePropertyOptions } from '@/features/properties';
import type { Property } from '@/features/properties';
import { getErrorMessage } from '@/services/api/api-error';
import { cn } from '@/utils/cn';

import type { LeadListResult } from '../api/leads.api';
import { LeadActiveFilters } from '../components/LeadActiveFilters';
import { LeadFiltersDrawer } from '../components/LeadFiltersDrawer';
import { LeadFormDrawer } from '../components/LeadFormDrawer';
import { LeadTable } from '../components/LeadTable';
import { LeadToolbar } from '../components/LeadToolbar';
import { LEAD_STATUS_META, LEAD_STATUSES } from '../constants/lead-meta';
import { useLeadFilters } from '../hooks/useLeadFilters';
import { useLeads, useSimulateWebsiteInquiry } from '../hooks/useLeads';
import type { LeadStatus } from '../types/lead.types';

type StatusTab = LeadStatus | 'ALL';

const buildTabs = (counts: LeadListResult['statusCounts'] | undefined): FilterTab<StatusTab>[] => [
  { value: 'ALL', label: 'All', count: counts?.ALL },
  ...LEAD_STATUSES.map((status) => ({
    value: status,
    label: LEAD_STATUS_META[status].label,
    count: counts?.[status],
  })),
];

const TableSkeleton = () => (
  <div className="rounded-xl bg-surface p-6 shadow-panel">
    {Array.from({ length: 6 }, (_, index) => (
      <div key={index} className="flex items-center gap-4 border-t border-line py-4 first:border-0">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-10 w-48 rounded-md" />
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="ml-auto h-4 w-28" />
      </div>
    ))}
  </div>
);

export const LeadsPage = () => {
  const navigate = useNavigate();
  const { filters, listParams, setFilters, clearRefinements, refinementCount } = useLeadFilters();
  const leads = useLeads(listParams);
  const properties = usePropertyOptions();
  const simulateInquiry = useSimulateWebsiteInquiry();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const propertyMap = useMemo(
    () =>
      new Map<string, Property>((properties.data ?? []).map((property) => [property.id, property])),
    [properties.data],
  );
  const isFiltered = refinementCount > 0 || filters.search !== '' || filters.status !== null;
  const result = leads.data;

  const renderResults = () => {
    if (leads.isPending) return <TableSkeleton />;

    if (leads.isError) {
      return (
        <Panel>
          <ErrorState
            title="Leads didn’t load"
            description={getErrorMessage(leads.error)}
            action={
              <Button variant="secondary" onClick={() => void leads.refetch()}>
                Try again
              </Button>
            }
          />
        </Panel>
      );
    }

    if (leads.data.items.length === 0) {
      return (
        <Panel>
          {isFiltered ? (
            <EmptyState
              icon={SearchX}
              title="No leads match"
              description="Try a different search or remove some filters."
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    clearRefinements();
                    setFilters({ search: '', status: null });
                  }}
                >
                  Clear search and filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={UserRoundSearch}
              title="No leads yet"
              description="Website inquiries appear here automatically. You can also add leads who call or walk in."
              action={
                <Button
                  leadingIcon={Plus}
                  onClick={() => {
                    setFormOpen(true);
                  }}
                >
                  Add lead
                </Button>
              }
            />
          )}
        </Panel>
      );
    }

    return <LeadTable leads={leads.data.items} properties={propertyMap} />;
  };

  return (
    <>
      <PageHeader
        title="Leads"
        description="Potential buyers from website inquiries and your own contacts."
        actions={
          <>
            <Button
              variant="secondary"
              leadingIcon={Globe}
              loading={simulateInquiry.isPending}
              title="Demo: sends a sample inquiry through the website contact form, as a real buyer would."
              onClick={() => {
                simulateInquiry.mutate(undefined, {
                  onSuccess: ({ lead }) => {
                    void navigate(PATHS.leadDetail(lead.id));
                  },
                });
              }}
            >
              Simulate website inquiry
            </Button>
            <Button
              leadingIcon={Plus}
              onClick={() => {
                setFormOpen(true);
              }}
            >
              Add lead
            </Button>
          </>
        }
      />

      <div className="mb-5 flex flex-col gap-4">
        <LeadToolbar
          filters={filters}
          refinementCount={refinementCount}
          onChange={setFilters}
          onOpenFilters={() => {
            setFiltersOpen(true);
          }}
        />
        <FilterTabs
          label="Lead status"
          tabs={buildTabs(result?.statusCounts)}
          value={filters.status ?? 'ALL'}
          onChange={(value) => {
            setFilters({ status: value === 'ALL' ? null : value });
          }}
        />
        <LeadActiveFilters
          filters={filters}
          properties={propertyMap}
          onRemove={setFilters}
          onClearAll={clearRefinements}
        />
      </div>

      <div
        className={cn('transition-opacity duration-150', leads.isPlaceholderData && 'opacity-60')}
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
            itemLabel={result.total === 1 ? 'lead' : 'leads'}
            onPageChange={(page) => {
              setFilters({ page });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      )}

      <LeadFiltersDrawer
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
      <LeadFormDrawer
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
        }}
        onCreated={(lead) => {
          void navigate(PATHS.leadDetail(lead.id));
        }}
      />
    </>
  );
};
