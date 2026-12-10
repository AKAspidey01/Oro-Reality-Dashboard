import { ChevronRight, UserRoundSearch } from 'lucide-react';
import { Link } from 'react-router';

import { Avatar } from '@/components/common/Avatar';
import { Badge } from '@/components/common/Badge';
import { Panel } from '@/components/common/Panel';
import { Amount } from '@/components/data-display/Amount';
import { Skeleton } from '@/components/feedback/Skeleton';
import { LEAD_STATUS_META } from '@/constants/lead-meta';
import { PATHS } from '@/constants/routes';
import { SALE_STATUS_META } from '@/constants/sale-meta';
import { formatDate, formatRelative } from '@/utils/format';

import type { PropertyLeadSummary, PropertySaleSummary } from '../api/properties.api';

const ROW_LINK =
  'group -mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 focus-ring transition-colors hover:bg-surface-muted';

/** Sales recorded for this property — the sale history it is kept for. */
export const PropertySalePanel = ({ sales }: { sales: readonly PropertySaleSummary[] }) => (
  <Panel title={sales.length === 1 ? 'Sale' : 'Sales'} description="Recorded in Sales.">
    <ul className="flex flex-col divide-y divide-line">
      {sales.map((sale) => (
        <li key={sale.id} className="py-3 first:pt-0 last:pb-0">
          <div className="flex items-center justify-between gap-3">
            <Link
              to={PATHS.saleDetail(sale.id)}
              className="rounded-sm text-sm font-semibold text-accent figures focus-ring hover:underline"
            >
              {sale.referenceId}
            </Link>
            <Badge tone={SALE_STATUS_META[sale.status].tone} dot>
              {SALE_STATUS_META[sale.status].label}
            </Badge>
          </div>
          <div className="mt-2 flex items-end justify-between gap-3">
            <Amount value={sale.finalPrice} size="md" />
            <span className="pb-0.5 text-sm text-ink-muted figures">
              {formatDate(sale.saleDate)}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-ink-muted">
            Customer{' '}
            <Link
              to={PATHS.customerDetail(sale.customerId)}
              className="rounded-sm font-semibold text-ink focus-ring hover:underline"
            >
              {sale.customerName}
            </Link>
          </p>
        </li>
      ))}
    </ul>
  </Panel>
);

const MAX_LEADS = 6;

/** Buyers who asked about this property. */
export const PropertyLeadsPanel = ({
  leads,
  loading,
}: {
  leads: readonly PropertyLeadSummary[] | undefined;
  loading: boolean;
}) => (
  <Panel
    title="Interested leads"
    description={
      leads && leads.length > 0
        ? `${String(leads.length)} ${leads.length === 1 ? 'person has' : 'people have'} asked about this property.`
        : 'Buyers who ask about this property appear here.'
    }
  >
    {loading ? (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
      </div>
    ) : !leads || leads.length === 0 ? (
      <div className="flex items-center gap-3 rounded-lg bg-surface-muted px-4 py-3 text-sm text-ink-muted">
        <UserRoundSearch className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
        No leads yet. Website inquiries about this listing are linked here automatically.
      </div>
    ) : (
      <ul className="flex flex-col">
        {leads.slice(0, MAX_LEADS).map((lead) => (
          <li key={lead.id}>
            <Link to={PATHS.leadDetail(lead.id)} className={ROW_LINK}>
              <Avatar name={lead.fullName} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-semibold text-ink">
                  {lead.fullName}
                </span>
                <span className="block text-sm text-ink-muted figures">
                  {lead.referenceId}, {formatRelative(lead.createdAt)}
                </span>
              </span>
              <Badge tone={LEAD_STATUS_META[lead.status].tone}>
                {LEAD_STATUS_META[lead.status].label}
              </Badge>
              <ChevronRight
                className="size-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </li>
        ))}
        {leads.length > MAX_LEADS && (
          <li className="pt-2 text-sm text-ink-muted">
            And {leads.length - MAX_LEADS} more in Leads.
          </li>
        )}
      </ul>
    )}
  </Panel>
);
