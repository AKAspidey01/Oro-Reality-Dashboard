import { Link, useNavigate } from 'react-router';

import { Amount } from '@/components/data-display/Amount';
import { DataTable } from '@/components/data-display/DataTable';
import type { DataTableColumn } from '@/components/data-display/DataTable';
import { PATHS } from '@/constants/routes';
import { formatShortLocation, getCoverImage, PropertyPhoto } from '@/features/properties';
import { formatCompactCurrency, formatDate, formatPercent } from '@/utils/format';

import type { SaleSummary } from '../api/sales.api';
import { getNegotiation } from '../utils/sale-format';
import { PaymentBadge, SaleStatusBadge } from './SaleBadges';

const stop = (event: { stopPropagation: () => void }) => {
  event.stopPropagation();
};

const COLUMNS: readonly DataTableColumn<SaleSummary>[] = [
  {
    id: 'sale',
    header: 'Sale',
    className: 'min-w-32',
    cell: ({ sale }) => (
      <div>
        <Link
          to={PATHS.saleDetail(sale.id)}
          onClick={stop}
          className="rounded-sm font-semibold text-ink figures focus-ring hover:underline"
        >
          {sale.referenceId}
        </Link>
        <p className="text-sm whitespace-nowrap text-ink-muted figures">
          {formatDate(sale.saleDate)}
        </p>
      </div>
    ),
  },
  {
    id: 'property',
    header: 'Property',
    className: 'min-w-60',
    cell: ({ property }) =>
      property ? (
        <div className="flex items-center gap-3">
          <PropertyPhoto
            image={getCoverImage(property)}
            alt=""
            className="size-12 shrink-0 rounded-md"
          />
          <div className="min-w-0">
            <p className="line-clamp-1 font-semibold">{property.name}</p>
            <p className="line-clamp-1 text-sm text-ink-muted">{formatShortLocation(property)}</p>
          </div>
        </div>
      ) : (
        <span className="text-ink-muted">Deleted property</span>
      ),
  },
  {
    id: 'customer',
    header: 'Customer',
    className: 'min-w-36',
    cell: ({ customer }) =>
      customer ? (
        <Link
          to={PATHS.customerDetail(customer.id)}
          onClick={stop}
          className="rounded-sm text-ink focus-ring hover:underline"
        >
          {customer.fullName}
        </Link>
      ) : (
        <span className="text-ink-muted">Unknown customer</span>
      ),
  },
  {
    id: 'price',
    header: 'Final price',
    align: 'end',
    cell: ({ sale }) => {
      const { amount, percent } = getNegotiation(sale);
      return (
        <div className="flex flex-col items-end">
          <Amount value={sale.finalPrice} compact size="sm" />
          <span className="text-xs whitespace-nowrap text-ink-muted figures">
            {amount > 0
              ? `${formatCompactCurrency(amount)} off (${formatPercent(percent)})`
              : 'At asking price'}
          </span>
        </div>
      );
    },
  },
  {
    id: 'status',
    header: 'Status',
    cell: ({ sale }) => <SaleStatusBadge status={sale.status} />,
  },
  {
    id: 'payment',
    header: 'Payment',
    className: 'min-w-36',
    cell: ({ sale }) => (
      <div className="flex flex-col items-start gap-1">
        <PaymentBadge status={sale.paymentStatus} />
        {sale.status !== 'CANCELLED' && (
          <span className="text-xs text-ink-muted figures">
            {formatCompactCurrency(sale.amountPaid)} received
          </span>
        )}
      </div>
    ),
  },
];

export const SalesTable = ({ items }: { items: readonly SaleSummary[] }) => {
  const navigate = useNavigate();
  return (
    <div className="rounded-xl bg-surface shadow-panel">
      <DataTable
        caption="Sales"
        columns={COLUMNS}
        rows={items}
        getRowId={({ sale }) => sale.id}
        onRowClick={({ sale }) => {
          void navigate(PATHS.saleDetail(sale.id));
        }}
      />
    </div>
  );
};
