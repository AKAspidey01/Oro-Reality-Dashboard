import { Download, Plus } from 'lucide-react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { ROUTE_PATHS } from '@/constants/routes';
import { MiniCalendar } from '@/features/calendar';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { getErrorMessage } from '@/services/api/api-error';
import { useAuthStore } from '@/store/auth.store';
import { dayjs } from '@/utils/date';

import type { DashboardOverview } from '../api/dashboard.api';
import { PanelLink } from '../components/dashboard-ui';
import { InventoryGauge, LeadTrendPanel, TopPropertiesPanel } from '../components/InsightPanels';
import { KpiCards } from '../components/KpiCards';
import { ActivityPanel, RecentLeadsPanel, RecentSalesPanel } from '../components/ListPanels';
import { RevenueChart } from '../components/RevenueChart';
import { useDashboardOverview } from '../hooks/useDashboard';

const greeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
};

/** Downloads the headline figures and monthly revenue as a CSV file. */
const exportReport = (overview: DashboardOverview) => {
  const rows: (string | number)[][] = [
    ['Metric', 'Value'],
    ['Total revenue (INR)', overview.kpis.revenue.value],
    ['Revenue this month (INR)', overview.kpis.revenue.current],
    ['Revenue last month (INR)', overview.kpis.revenue.previous],
    ['Properties sold', overview.kpis.sold.value],
    ['Open leads', overview.kpis.activeLeads.value],
    ['Customers', overview.kpis.customers.value],
    ['Properties in portfolio', overview.properties.total],
    ['Conversion rate (%)', Math.round(overview.leads.conversionRate * 1000) / 10],
    [],
    ['Month', 'Completed sales', 'Revenue (INR)'],
    ...overview.monthly.map((point) => [point.month, point.sales, point.revenue]),
  ];
  const csv = rows.map((row) => row.map((cell) => `"${String(cell)}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `dashboard-report-${dayjs().format('YYYY-MM-DD')}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

const DashboardSkeleton = () => (
  <div className="flex flex-col gap-4 xl:gap-5">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-5">
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-40 rounded-xl" />
      ))}
    </div>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] xl:gap-5">
      <Skeleton className="h-96 rounded-xl" />
      <Skeleton className="h-96 rounded-xl" />
    </div>
  </div>
);

export const DashboardPage = () => {
  useDocumentTitle('Dashboard');
  const overview = useDashboardOverview();
  const admin = useAuthStore((state) => state.admin);
  const navigate = useNavigate();
  const displayName = admin ? (admin.fullName.trim() === '' ? admin.username : admin.fullName) : '';
  const firstName = displayName.split(' ')[0];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4 py-6">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {greeting()}
            {firstName ? `, ${firstName}` : ''}
          </h1>
          <p className="mt-1 text-base text-ink-muted">
            Here’s how your sales, listings and leads are doing today,{' '}
            {dayjs().format('D MMMM YYYY')}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            leadingIcon={Download}
            disabled={!overview.data}
            onClick={() => {
              if (overview.data) exportReport(overview.data);
            }}
          >
            Export report
          </Button>
          <Button
            leadingIcon={Plus}
            onClick={() => {
              void navigate(ROUTE_PATHS.propertyCreate);
            }}
          >
            Add property
          </Button>
        </div>
      </div>

      {overview.isPending ? (
        <DashboardSkeleton />
      ) : overview.isError ? (
        <Panel>
          <ErrorState
            title="The dashboard couldn’t load"
            description={getErrorMessage(overview.error)}
            action={
              <Button variant="secondary" onClick={() => void overview.refetch()}>
                Try again
              </Button>
            }
          />
        </Panel>
      ) : (
        <div className="flex flex-col gap-4 xl:gap-5">
          <KpiCards kpis={overview.data.kpis} />

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] xl:gap-5">
            <RevenueChart
              monthly={overview.data.monthly}
              revenue={overview.data.revenue}
              trend={overview.data.kpis.revenue}
            />
            <TopPropertiesPanel properties={overview.data.topProperties} />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] xl:gap-5">
            <InventoryGauge properties={overview.data.properties} />
            <LeadTrendPanel leads={overview.data.leads} trend={overview.data.leadTrend} />
          </div>

          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] xl:gap-5">
            <div className="flex min-w-0 flex-col gap-4 xl:gap-5">
              <RecentSalesPanel sales={overview.data.recentSales} />
              <RecentLeadsPanel leads={overview.data.recentLeads} />
            </div>
            <div className="flex min-w-0 flex-col gap-4 xl:gap-5">
              <Panel
                title="Calendar"
                description="Visits, meetings and follow-ups"
                actions={<PanelLink to={ROUTE_PATHS.calendar}>Open</PanelLink>}
              >
                <MiniCalendar />
              </Panel>
              <ActivityPanel activity={overview.data.activity.slice(0, 4)} />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
