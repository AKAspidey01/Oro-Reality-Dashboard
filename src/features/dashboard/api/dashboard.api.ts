/**
 * Dashboard API. Every figure is calculated from the current records (demo data store) —
 * nothing is hard-coded — so adding a property, lead or sale updates the dashboard.
 */
import { demoDb, respond } from '@/data/demo-db';
import type { DemoDatabase } from '@/data/demo-db';
import type { CalendarEvent } from '@/features/calendar';
import type { Lead, LeadSource, LeadStatus } from '@/features/leads';
import type { AvailabilityStatus, Property } from '@/features/properties';
import type { Sale } from '@/features/sales';
import { toDateKey } from '@/utils/date';

export const dashboardKeys = { overview: ['dashboard', 'overview'] as const };

export interface MonthlyRevenuePoint {
  /** YYYY-MM */
  month: string;
  /** Short label, e.g. "Dec" or "Dec 25" for January boundaries. */
  label: string;
  revenue: number;
  sales: number;
}

export interface ActivityItem {
  id: string;
  kind: 'LEAD' | 'SALE' | 'PROPERTY' | 'EVENT';
  title: string;
  description: string;
  at: string;
  link: string | null;
}

export interface DashboardOverview {
  properties: Record<AvailabilityStatus, number> & { total: number; live: number; drafts: number };
  leads: {
    total: number;
    open: number;
    newLeads: number;
    newThisWeek: number;
    converted: number;
    lost: number;
    /** converted ÷ (converted + lost + open), 0–1 */
    conversionRate: number;
    byStatus: Record<LeadStatus, number>;
    bySource: Record<LeadSource, number>;
  };
  customers: { total: number; repeat: number };
  revenue: {
    total: number;
    thisMonth: number;
    lastMonth: number;
    pipeline: number;
    outstanding: number;
    completedSales: number;
    averageSalePrice: number;
  };
  monthly: MonthlyRevenuePoint[];
  kpis: Record<'revenue' | 'sold' | 'activeLeads' | 'customers', KpiFigure>;
  /** Leads received per week (last 12 weeks) and per month (last 12 months). */
  leadTrend: { weekly: LeadTrendPoint[]; monthly: LeadTrendPoint[] };
  /** Highest-priced listings still on the market. */
  topProperties: Property[];
  recentSales: { sale: Sale; property: Property | null; customerName: string }[];
  recentLeads: { lead: Lead; propertyName: string | null }[];
  upcomingEvents: CalendarEvent[];
  recentProperties: Property[];
  activity: ActivityItem[];
}

const DAY_MS = 86_400_000;
const MONTH_LABEL = new Intl.DateTimeFormat('en-IN', { month: 'short' });
const WEEK_LABEL = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });

/** A headline figure plus the period-over-period comparison shown beneath it. */
export interface KpiFigure {
  value: number;
  current: number;
  previous: number;
  /** What `current` vs `previous` compares, e.g. "vs last month". */
  period: 'days30' | 'week';
}

export interface LeadTrendPoint {
  key: string;
  label: string;
  leads: number;
}

const monthKey = (date: Date) =>
  `${String(date.getFullYear())}-${String(date.getMonth() + 1).padStart(2, '0')}`;

const buildMonthly = (sales: Sale[], now: Date): MonthlyRevenuePoint[] =>
  Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (11 - index), 1);
    const key = monthKey(date);
    const inMonth = sales.filter(
      (sale) => sale.status === 'COMPLETED' && sale.saleDate.startsWith(key),
    );
    const label = MONTH_LABEL.format(date);
    return {
      month: key,
      label: date.getMonth() === 0 ? `${label} ${String(date.getFullYear()).slice(2)}` : label,
      revenue: inMonth.reduce((sum, sale) => sum + sale.finalPrice, 0),
      sales: inMonth.length,
    };
  });

const inRange = (iso: string, from: number, to: number) => {
  const time = new Date(iso).getTime();
  return time >= from && time < to;
};

const buildLeadTrend = (leads: Lead[], now: Date): DashboardOverview['leadTrend'] => {
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
  const weekly = Array.from({ length: 12 }, (_, index) => {
    const from = new Date(weekStart.getTime() - (11 - index) * 7 * DAY_MS);
    const to = from.getTime() + 7 * DAY_MS;
    return {
      key: toDateKey(from),
      label: WEEK_LABEL.format(from),
      leads: leads.filter((lead) => inRange(lead.createdAt, from.getTime(), to)).length,
    };
  });
  const monthly = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (11 - index), 1);
    const key = monthKey(date);
    return {
      key,
      label: MONTH_LABEL.format(date),
      leads: leads.filter((lead) => monthKey(new Date(lead.createdAt)) === key).length,
    };
  });
  return { weekly, monthly };
};

const buildActivity = (db: DemoDatabase): ActivityItem[] => {
  const items: ActivityItem[] = [];
  for (const lead of db.leads) {
    for (const activity of lead.activities.slice(0, 3)) {
      items.push({
        id: `lead-${activity.id}`,
        kind: 'LEAD',
        title: lead.fullName,
        description: activity.description,
        at: activity.createdAt,
        link: `/leads/${lead.id}`,
      });
    }
  }
  for (const sale of db.sales) {
    const property = db.properties.find((candidate) => candidate.id === sale.propertyId);
    const customer = db.customers.find((candidate) => candidate.id === sale.customerId);
    const name = property?.name ?? 'Property';
    if (sale.completedAt) {
      items.push({
        id: `sale-done-${sale.id}`,
        kind: 'SALE',
        title: `${name} sold`,
        description: `To ${customer?.fullName ?? 'customer'} (${sale.referenceId})`,
        at: sale.completedAt,
        link: `/sales/${sale.id}`,
      });
    } else if (sale.cancelledAt) {
      items.push({
        id: `sale-cancel-${sale.id}`,
        kind: 'SALE',
        title: `Sale cancelled – ${name}`,
        description: sale.referenceId,
        at: sale.cancelledAt,
        link: `/sales/${sale.id}`,
      });
    } else {
      items.push({
        id: `sale-new-${sale.id}`,
        kind: 'SALE',
        title: `Sale in progress – ${name}`,
        description: `Reserved for ${customer?.fullName ?? 'customer'} (${sale.referenceId})`,
        at: sale.createdAt,
        link: `/sales/${sale.id}`,
      });
    }
  }
  for (const property of db.properties) {
    items.push({
      id: `prop-${property.id}`,
      kind: 'PROPERTY',
      title: `${property.name} added`,
      description: property.referenceId,
      at: property.createdAt,
      link: `/properties/${property.id}`,
    });
  }
  return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
};

export const dashboardApi = {
  overview: (): Promise<DashboardOverview> => {
    const db = demoDb.read();
    const now = new Date();
    const thisMonth = monthKey(now);
    const lastMonth = monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 1));
    const completed = db.sales.filter((sale) => sale.status === 'COMPLETED');

    const count = <T>(items: T[], predicate: (item: T) => boolean) =>
      items.filter(predicate).length;

    const properties = {
      total: db.properties.length,
      AVAILABLE: count(db.properties, (p) => p.availabilityStatus === 'AVAILABLE'),
      UNDER_NEGOTIATION: count(db.properties, (p) => p.availabilityStatus === 'UNDER_NEGOTIATION'),
      RESERVED: count(db.properties, (p) => p.availabilityStatus === 'RESERVED'),
      SOLD: count(db.properties, (p) => p.availabilityStatus === 'SOLD'),
      INACTIVE: count(db.properties, (p) => p.availabilityStatus === 'INACTIVE'),
      live: count(
        db.properties,
        (p) =>
          p.publicationStatus === 'PUBLISHED' &&
          (p.availabilityStatus === 'AVAILABLE' || p.availabilityStatus === 'UNDER_NEGOTIATION'),
      ),
      drafts: count(db.properties, (p) => p.publicationStatus === 'DRAFT'),
    };

    const byStatus = Object.fromEntries(
      (
        [
          'NEW',
          'CONTACTED',
          'INTERESTED',
          'SITE_VISIT_SCHEDULED',
          'NEGOTIATION',
          'CONVERTED',
          'LOST',
        ] as const
      ).map((status) => [status, count(db.leads, (lead) => lead.status === status)]),
    ) as Record<LeadStatus, number>;
    const converted = byStatus.CONVERTED;
    const lost = byStatus.LOST;
    const open = db.leads.length - converted - lost;

    const customersWithSales = db.customers.map((customer) =>
      count(completed, (sale) => sale.customerId === customer.id),
    );

    const totalRevenue = completed.reduce((sum, sale) => sum + sale.finalPrice, 0);
    const nowKey = toDateKey(now);
    const weekAgo = now.getTime() - 7 * DAY_MS;
    // KPI comparisons use rolling 30-day windows so early-month figures are not misleading.
    const day30 = now.getTime() - 30 * DAY_MS;
    const day60 = day30 - 30 * DAY_MS;
    const inCurrent = (iso: string) => inRange(iso, day30, Infinity);
    const inPrevious = (iso: string) => inRange(iso, day60, day30);
    const revenueWhere = (match: (iso: string) => boolean) =>
      completed
        .filter((sale) => match(sale.saleDate))
        .reduce((sum, sale) => sum + sale.finalPrice, 0);

    return respond({
      properties,
      leads: {
        total: db.leads.length,
        open,
        newLeads: byStatus.NEW,
        newThisWeek: count(
          db.leads,
          (lead) => now.getTime() - new Date(lead.createdAt).getTime() <= 7 * DAY_MS,
        ),
        converted,
        lost,
        conversionRate: db.leads.length === 0 ? 0 : converted / db.leads.length,
        byStatus,
        bySource: {
          WEBSITE: count(db.leads, (lead) => lead.source === 'WEBSITE'),
          MANUAL: count(db.leads, (lead) => lead.source === 'MANUAL'),
        },
      },
      customers: {
        total: db.customers.length,
        repeat: count(customersWithSales, (purchases) => purchases > 1),
      },
      revenue: {
        total: totalRevenue,
        thisMonth: completed
          .filter((sale) => sale.saleDate.startsWith(thisMonth))
          .reduce((sum, sale) => sum + sale.finalPrice, 0),
        lastMonth: completed
          .filter((sale) => sale.saleDate.startsWith(lastMonth))
          .reduce((sum, sale) => sum + sale.finalPrice, 0),
        pipeline: db.sales
          .filter((sale) => sale.status === 'IN_PROGRESS')
          .reduce((sum, sale) => sum + sale.finalPrice, 0),
        outstanding: completed.reduce((sum, sale) => sum + (sale.finalPrice - sale.amountPaid), 0),
        completedSales: completed.length,
        averageSalePrice: completed.length === 0 ? 0 : Math.round(totalRevenue / completed.length),
      },
      monthly: buildMonthly(db.sales, now),
      kpis: {
        revenue: {
          value: totalRevenue,
          current: revenueWhere(inCurrent),
          previous: revenueWhere(inPrevious),
          period: 'days30',
        },
        sold: {
          value: completed.length,
          current: count(completed, (sale) => inCurrent(sale.saleDate)),
          previous: count(completed, (sale) => inPrevious(sale.saleDate)),
          period: 'days30',
        },
        activeLeads: {
          value: open,
          current: count(db.leads, (lead) => inRange(lead.createdAt, weekAgo, Infinity)),
          previous: count(db.leads, (lead) =>
            inRange(lead.createdAt, weekAgo - 7 * DAY_MS, weekAgo),
          ),
          period: 'week',
        },
        customers: {
          value: db.customers.length,
          current: count(db.customers, (c) => inCurrent(c.createdAt)),
          previous: count(db.customers, (c) => inPrevious(c.createdAt)),
          period: 'days30',
        },
      },
      leadTrend: buildLeadTrend(db.leads, now),
      topProperties: structuredClone(
        db.properties
          .filter(
            (p) =>
              p.availabilityStatus === 'AVAILABLE' || p.availabilityStatus === 'UNDER_NEGOTIATION',
          )
          .sort((a, b) => b.pricing.price - a.pricing.price)
          .slice(0, 4),
      ),
      recentSales: [...db.sales]
        .filter((sale) => sale.status !== 'CANCELLED')
        .sort((a, b) => b.saleDate.localeCompare(a.saleDate))
        .slice(0, 5)
        .map((sale) => ({
          sale: structuredClone(sale),
          property: structuredClone(db.properties.find((p) => p.id === sale.propertyId) ?? null),
          customerName: db.customers.find((c) => c.id === sale.customerId)?.fullName ?? 'Customer',
        })),
      recentLeads: [...db.leads]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 6)
        .map((lead) => ({
          lead: structuredClone(lead),
          propertyName: db.properties.find((p) => p.id === lead.propertyId)?.name ?? null,
        })),
      upcomingEvents: structuredClone(
        db.events
          .filter((event) => event.status === 'SCHEDULED' && event.date >= nowKey)
          .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`))
          .slice(0, 5),
      ),
      recentProperties: structuredClone(
        [...db.properties].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4),
      ),
      activity: buildActivity(db),
    });
  },
};
