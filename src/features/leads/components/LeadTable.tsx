import { Link, useNavigate } from 'react-router';

import { DataTable } from '@/components/data-display/DataTable';
import type { DataTableColumn } from '@/components/data-display/DataTable';
import { PATHS } from '@/constants/routes';
import { getCoverImage, PropertyPhoto } from '@/features/properties';
import type { Property } from '@/features/properties';
import { formatDate, formatRelative } from '@/utils/format';

import type { Lead } from '../types/lead.types';
import { FollowUpLabel, LeadPriorityBadge, LeadSourceBadge, LeadStatusBadge } from './LeadBadges';

interface LeadTableProps {
  leads: readonly Lead[];
  properties: ReadonlyMap<string, Property>;
}

const buildColumns = (properties: ReadonlyMap<string, Property>): DataTableColumn<Lead>[] => [
  {
    id: 'lead',
    header: 'Lead',
    className: 'min-w-52',
    cell: (lead) => (
      <div className="min-w-0">
        <Link
          to={PATHS.leadDetail(lead.id)}
          onClick={(event) => {
            event.stopPropagation();
          }}
          className="rounded-sm font-semibold text-ink focus-ring hover:underline"
        >
          {lead.fullName}
        </Link>
        <p className="text-sm text-ink-muted figures">
          {lead.referenceId} <span aria-hidden>·</span> {lead.phone}
        </p>
      </div>
    ),
  },
  {
    id: 'property',
    header: 'Interested in',
    className: 'min-w-56',
    cell: (lead) => {
      const property = lead.propertyId ? properties.get(lead.propertyId) : undefined;
      if (!property) {
        return (
          <span className="text-sm text-ink-muted">
            {lead.preferredLocation || 'No specific property'}
          </span>
        );
      }
      return (
        <div className="flex items-center gap-3">
          <PropertyPhoto
            image={getCoverImage(property)}
            alt=""
            className="size-10 shrink-0 rounded-md"
          />
          <div className="min-w-0">
            <p className="line-clamp-1 text-sm font-semibold text-ink">{property.name}</p>
            <p className="text-xs text-ink-muted">{property.location.city}</p>
          </div>
        </div>
      );
    },
  },
  {
    id: 'source',
    header: 'Source',
    className: 'hidden xl:table-cell',
    cell: (lead) => <LeadSourceBadge source={lead.source} />,
  },
  {
    id: 'status',
    header: 'Status',
    cell: (lead) => <LeadStatusBadge status={lead.status} />,
  },
  {
    id: 'priority',
    header: 'Priority',
    className: 'hidden lg:table-cell',
    cell: (lead) => <LeadPriorityBadge priority={lead.priority} />,
  },
  {
    id: 'follow-up',
    header: 'Next follow-up',
    className: 'min-w-36',
    cell: (lead) => <FollowUpLabel followUpAt={lead.followUpAt} />,
  },
  {
    id: 'created',
    header: 'Received',
    className: 'hidden 2xl:table-cell',
    cell: (lead) => (
      <span className="text-sm whitespace-nowrap text-ink-muted" title={formatDate(lead.createdAt)}>
        {formatRelative(lead.createdAt)}
      </span>
    ),
  },
];

export const LeadTable = ({ leads, properties }: LeadTableProps) => {
  const navigate = useNavigate();

  return (
    <div className="rounded-xl bg-surface shadow-panel">
      <DataTable
        caption="Leads"
        columns={buildColumns(properties)}
        rows={leads}
        getRowId={(lead) => lead.id}
        onRowClick={(lead) => {
          void navigate(PATHS.leadDetail(lead.id));
        }}
      />
    </div>
  );
};
