import { useId, useState } from 'react';
import { Link } from 'react-router';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { Panel } from '@/components/common/Panel';
import { Amount } from '@/components/data-display/Amount';
import { PATHS, ROUTE_PATHS } from '@/constants/routes';
import {
  formatPropertyKind,
  formatShortLocation,
  getCoverImage,
  PropertyPhoto,
} from '@/features/properties';
import { cn } from '@/utils/cn';
import { formatNumber, formatPercent } from '@/utils/format';

import type { DashboardOverview, LeadTrendPoint } from '../api/dashboard.api';
import { AXIS_TICK, HATCH_STYLE, prefersReducedMotion } from './chart-styles';
import { ChartTooltipCard, HatchPattern, PanelLink, Segmented } from './dashboard-ui';

const share = (part: number, whole: number) => (whole === 0 ? 0 : part / whole);

/* ------------------------------------------------------------------ Top listings */

export const TopPropertiesPanel = ({
  properties,
}: {
  properties: DashboardOverview['topProperties'];
}) => (
  <Panel
    className="h-full"
    title="Top listings"
    description="Highest-value properties on the market"
    actions={<PanelLink to={ROUTE_PATHS.properties}>All</PanelLink>}
    bodyClassName="flex flex-col gap-2"
  >
    {properties.length === 0 && (
      <p className="py-8 text-center text-sm text-ink-muted">No properties on the market.</p>
    )}
    {properties.map((property) => (
      <Link
        key={property.id}
        to={PATHS.propertyDetail(property.id)}
        className="group flex items-center gap-3 rounded-lg bg-surface-muted p-2 pr-3.5 focus-ring transition-colors hover:bg-surface-sunken/60"
      >
        <PropertyPhoto
          image={getCoverImage(property)}
          alt=""
          className="size-14 shrink-0 rounded-md"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink">{property.name}</p>
          <p className="truncate text-sm text-ink-muted">
            {formatPropertyKind(property)}, {formatShortLocation(property)}
          </p>
        </div>
        <Amount value={property.pricing.price} compact size="md" />
      </Link>
    ))}
  </Panel>
);

/* ------------------------------------------------------------------ Inventory gauge */

interface Segment {
  key: string;
  label: string;
  value: number;
  fill: string;
  swatch: string;
  swatchStyle?: typeof HATCH_STYLE;
  to: string;
}

/** Half-donut part-to-whole of the portfolio; every segment is named and counted below. */
export const InventoryGauge = ({ properties }: { properties: DashboardOverview['properties'] }) => {
  const hatchId = `gauge-${useId().replace(/:/g, '')}`;
  const segments: Segment[] = [
    {
      key: 'market',
      label: 'On market',
      value: properties.AVAILABLE + properties.UNDER_NEGOTIATION,
      fill: 'var(--chart-highlight)',
      swatch: 'bg-chart-highlight',
      to: `${ROUTE_PATHS.properties}?availability=AVAILABLE`,
    },
    {
      key: 'reserved',
      label: 'Reserved',
      value: properties.RESERVED,
      fill: 'var(--chart-navy)',
      swatch: 'bg-chart-navy',
      to: `${ROUTE_PATHS.properties}?availability=RESERVED`,
    },
    {
      key: 'sold',
      label: 'Sold',
      value: properties.SOLD,
      fill: `url(#${hatchId})`,
      swatch: '',
      swatchStyle: HATCH_STYLE,
      to: `${ROUTE_PATHS.properties}?availability=SOLD`,
    },
  ];
  const visible = segments.filter((segment) => segment.value > 0);

  return (
    <Panel
      className="h-full"
      title="Portfolio status"
      description={`${formatNumber(properties.live)} live on the website`}
      actions={<PanelLink to={ROUTE_PATHS.properties}>All</PanelLink>}
      bodyClassName="flex flex-col"
    >
      <div
        className="relative mx-auto aspect-2/1 w-full max-w-72"
        role="img"
        aria-label={`Portfolio: ${segments.map((s) => `${s.label} ${String(s.value)}`).join(', ')}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <HatchPattern id={hatchId} />
            </defs>
            <Pie
              data={visible}
              dataKey="value"
              nameKey="label"
              startAngle={180}
              endAngle={0}
              cx="50%"
              cy="100%"
              innerRadius="132%"
              outerRadius="196%"
              paddingAngle={2}
              cornerRadius={8}
              stroke="none"
              isAnimationActive={!prefersReducedMotion()}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-x-0 bottom-0 text-center">
          <p className="text-[2.5rem] leading-none font-bold tracking-tight text-ink figures">
            {formatNumber(properties.total)}
          </p>
          <p className="mt-1 text-sm text-ink-muted">Properties</p>
        </div>
      </div>

      <ul className="mt-6 grid grid-cols-3 divide-x divide-line border-t border-line pt-4">
        {segments.map((segment) => (
          <li key={segment.key}>
            <Link
              to={segment.to}
              className="flex flex-col items-center rounded-md py-1 focus-ring transition-colors hover:bg-surface-muted"
            >
              <span className="text-sm text-ink-muted">{segment.label}</span>
              <span className="mt-0.5 text-xl font-bold text-ink figures">
                {formatNumber(segment.value)}
              </span>
              <span
                aria-hidden
                className={cn('mt-1.5 h-1.5 w-6 rounded-full', segment.swatch)}
                style={segment.swatchStyle}
              />
            </Link>
          </li>
        ))}
      </ul>
      {properties.INACTIVE + properties.drafts > 0 && (
        <p className="mt-auto pt-4 text-center text-xs text-ink-subtle">
          {formatNumber(properties.INACTIVE)} inactive, {formatNumber(properties.drafts)} draft
          {properties.drafts === 1 ? '' : 's'} not yet published
        </p>
      )}
    </Panel>
  );
};

/* ------------------------------------------------------------------ Lead trend */

type Range = 'weekly' | 'monthly';
const RANGES = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
] as const;

/** One-hue meter: navy fill over a hatched track. */
const BreakdownRow = ({
  label,
  ratio,
  detail,
}: {
  label: string;
  ratio: number;
  detail: string;
}) => (
  <li className="border-l-2 border-chart-navy pl-3">
    <p className="text-sm font-semibold text-ink">{label}</p>
    <div aria-hidden className="mt-2 flex h-3 gap-0.5 overflow-hidden rounded-xs">
      {ratio > 0 && (
        <div className="rounded-xs bg-chart-navy" style={{ width: `${String(ratio * 100)}%` }} />
      )}
      {ratio < 1 && <div className="flex-1 rounded-xs" style={HATCH_STYLE} />}
    </div>
    <p className="mt-1.5 text-sm text-ink-muted figures">
      <span className="font-bold text-ink">{formatPercent(ratio)}</span> · {detail}
    </p>
  </li>
);

const FooterStat = ({ label, value, hint }: { label: string; value: number; hint: string }) => (
  <div className="border-l-2 border-chart-highlight pl-3">
    <p className="text-sm text-ink-muted">{label}</p>
    <p className="text-sm text-ink-muted figures">
      <span className="text-lg font-bold text-ink">{formatNumber(value)}</span> {hint}
    </p>
  </div>
);

export const LeadTrendPanel = ({
  leads,
  trend,
}: {
  leads: DashboardOverview['leads'];
  trend: DashboardOverview['leadTrend'];
}) => {
  const [range, setRange] = useState<Range>('weekly');
  const gradientId = `leads-${useId().replace(/:/g, '')}`;
  const data = trend[range];
  const received = data.reduce((sum, point) => sum + point.leads, 0);
  const advanced = leads.byStatus.SITE_VISIT_SCHEDULED + leads.byStatus.NEGOTIATION;

  return (
    <Panel
      className="h-full min-w-0"
      title="Lead activity"
      description={
        range === 'weekly'
          ? 'Inquiries received, last 12 weeks'
          : 'Inquiries received, last 12 months'
      }
      actions={<Segmented label="Range" options={RANGES} value={range} onChange={setRange} />}
    >
      <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="flex flex-col">
          <p className="text-[2.25rem] leading-none font-bold tracking-tight text-ink figures">
            {formatNumber(received)}
          </p>
          <p className="mt-1.5 text-sm text-ink-muted">
            Leads in the last 12 {range === 'weekly' ? 'weeks' : 'months'}
          </p>
          <ul className="mt-5 flex flex-col gap-4">
            <BreakdownRow
              label="Website inquiries"
              ratio={share(leads.bySource.WEBSITE, leads.total)}
              detail={`${formatNumber(leads.bySource.WEBSITE)} leads`}
            />
            <BreakdownRow
              label="Site visit or negotiation"
              ratio={share(advanced, leads.total)}
              detail={`${formatNumber(advanced)} leads`}
            />
            <BreakdownRow
              label="Converted"
              ratio={leads.conversionRate}
              detail={`${formatNumber(leads.converted)} customers`}
            />
          </ul>
        </div>

        <div className="flex min-w-0 flex-col">
          <div
            className="h-60 w-full rounded-lg border border-line px-1 pt-3"
            role="img"
            aria-label={`Leads received. ${data.map((p) => `${p.label}: ${String(p.leads)}`).join('; ')}`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-highlight)" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="var(--chart-highlight)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--line)" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tickMargin={8}
                  minTickGap={12}
                  tick={AXIS_TICK}
                />
                <YAxis
                  width={32}
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={AXIS_TICK}
                />
                <Tooltip
                  cursor={{ stroke: 'var(--ink-subtle)', strokeDasharray: '4 4' }}
                  content={({ active, payload }) => {
                    const point = payload[0]?.payload as LeadTrendPoint | undefined;
                    return active && point ? (
                      <ChartTooltipCard
                        title={range === 'weekly' ? `Week of ${point.label}` : point.label}
                        value={`${formatNumber(point.leads)} ${point.leads === 1 ? 'lead' : 'leads'}`}
                      />
                    ) : null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="leads"
                  name="Leads"
                  stroke="var(--chart-highlight)"
                  strokeWidth={2}
                  fill={`url(#${gradientId})`}
                  dot={false}
                  activeDot={{ r: 5, stroke: 'var(--surface)', strokeWidth: 2 }}
                  isAnimationActive={!prefersReducedMotion()}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <FooterStat label="Open" value={leads.open} hint="in pipeline" />
            <FooterStat label="New" value={leads.newThisWeek} hint="this week" />
            <FooterStat label="Lost" value={leads.lost} hint="all time" />
          </div>
        </div>
      </div>
    </Panel>
  );
};
