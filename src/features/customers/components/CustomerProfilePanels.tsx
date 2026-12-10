import { Mail, MapPin, MessageCircle, Phone, Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { Badge } from '@/components/common/Badge';
import { BUTTON_BASE, BUTTON_SIZES, BUTTON_VARIANTS } from '@/components/common/button-styles';
import { Panel } from '@/components/common/Panel';
import { Amount } from '@/components/data-display/Amount';
import { DataTable } from '@/components/data-display/DataTable';
import type { DataTableColumn } from '@/components/data-display/DataTable';
import { EmptyState } from '@/components/feedback/EmptyState';
import { PATHS } from '@/constants/routes';
import type { Lead } from '@/features/leads';
import { LEAD_SOURCE_META, LEAD_STATUS_META } from '@/features/leads';
import {
  formatPropertyKind,
  formatShortLocation,
  getCoverImage,
  PropertyPhoto,
} from '@/features/properties';
import { PAYMENT_STATUS_META, SALE_STATUS_META } from '@/features/sales';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDate, formatDateTime, formatNumber } from '@/utils/format';

import type { CustomerProfile, CustomerPurchase } from '../api/customers.api';
import type { Customer } from '../types/customer.types';

const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
const whatsappHref = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '')}`;

const Detail = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-0.5">
    <dt className="text-sm text-ink-muted">{label}</dt>
    <dd className="text-base font-semibold text-ink figures">{children}</dd>
  </div>
);

const ContactRow = ({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Phone;
  label: string;
  children: ReactNode;
}) => (
  <div className="flex items-start gap-3">
    <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-ink-muted shadow-[inset_0_0_0_1px_var(--line)]">
      <Icon className="size-4" strokeWidth={1.75} aria-hidden />
    </span>
    <div className="min-w-0">
      <p className="text-sm text-ink-muted">{label}</p>
      <div className="text-base font-semibold break-words text-ink">{children}</div>
    </div>
  </div>
);

const linkClass = 'rounded-sm text-ink focus-ring hover:text-accent hover:underline';

export const CustomerContactPanel = ({ customer }: { customer: Customer }) => (
  <Panel title="Contact">
    <div className="grid gap-5 sm:grid-cols-2">
      <ContactRow icon={Phone} label="Mobile">
        <a href={telHref(customer.phone)} className={cn(linkClass, 'figures')}>
          {customer.phone}
        </a>
        <a
          href={whatsappHref(customer.phone)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-success focus-ring hover:underline"
        >
          <MessageCircle className="size-3.5" strokeWidth={2} aria-hidden />
          WhatsApp
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </ContactRow>
      <ContactRow icon={Phone} label="Alternate number">
        {customer.alternatePhone ? (
          <a href={telHref(customer.alternatePhone)} className={cn(linkClass, 'figures')}>
            {customer.alternatePhone}
          </a>
        ) : (
          <span className="font-normal text-ink-muted">Not provided</span>
        )}
      </ContactRow>
      <ContactRow icon={Mail} label="Email">
        <a href={`mailto:${customer.email}`} className={linkClass}>
          {customer.email}
        </a>
      </ContactRow>
      <ContactRow icon={MapPin} label="Address">
        <address className="not-italic">
          {customer.address}
          <br />
          {customer.city}, {customer.state} {customer.pinCode}
        </address>
      </ContactRow>
    </div>
  </Panel>
);

/** Completed purchases as property cards. */
export const PurchasedPropertiesPanel = ({
  purchases,
  customerId,
}: {
  purchases: readonly CustomerPurchase[];
  customerId: string;
}) => {
  const completed = purchases.filter(({ sale }) => sale.status === 'COMPLETED');

  return (
    <Panel
      title="Purchased properties"
      description={
        completed.length > 0
          ? `${formatNumber(completed.length)} ${completed.length === 1 ? 'property' : 'properties'} bought`
          : undefined
      }
    >
      {completed.length === 0 ? (
        <EmptyState
          icon={Plus}
          title="No completed purchases yet"
          description="Record a sale for this customer when they buy a property."
          action={
            <Link
              to={PATHS.saleCreate({ customerId })}
              className={cn(BUTTON_BASE, BUTTON_VARIANTS.secondary, BUTTON_SIZES.md)}
            >
              Record purchase
            </Link>
          }
          className="py-8"
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {completed.map(({ sale, property }) => (
            <li
              key={sale.id}
              className="flex flex-col rounded-lg bg-surface-muted p-2 shadow-[inset_0_0_0_1px_var(--line)]"
            >
              <PropertyPhoto
                image={property ? getCoverImage(property) : null}
                alt=""
                className="aspect-[16/10] rounded-md"
              />
              <div className="flex flex-1 flex-col px-2 pt-3 pb-1.5">
                {property ? (
                  <Link
                    to={PATHS.propertyDetail(property.id)}
                    className="line-clamp-1 rounded-sm text-base font-bold text-ink focus-ring hover:underline"
                  >
                    {property.name}
                  </Link>
                ) : (
                  <p className="text-base font-bold text-ink-muted">Property no longer listed</p>
                )}
                {property && (
                  <p className="mt-0.5 line-clamp-1 text-sm text-ink-muted">
                    {formatPropertyKind(property)} in {formatShortLocation(property)}
                  </p>
                )}
                <div className="mt-3 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs text-ink-muted">Price paid</p>
                    <Amount value={sale.finalPrice} compact size="md" />
                  </div>
                  <Link
                    to={PATHS.saleDetail(sale.id)}
                    className="rounded-sm pb-0.5 text-right text-sm font-semibold text-accent focus-ring hover:underline"
                  >
                    {formatDate(sale.saleDate)}
                    <span className="block text-xs font-medium text-ink-muted figures">
                      {sale.referenceId}
                    </span>
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
};

const HISTORY_COLUMNS: readonly DataTableColumn<CustomerPurchase>[] = [
  {
    id: 'sale',
    header: 'Sale',
    cell: ({ sale }) => (
      <Link
        to={PATHS.saleDetail(sale.id)}
        className="rounded-sm font-semibold whitespace-nowrap text-ink figures focus-ring hover:underline"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        {sale.referenceId}
      </Link>
    ),
  },
  {
    id: 'property',
    header: 'Property',
    className: 'min-w-44',
    cell: ({ property }) => (
      <span className="line-clamp-1">{property?.name ?? 'Property no longer listed'}</span>
    ),
  },
  {
    id: 'date',
    header: 'Date',
    cell: ({ sale }) => (
      <span className="text-sm whitespace-nowrap text-ink-muted figures">
        {formatDate(sale.saleDate)}
      </span>
    ),
  },
  {
    id: 'price',
    header: 'Final price',
    align: 'end',
    cell: ({ sale }) => <Amount value={sale.finalPrice} compact size="sm" />,
  },
  {
    id: 'status',
    header: 'Status',
    cell: ({ sale }) => (
      <div className="flex flex-col items-start gap-1">
        <Badge tone={SALE_STATUS_META[sale.status].tone} dot>
          {SALE_STATUS_META[sale.status].label}
        </Badge>
        {sale.status !== 'CANCELLED' && (
          <Badge tone={PAYMENT_STATUS_META[sale.paymentStatus].tone}>
            {PAYMENT_STATUS_META[sale.paymentStatus].label}
          </Badge>
        )}
      </div>
    ),
  },
];

/** Every sale for the customer: completed, in progress and cancelled. */
export const PurchaseHistoryPanel = ({
  purchases,
  onOpenSale,
}: {
  purchases: readonly CustomerPurchase[];
  onOpenSale: (saleId: string) => void;
}) => (
  <Panel title="Purchase history" bodyClassName="px-0 pb-2 sm:px-0">
    {purchases.length === 0 ? (
      <p className="px-6 pb-4 text-base text-ink-muted">No sales recorded for this customer.</p>
    ) : (
      <DataTable
        caption="Purchase history"
        columns={HISTORY_COLUMNS}
        rows={purchases}
        getRowId={({ sale }) => sale.id}
        onRowClick={({ sale }) => {
          onOpenSale(sale.id);
        }}
      />
    )}
  </Panel>
);

export const CustomerSummaryPanel = ({ profile }: { profile: CustomerProfile }) => {
  const { summary, purchases } = profile;
  const outstanding = purchases
    .filter(({ sale }) => sale.status !== 'CANCELLED')
    .reduce((sum, { sale }) => sum + (sale.finalPrice - sale.amountPaid), 0);

  return (
    <Panel>
      <p className="text-sm font-semibold text-ink-muted">Total spent</p>
      <Amount value={summary.totalSpent} size="xl" className="mt-2" />
      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4">
        <Detail label="Properties bought">{formatNumber(summary.purchasedCount)}</Detail>
        <Detail label="In progress">{formatNumber(summary.inProgressCount)}</Detail>
        <Detail label="Last purchase">
          {summary.lastPurchaseDate ? formatDate(summary.lastPurchaseDate) : 'None yet'}
        </Detail>
        <Detail label="Balance due">
          {outstanding > 0 ? formatCurrency(outstanding) : 'Nothing due'}
        </Detail>
      </dl>
    </Panel>
  );
};

export const LeadOriginPanel = ({ lead }: { lead: Lead | null }) => (
  <Panel title="Lead origin">
    {lead ? (
      <div className="flex flex-col gap-3">
        <Link
          to={PATHS.leadDetail(lead.id)}
          className="w-fit rounded-sm text-base font-semibold text-accent focus-ring hover:underline"
        >
          {lead.fullName}
          <span className="ml-1.5 text-sm font-medium text-ink-muted figures">
            {lead.referenceId}
          </span>
        </Link>
        <div className="flex flex-wrap gap-2">
          <Badge tone={LEAD_SOURCE_META[lead.source].tone}>
            {LEAD_SOURCE_META[lead.source].label}
          </Badge>
          <Badge tone={LEAD_STATUS_META[lead.status].tone} dot>
            {LEAD_STATUS_META[lead.status].label}
          </Badge>
        </div>
        <p className="text-sm text-ink-muted">First inquiry on {formatDate(lead.createdAt)}.</p>
      </div>
    ) : (
      <p className="text-base text-ink-muted">
        Added directly as a customer, not converted from a lead.
      </p>
    )}
  </Panel>
);

export const CustomerRecordPanel = ({ customer }: { customer: Customer }) => (
  <Panel title="Record">
    <dl className="grid gap-4">
      <Detail label="Reference">{customer.referenceId}</Detail>
      <Detail label="Customer since">{formatDate(customer.createdAt)}</Detail>
      <Detail label="Last updated">{formatDateTime(customer.updatedAt)}</Detail>
    </dl>
  </Panel>
);

export const CustomerNotesPanel = ({ notes }: { notes: string }) => (
  <Panel title="Internal notes" description="Only your team sees these.">
    {notes ? (
      <p className="max-w-[70ch] text-base leading-relaxed whitespace-pre-line text-ink">{notes}</p>
    ) : (
      <p className="text-base text-ink-muted">No notes yet. Add them by editing the customer.</p>
    )}
  </Panel>
);
