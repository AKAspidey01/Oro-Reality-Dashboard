import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router';

import { Avatar } from '@/components/common/Avatar';
import { PATHS } from '@/constants/routes';
import { formatCompactCurrency, formatNumber } from '@/utils/format';

import type { CustomerSummary } from '../api/customers.api';

const ACTION =
  'relative z-10 inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-surface-muted text-sm font-semibold text-ink focus-ring transition-colors duration-150 hover:bg-surface-sunken/70';

const CustomerCard = ({ summary }: { summary: CustomerSummary }) => {
  const { customer, purchasedCount, inProgressCount, totalSpent } = summary;

  return (
    <article className="group relative flex flex-col items-center rounded-xl bg-surface px-5 pt-6 pb-5 text-center shadow-panel transition-[box-shadow,transform] duration-300 ease-out-soft hover:-translate-y-0.5 hover:shadow-raised motion-reduce:hover:translate-y-0">
      {inProgressCount > 0 && (
        <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning">
          <span aria-hidden className="size-1.5 rounded-full bg-warning" />
          Buying
        </span>
      )}

      <Avatar name={customer.fullName} size="lg" />

      <h3 className="mt-3 w-full truncate text-md font-bold text-ink">
        {/* The whole card opens the profile; the actions below sit above this link. */}
        <Link
          to={PATHS.customerDetail(customer.id)}
          className="rounded-sm focus-ring after:absolute after:inset-0 after:rounded-xl"
        >
          {customer.fullName}
        </Link>
      </h3>
      <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-muted">
        <MapPin className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />
        <span className="truncate">{customer.city}</span>
      </p>

      <dl className="mt-5 grid w-full grid-cols-2 divide-x divide-line rounded-lg bg-surface-muted/60 py-3">
        <div>
          <dt className="text-xs text-ink-muted">Purchased</dt>
          <dd className="mt-0.5 text-lg font-bold text-ink figures">
            {formatNumber(purchasedCount)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Total spent</dt>
          <dd className="mt-0.5 text-lg font-bold text-ink figures">
            {totalSpent > 0 ? formatCompactCurrency(totalSpent) : '—'}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex w-full gap-2">
        <a href={`tel:${customer.phone.replace(/\s/g, '')}`} className={ACTION}>
          <Phone className="size-4" strokeWidth={2} aria-hidden />
          Call
          <span className="sr-only"> {customer.fullName}</span>
        </a>
        <a href={`mailto:${customer.email}`} className={ACTION}>
          <Mail className="size-4" strokeWidth={2} aria-hidden />
          Email
          <span className="sr-only"> {customer.fullName}</span>
        </a>
      </div>
    </article>
  );
};

/** Contact-card grid: who they are, what they've bought, one tap to reach them. */
export const CustomerCards = ({ customers }: { customers: readonly CustomerSummary[] }) => (
  <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-5 2xl:grid-cols-5">
    {customers.map((summary) => (
      <li key={summary.customer.id}>
        <CustomerCard summary={summary} />
      </li>
    ))}
  </ul>
);
