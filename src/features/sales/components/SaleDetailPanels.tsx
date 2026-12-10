import { CalendarCheck2, Mail, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { Badge } from '@/components/common/Badge';
import { Panel } from '@/components/common/Panel';
import { Amount } from '@/components/data-display/Amount';
import { PATHS } from '@/constants/routes';
import type { CalendarEvent } from '@/features/calendar';
import type { Customer } from '@/features/customers';
import { LEAD_STATUS_META } from '@/features/leads';
import type { Lead } from '@/features/leads';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDate, formatDateTime, formatPercent } from '@/utils/format';

import type { Sale } from '../types/sale.types';
import { getNegotiation, getPaidRatio } from '../utils/sale-format';
import { PaymentBadge } from './SaleBadges';

const LINK_CLASSES =
  'inline-flex items-center gap-1 rounded-sm text-sm font-semibold text-accent focus-ring hover:underline';

const Detail = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-0.5">
    <dt className="text-sm text-ink-muted">{label}</dt>
    <dd className="text-base font-semibold text-ink figures">{children}</dd>
  </div>
);

export const CustomerPanel = ({ customer }: { customer: Customer | null }) => (
  <Panel
    title="Customer"
    actions={
      customer && (
        <Link to={PATHS.customerDetail(customer.id)} className={LINK_CLASSES}>
          View profile
        </Link>
      )
    }
  >
    {customer ? (
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-md font-bold text-ink">{customer.fullName}</p>
          <p className="text-sm text-ink-muted figures">{customer.referenceId}</p>
        </div>
        <ul className="flex flex-col gap-1.5 text-sm text-ink">
          <li className="flex items-center gap-2">
            <Phone className="size-4 text-ink-subtle" strokeWidth={1.75} aria-hidden />
            <a
              href={`tel:${customer.phone.replace(/\s/g, '')}`}
              className="figures hover:underline"
            >
              {customer.phone}
            </a>
          </li>
          <li className="flex items-center gap-2">
            <Mail className="size-4 text-ink-subtle" strokeWidth={1.75} aria-hidden />
            <a href={`mailto:${customer.email}`} className="truncate hover:underline">
              {customer.email}
            </a>
          </li>
        </ul>
        <p className="text-sm text-ink-muted">
          {customer.address}, {customer.city}, {customer.state} {customer.pinCode}
        </p>
      </div>
    ) : (
      <p className="text-sm text-ink-muted">The customer record is no longer available.</p>
    )}
  </Panel>
);

export const LeadPanel = ({ lead }: { lead: Lead }) => (
  <Panel
    title="Related lead"
    actions={
      <Link to={PATHS.leadDetail(lead.id)} className={LINK_CLASSES}>
        View lead
      </Link>
    }
  >
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-base font-semibold text-ink">{lead.fullName}</p>
        <p className="text-sm text-ink-muted figures">
          {lead.referenceId}, {lead.source === 'WEBSITE' ? 'website inquiry' : 'added manually'}
        </p>
      </div>
      <Badge tone={LEAD_STATUS_META[lead.status].tone} dot>
        {LEAD_STATUS_META[lead.status].label}
      </Badge>
    </div>
  </Panel>
);

export const PricePanel = ({ sale }: { sale: Sale }) => {
  const { amount, percent } = getNegotiation(sale);
  return (
    <Panel>
      <p className="text-sm font-semibold text-ink-muted">Final selling price</p>
      <Amount value={sale.finalPrice} size="xl" className="mt-2" />
      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4">
        <Detail label="Asking price">{formatCurrency(sale.originalPrice)}</Detail>
        <Detail label="Negotiated">
          {amount > 0
            ? `${formatCurrency(amount)} (${formatPercent(percent)})`
            : amount < 0
              ? `${formatCurrency(-amount)} above`
              : 'None'}
        </Detail>
      </dl>
    </Panel>
  );
};

export const PaymentPanel = ({ sale }: { sale: Sale }) => {
  const ratio = getPaidRatio(sale);
  return (
    <Panel title="Payment" actions={<PaymentBadge status={sale.paymentStatus} />}>
      <div
        className="h-2 overflow-hidden rounded-full bg-surface-sunken"
        role="progressbar"
        aria-label="Amount received"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-500 ease-out-soft',
            ratio >= 1 ? 'bg-success' : 'bg-accent',
          )}
          style={{ width: `${String(ratio * 100)}%` }}
        />
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-4">
        <Detail label="Received">{formatCurrency(sale.amountPaid)}</Detail>
        <Detail label="Outstanding">
          {sale.status === 'CANCELLED'
            ? 'None'
            : formatCurrency(Math.max(0, sale.finalPrice - sale.amountPaid))}
        </Detail>
      </dl>
    </Panel>
  );
};

export const TransactionPanel = ({ sale }: { sale: Sale }) => (
  <Panel title="Transaction">
    <dl className="grid gap-4">
      <Detail label="Reference">{sale.transactionRef || 'Not recorded'}</Detail>
      <Detail label="Sale date">{formatDate(sale.saleDate)}</Detail>
      <Detail label="Recorded">{formatDateTime(sale.createdAt)}</Detail>
      {sale.completedAt && <Detail label="Completed">{formatDateTime(sale.completedAt)}</Detail>}
      {sale.cancelledAt && <Detail label="Cancelled">{formatDateTime(sale.cancelledAt)}</Detail>}
    </dl>
  </Panel>
);

export const CalendarPanel = ({ sale, event }: { sale: Sale; event: CalendarEvent | null }) => (
  <Panel title="Calendar">
    {event ? (
      <div className="flex items-start gap-3">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-ink-inverse">
          <CalendarCheck2 className="size-4" strokeWidth={2} aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-base font-semibold text-ink">{event.title}</p>
          <p className="text-sm text-ink-muted">
            {formatDate(event.date)}. Created automatically and kept in sync with this sale.
          </p>
          <Link
            to={PATHS.calendar({ date: event.date, eventId: event.id })}
            className={cn(LINK_CLASSES, 'mt-2')}
          >
            Open in calendar
          </Link>
        </div>
      </div>
    ) : (
      <p className="text-sm text-ink-muted">
        {sale.status === 'CANCELLED'
          ? 'Cancelled sales have no calendar entry.'
          : 'A “Property sold” event is added to the calendar when the sale is completed.'}
      </p>
    )}
  </Panel>
);
