import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  IndianRupee,
  UserRoundSearch,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router';

import { ROUTE_PATHS } from '@/constants/routes';
import { cn } from '@/utils/cn';
import { formatCompactCurrency, formatNumber, formatPercent } from '@/utils/format';

import type { DashboardOverview, KpiFigure } from '../api/dashboard.api';

type Trend = 'up' | 'down' | 'flat';

const trendOf = (figure: KpiFigure): Trend =>
  figure.current > figure.previous ? 'up' : figure.current < figure.previous ? 'down' : 'flat';

/** Percentage change when there is a base to compare with; otherwise the absolute change. */
const changeLabel = (figure: KpiFigure, money: boolean) => {
  const diff = figure.current - figure.previous;
  const sign = diff > 0 ? '+' : diff < 0 ? '−' : '';
  if (money) {
    return figure.previous > 0
      ? `${sign}${formatPercent(Math.abs(diff) / figure.previous)}`
      : `${sign}${formatCompactCurrency(Math.abs(diff))}`;
  }
  return `${sign}${formatNumber(Math.abs(diff))}`;
};

const CHIP: Record<Trend, string> = {
  up: 'bg-positive-chip text-positive-chip-ink',
  down: 'bg-danger-soft text-danger',
  flat: 'bg-surface-muted text-ink-muted',
};

export const TrendChip = ({ figure, money = false }: { figure: KpiFigure; money?: boolean }) => {
  const trend = trendOf(figure);
  const Icon = trend === 'down' ? ArrowDownRight : ArrowUpRight;
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-0.5 rounded-full py-0.5 pr-2 pl-1.5 text-xs font-bold whitespace-nowrap figures',
        CHIP[trend],
      )}
    >
      {trend !== 'flat' && <Icon className="size-3.5" strokeWidth={2.5} aria-hidden />}
      {trend === 'flat' ? 'No change' : changeLabel(figure, money)}
    </span>
  );
};

interface KpiCardProps {
  label: string;
  icon: LucideIcon;
  value: string;
  figure: KpiFigure;
  /** Describes `current`, e.g. "sold this month". */
  caption: string;
  money?: boolean;
  to: string;
}

const KpiCard = ({ label, icon: Icon, value, figure, caption, money, to }: KpiCardProps) => (
  <section
    aria-label={label}
    className="flex min-w-0 flex-col rounded-xl bg-surface p-5 shadow-panel"
  >
    <div className="flex items-start justify-between gap-3">
      <h2 className="text-base font-semibold text-ink-muted">{label}</h2>
      <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-ink">
        <Icon className="size-4" strokeWidth={2} aria-hidden />
      </span>
    </div>
    <p className="mt-5 text-[2rem] leading-none font-bold tracking-tight text-ink figures">
      {value}
    </p>
    <div className="mt-5 flex items-center justify-between gap-2">
      <p className="flex min-w-0 items-center gap-1.5 text-xs text-ink-muted">
        <TrendChip figure={figure} money={money} />
        <span className="truncate">{caption}</span>
      </p>
      <Link
        to={to}
        className="inline-flex shrink-0 items-center gap-0.5 rounded-full text-xs font-semibold text-ink-muted focus-ring transition-colors hover:text-ink"
      >
        Details
        <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden />
      </Link>
    </div>
  </section>
);

/** Four headline figures, each compared with the previous period. */
export const KpiCards = ({ kpis }: { kpis: DashboardOverview['kpis'] }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-5">
    <KpiCard
      label="Total revenue"
      icon={IndianRupee}
      value={formatCompactCurrency(kpis.revenue.value)}
      figure={kpis.revenue}
      caption="vs prior 30 days"
      money
      to={ROUTE_PATHS.sales}
    />
    <KpiCard
      label="Properties sold"
      icon={Building2}
      value={formatNumber(kpis.sold.value)}
      figure={kpis.sold}
      caption={`${formatNumber(kpis.sold.current)} in 30 days`}
      to={`${ROUTE_PATHS.properties}?availability=SOLD`}
    />
    <KpiCard
      label="Open leads"
      icon={UserRoundSearch}
      value={formatNumber(kpis.activeLeads.value)}
      figure={kpis.activeLeads}
      caption={`${formatNumber(kpis.activeLeads.current)} new this week`}
      to={ROUTE_PATHS.leads}
    />
    <KpiCard
      label="Customers"
      icon={Users}
      value={formatNumber(kpis.customers.value)}
      figure={kpis.customers}
      caption={`${formatNumber(kpis.customers.current)} new in 30 days`}
      to={ROUTE_PATHS.customers}
    />
  </div>
);
