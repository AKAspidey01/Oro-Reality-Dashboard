import { Building2, CalendarDays, Handshake, UserRoundSearch } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router';

import { Badge } from '@/components/common/Badge';
import { Panel } from '@/components/common/Panel';
import { Amount } from '@/components/data-display/Amount';
import { LEAD_SOURCE_META, LEAD_STATUS_META } from '@/constants/lead-meta';
import { PATHS, ROUTE_PATHS } from '@/constants/routes';
import { SALE_STATUS_META } from '@/constants/sale-meta';
import { getCoverImage, PropertyPhoto } from '@/features/properties';
import { cn } from '@/utils/cn';
import { formatDate, formatRelative } from '@/utils/format';

import type { ActivityItem, DashboardOverview } from '../api/dashboard.api';
import { PanelLink, ToneDot } from './dashboard-ui';

const ROW =
  'flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-surface-muted focus-ring';

export const RecentSalesPanel = ({ sales }: { sales: DashboardOverview['recentSales'] }) => (
  <Panel
    title="Recent sales"
    description="Latest completed and in-progress transactions."
    actions={<PanelLink to={ROUTE_PATHS.sales}>All sales</PanelLink>}
    bodyClassName="px-3 sm:px-4"
  >
    <ul className="flex flex-col">
      {sales.map(({ sale, property, customerName }) => (
        <li key={sale.id}>
          <Link to={PATHS.saleDetail(sale.id)} className={ROW}>
            <PropertyPhoto
              image={property ? getCoverImage(property) : null}
              alt=""
              className="size-12 shrink-0 rounded-md"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">{property?.name ?? 'Property'}</p>
              <p className="truncate text-sm text-ink-muted">
                {customerName} · {formatDate(sale.saleDate)}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Amount value={sale.finalPrice} compact size="sm" />
              <Badge tone={SALE_STATUS_META[sale.status].tone}>
                {SALE_STATUS_META[sale.status].label}
              </Badge>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  </Panel>
);

export const RecentLeadsPanel = ({ leads }: { leads: DashboardOverview['recentLeads'] }) => (
  <Panel
    title="Recent leads"
    description="Newest inquiries and manual entries."
    actions={<PanelLink to={ROUTE_PATHS.leads}>All leads</PanelLink>}
    bodyClassName="px-3 sm:px-4"
  >
    <ul className="flex flex-col">
      {leads.map(({ lead, propertyName }) => (
        <li key={lead.id}>
          <Link to={PATHS.leadDetail(lead.id)} className={ROW}>
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent">
              {lead.fullName
                .split(' ')
                .slice(0, 2)
                .map((part) => part.charAt(0))
                .join('')}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">{lead.fullName}</p>
              <p className="truncate text-sm text-ink-muted">
                {propertyName ?? (lead.preferredLocation || 'No property chosen')}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <Badge tone={LEAD_STATUS_META[lead.status].tone}>
                {LEAD_STATUS_META[lead.status].label}
              </Badge>
              <span className="flex items-center gap-1.5 text-xs text-ink-muted">
                <ToneDot tone={LEAD_SOURCE_META[lead.source].tone} />
                {lead.source === 'WEBSITE' ? 'Website' : 'Manual'} ·{' '}
                {formatRelative(lead.createdAt)}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  </Panel>
);

const ACTIVITY_ICONS: Record<ActivityItem['kind'], { icon: LucideIcon; className: string }> = {
  LEAD: { icon: UserRoundSearch, className: 'bg-accent-soft text-accent' },
  SALE: { icon: Handshake, className: 'bg-success-soft text-success' },
  PROPERTY: { icon: Building2, className: 'bg-violet-soft text-violet' },
  EVENT: { icon: CalendarDays, className: 'bg-warning-soft text-warning' },
};

export const ActivityPanel = ({ activity }: { activity: ActivityItem[] }) => (
  <Panel title="Activity" description="What changed across the business recently.">
    <ol className="relative flex flex-col">
      {activity.map((item, index) => {
        const { icon: Icon, className } = ACTIVITY_ICONS[item.kind];
        const body = (
          <>
            <p className="truncate text-base font-semibold text-ink">{item.title}</p>
            <p className="line-clamp-2 text-sm text-ink-muted">{item.description}</p>
          </>
        );
        return (
          <li key={item.id} className="relative flex gap-3 pb-4 last:pb-0">
            {index < activity.length - 1 && (
              <span aria-hidden className="absolute top-9 bottom-1 left-[1.0625rem] w-px bg-line" />
            )}
            <span
              className={cn(
                'relative inline-flex size-9 shrink-0 items-center justify-center rounded-full',
                className,
              )}
            >
              <Icon className="size-4" strokeWidth={2} aria-hidden />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              {item.link ? (
                <Link to={item.link} className="block rounded-sm focus-ring hover:underline">
                  {body}
                </Link>
              ) : (
                body
              )}
              <time
                dateTime={item.at}
                title={formatDate(item.at)}
                className="text-xs text-ink-subtle"
              >
                {formatRelative(item.at)}
              </time>
            </div>
          </li>
        );
      })}
    </ol>
  </Panel>
);
