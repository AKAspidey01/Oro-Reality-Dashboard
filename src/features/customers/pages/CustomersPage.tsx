import { Plus, SearchX, UsersRound } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { Pagination } from '@/components/data-display/Pagination';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { PageHeader } from '@/components/layout/PageHeader';
import { PATHS } from '@/constants/routes';
import { STORAGE_KEYS } from '@/constants/storage-keys';
import { getErrorMessage } from '@/services/api/api-error';
import { cn } from '@/utils/cn';

import { CustomerCards } from '../components/CustomerCards';
import { CustomerFormDrawer } from '../components/CustomerFormDrawer';
import { CustomerTable } from '../components/CustomerTable';
import { CustomerToolbar } from '../components/CustomerToolbar';
import type { CustomerView } from '../components/CustomerToolbar';
import { useCustomerFilters } from '../hooks/useCustomerFilters';
import { useCustomers } from '../hooks/useCustomers';

const TableSkeleton = () => (
  <div className="flex flex-col gap-4 rounded-xl bg-surface p-6 shadow-panel">
    {Array.from({ length: 6 }, (_, index) => (
      <div key={index} className="flex items-center gap-4">
        <Skeleton className="size-10 rounded-full" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="ml-auto h-4 w-24" />
      </div>
    ))}
  </div>
);

const readView = (): CustomerView =>
  localStorage.getItem(STORAGE_KEYS.customersView) === 'table' ? 'table' : 'cards';

const CardsSkeleton = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-5">
    {Array.from({ length: 8 }, (_, index) => (
      <Skeleton key={index} className="h-64 rounded-xl" />
    ))}
  </div>
);

export const CustomersPage = () => {
  const [view, setView] = useState<CustomerView>(readView);
  const changeView = (next: CustomerView) => {
    setView(next);
    localStorage.setItem(STORAGE_KEYS.customersView, next);
  };
  const navigate = useNavigate();
  const { filters, listParams, setFilters, isFiltered } = useCustomerFilters();
  const customers = useCustomers(listParams);
  const [adding, setAdding] = useState(false);

  const renderResults = () => {
    if (customers.isPending) return view === 'cards' ? <CardsSkeleton /> : <TableSkeleton />;

    if (customers.isError) {
      return (
        <Panel>
          <ErrorState
            title="Customers didn’t load"
            description={getErrorMessage(customers.error)}
            action={
              <Button variant="secondary" onClick={() => void customers.refetch()}>
                Try again
              </Button>
            }
          />
        </Panel>
      );
    }

    if (customers.data.items.length === 0) {
      return (
        <Panel>
          {isFiltered ? (
            <EmptyState
              icon={SearchX}
              title="No customers match"
              description="Try a different search or clear the filters."
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setFilters({ search: '', city: null, purchase: 'ALL' });
                  }}
                >
                  Clear search and filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={UsersRound}
              title="Add your first customer"
              description="Customers are buyers. Record their purchase from Sales once they’re added."
              action={
                <Button
                  leadingIcon={Plus}
                  onClick={() => {
                    setAdding(true);
                  }}
                >
                  Add customer
                </Button>
              }
            />
          )}
        </Panel>
      );
    }

    return (
      <div key={view} className="motion-safe:animate-settle-in">
        {view === 'cards' ? (
          <CustomerCards customers={customers.data.items} />
        ) : (
          <CustomerTable customers={customers.data.items} />
        )}
      </div>
    );
  };

  return (
    <>
      <PageHeader
        title="Customers"
        description="Buyers, their contact details and everything they’ve purchased."
        actions={
          <Button
            leadingIcon={Plus}
            onClick={() => {
              setAdding(true);
            }}
          >
            Add customer
          </Button>
        }
      />

      <div className="mb-5 flex flex-col gap-4">
        <CustomerToolbar
          filters={filters}
          onChange={setFilters}
          view={view}
          onViewChange={changeView}
        />
      </div>

      <div
        className={cn(
          'transition-opacity duration-150',
          customers.isPlaceholderData && 'opacity-60',
        )}
      >
        {renderResults()}
      </div>

      {customers.data && customers.data.items.length > 0 && (
        <div className="mt-6">
          <Pagination
            page={customers.data.page}
            pageCount={customers.data.pageCount}
            pageSize={customers.data.pageSize}
            total={customers.data.total}
            itemLabel={customers.data.total === 1 ? 'customer' : 'customers'}
            onPageChange={(page) => {
              setFilters({ page });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      )}

      <CustomerFormDrawer
        open={adding}
        onClose={() => {
          setAdding(false);
        }}
        onSaved={(customer) => {
          void navigate(PATHS.customerDetail(customer.id));
        }}
      />
    </>
  );
};
