import { Handshake, TrendingUp } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useId, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { RectangleProps } from 'recharts';

import { Panel } from '@/components/common/Panel';
import { dayjs } from '@/utils/date';
import { formatCompactCurrency, formatCurrency, formatNumber } from '@/utils/format';

import type { DashboardOverview, MonthlyRevenuePoint } from '../api/dashboard.api';
import { AXIS_TICK, prefersReducedMotion } from './chart-styles';
import { ChartTooltipCard, HatchPattern, Segmented } from './dashboard-ui';
import { TrendChip } from './KpiCards';

type View = 'chart' | 'table';
const VIEWS = [
  { value: 'chart', label: 'Chart' },
  { value: 'table', label: 'Table' },
] as const;

const monthName = (month: string) => dayjs(`${month}-01`).format('MMMM YYYY');

const salesLabel = (count: number) =>
  count === 0
    ? 'No completed sales'
    : `${String(count)} completed ${count === 1 ? 'sale' : 'sales'}`;

/** Axis ticks: ₹0, ₹1 Cr, ₹2 Cr … (compact, one style per axis). */
const tickLabel = (value: number) => (value === 0 ? '₹0' : formatCompactCurrency(value));

const MiniStat = ({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) => (
  <div className="flex items-center gap-2.5">
    <span className="grid size-9 place-items-center rounded-full bg-surface-muted text-ink">
      <Icon className="size-4" strokeWidth={2} aria-hidden />
    </span>
    <div>
      <p className="text-xs text-ink-muted">{label}</p>
      <p className="text-sm font-bold text-ink figures">{value}</p>
    </div>
  </div>
);

/** The latest month with revenue is highlighted until the pointer picks another. */
const defaultIndex = (monthly: MonthlyRevenuePoint[]) => {
  for (let index = monthly.length - 1; index >= 0; index -= 1) {
    if ((monthly[index]?.revenue ?? 0) > 0) return index;
  }
  return monthly.length - 1;
};

interface RevenueChartProps {
  monthly: MonthlyRevenuePoint[];
  revenue: DashboardOverview['revenue'];
  trend: DashboardOverview['kpis']['revenue'];
}

/** Completed-sale revenue per month, last 12 months. Single series: the title names it. */
export const RevenueChart = ({ monthly, revenue, trend }: RevenueChartProps) => {
  const [view, setView] = useState<View>('chart');
  const [hovered, setHovered] = useState<number | null>(null);
  const hatchId = `hatch-${useId().replace(/:/g, '')}`;
  const total = monthly.reduce((sum, point) => sum + point.revenue, 0);
  const sales = monthly.reduce((sum, point) => sum + point.sales, 0);
  const initial = defaultIndex(monthly);
  const active = hovered ?? initial;

  return (
    <Panel
      className="h-full min-w-0"
      title="Revenue overview"
      description="Completed sales, last 12 months"
      actions={<Segmented label="Display" options={VIEWS} value={view} onChange={setView} />}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <p className="flex flex-wrap items-center gap-2.5">
            <span className="text-[2.25rem] leading-none font-bold tracking-tight text-ink figures">
              {formatCompactCurrency(total)}
            </span>
            <TrendChip figure={trend} money />
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Last 30 days {formatCompactCurrency(trend.current)}, previous 30 days{' '}
            {formatCompactCurrency(trend.previous)}
          </p>
        </div>
        <div className="flex gap-6">
          <MiniStat icon={Handshake} label="Completed sales" value={formatNumber(sales)} />
          <MiniStat
            icon={TrendingUp}
            label="Average deal"
            value={formatCompactCurrency(revenue.averageSalePrice)}
          />
        </div>
      </div>

      {view === 'chart' ? (
        <div
          className="mt-6 h-64 w-full"
          role="img"
          aria-label={`Monthly revenue chart. ${monthly.map((p) => `${monthName(p.month)}: ${formatCompactCurrency(p.revenue)}`).join('; ')}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={monthly}
              margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
              barCategoryGap="22%"
              onMouseMove={(state) => {
                const index = Number(state.activeTooltipIndex);
                setHovered(Number.isInteger(index) ? index : null);
              }}
              onMouseLeave={() => {
                setHovered(null);
              }}
            >
              <defs>
                <HatchPattern id={hatchId} />
              </defs>
              <CartesianGrid vertical={false} stroke="var(--line-strong)" strokeDasharray="3 5" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                interval={0}
                tick={AXIS_TICK}
              />
              <YAxis
                width={64}
                axisLine={false}
                tickLine={false}
                tickMargin={6}
                tickFormatter={tickLabel}
                tick={AXIS_TICK}
              />
              <Tooltip
                cursor={false}
                defaultIndex={initial}
                content={({ active: isActive, payload }) => {
                  const point = payload[0]?.payload as MonthlyRevenuePoint | undefined;
                  return isActive && point ? (
                    <ChartTooltipCard
                      title={monthName(point.month)}
                      value={formatCurrency(point.revenue)}
                      detail={salesLabel(point.sales)}
                    />
                  ) : null;
                }}
              />
              <Bar
                dataKey="revenue"
                name="Revenue"
                maxBarSize={44}
                radius={[8, 8, 8, 8]}
                minPointSize={4}
                isAnimationActive={!prefersReducedMotion()}
                shape={(props: RectangleProps & { index?: number }) => (
                  <Rectangle
                    {...props}
                    fill={props.index === active ? 'var(--chart-highlight)' : `url(#${hatchId})`}
                  />
                )}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="mt-6 max-h-64 overflow-y-auto">
          <table className="w-full text-left">
            <caption className="sr-only">Monthly revenue, last 12 months</caption>
            <thead>
              <tr className="text-sm text-ink-muted">
                <th scope="col" className="pb-2 font-semibold">
                  Month
                </th>
                <th scope="col" className="pb-2 text-right font-semibold">
                  Completed sales
                </th>
                <th scope="col" className="pb-2 text-right font-semibold">
                  Revenue
                </th>
              </tr>
            </thead>
            <tbody>
              {[...monthly].reverse().map((point) => (
                <tr key={point.month} className="border-t border-line text-base">
                  <td className="py-2 text-ink">{monthName(point.month)}</td>
                  <td className="py-2 text-right text-ink-muted figures">
                    {formatNumber(point.sales)}
                  </td>
                  <td className="py-2 text-right font-semibold text-ink figures">
                    {formatCurrency(point.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
};
