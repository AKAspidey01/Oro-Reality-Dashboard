import { Link, useNavigate } from 'react-router';

import { Avatar } from '@/components/common/Avatar';
import { Badge } from '@/components/common/Badge';
import { Amount } from '@/components/data-display/Amount';
import { DataTable } from '@/components/data-display/DataTable';
import type { DataTableColumn } from '@/components/data-display/DataTable';
import { PATHS } from '@/constants/routes';
import { formatDate } from '@/utils/format';

import type { CustomerSummary } from '../api/customers.api';

const COLUMNS: readonly DataTableColumn<CustomerSummary>[] = [
  {
    id: 'customer',
    header: 'Customer',
    className: 'min-w-56',
    cell: ({ customer }) => (
      <div className="flex items-center gap-3">
        <Avatar name={customer.fullName} size="md" />
        <div className="min-w-0">
          <Link
            to={PATHS.customerDetail(customer.id)}
            className="line-clamp-1 rounded-sm font-semibold text-ink focus-ring hover:underline"
            onClick={(event) => {
              event.stopPropagation();
            }}
          >
            {customer.fullName}
          </Link>
          <p className="text-sm text-ink-muted figures">{customer.referenceId}</p>
        </div>
      </div>
    ),
  },
  {
    id: 'contact',
    header: 'Contact',
    className: 'min-w-52',
    cell: ({ customer }) => (
      <div className="min-w-0">
        <p className="whitespace-nowrap figures">{customer.phone}</p>
        <p className="max-w-56 truncate text-sm text-ink-muted">{customer.email}</p>
      </div>
    ),
  },
  {
    id: 'city',
    header: 'City',
    className: 'hidden xl:table-cell',
    cell: ({ customer }) => <span className="text-ink-muted">{customer.city}</span>,
  },
  {
    id: 'properties',
    header: 'Properties bought',
    className: 'min-w-48',
    cell: ({ purchasedCount, inProgressCount, propertyNames }) => (
      <div className="flex flex-col items-start gap-1">
        {purchasedCount > 0 ? (
          <p className="line-clamp-1">
            <span className="font-semibold figures">{purchasedCount}</span>
            <span className="text-ink-muted"> · {propertyNames[0]}</span>
            {purchasedCount > 1 && (
              <span className="text-ink-muted"> and {purchasedCount - 1} more</span>
            )}
          </p>
        ) : (
          <p className="text-ink-muted">None yet</p>
        )}
        {inProgressCount > 0 && (
          <Badge tone="warning" dot>
            Sale in progress
          </Badge>
        )}
      </div>
    ),
  },
  {
    id: 'spent',
    header: 'Total spent',
    align: 'end',
    cell: ({ totalSpent }) =>
      totalSpent > 0 ? (
        <Amount value={totalSpent} compact size="sm" />
      ) : (
        <span className="text-ink-subtle">—</span>
      ),
  },
  {
    id: 'last',
    header: 'Last purchase',
    className: 'hidden lg:table-cell',
    cell: ({ lastPurchaseDate }) => (
      <span className="text-sm whitespace-nowrap text-ink-muted figures">
        {lastPurchaseDate ? formatDate(lastPurchaseDate) : '—'}
      </span>
    ),
  },
];

export const CustomerTable = ({ customers }: { customers: readonly CustomerSummary[] }) => {
  const navigate = useNavigate();

  return (
    <div className="rounded-xl bg-surface shadow-panel">
      <DataTable
        caption="Customers"
        columns={COLUMNS}
        rows={customers}
        getRowId={({ customer }) => customer.id}
        onRowClick={({ customer }) => {
          void navigate(PATHS.customerDetail(customer.id));
        }}
      />
    </div>
  );
};
