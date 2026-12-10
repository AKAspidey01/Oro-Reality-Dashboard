import { Link, useNavigate } from 'react-router';

import { Amount } from '@/components/data-display/Amount';
import { DataTable } from '@/components/data-display/DataTable';
import type { DataTableColumn } from '@/components/data-display/DataTable';
import { PATHS } from '@/constants/routes';
import { formatDate } from '@/utils/format';

import type { Property } from '../types/property.types';
import { formatArea, formatPropertyKind, formatShortLocation } from '../utils/property-format';
import { getCoverImage } from '../utils/property-images';
import { PropertyPhoto } from './PropertyPhoto';
import { AvailabilityBadge, PublicationBadge, WebsiteVisibility } from './PropertyStatusBadges';

const COLUMNS: readonly DataTableColumn<Property>[] = [
  {
    id: 'property',
    header: 'Property',
    className: 'min-w-64',
    cell: (property) => (
      <div className="flex items-center gap-3.5">
        <PropertyPhoto
          image={getCoverImage(property)}
          alt=""
          className="size-14 shrink-0 rounded-md"
        />
        <div className="min-w-0">
          <Link
            to={PATHS.propertyDetail(property.id)}
            className="line-clamp-1 rounded-sm font-semibold text-ink focus-ring hover:underline"
            onClick={(event) => {
              event.stopPropagation();
            }}
          >
            {property.title}
          </Link>
          <p className="text-sm text-ink-muted figures">{property.referenceId}</p>
        </div>
      </div>
    ),
  },
  {
    id: 'location',
    header: 'Location',
    className: 'min-w-32',
    cell: (property) => <span className="text-ink-muted">{formatShortLocation(property)}</span>,
  },
  {
    id: 'type',
    header: 'Type',
    className: 'min-w-32',
    cell: (property) => (
      <div>
        <p>{formatPropertyKind(property)}</p>
        <p className="text-sm text-ink-muted figures">{formatArea(property.specs.totalAreaSqft)}</p>
      </div>
    ),
  },
  {
    id: 'price',
    header: 'Price',
    align: 'end',
    cell: (property) => <Amount value={property.pricing.price} compact size="sm" />,
  },
  {
    id: 'availability',
    header: 'Availability',
    cell: (property) => <AvailabilityBadge status={property.availabilityStatus} />,
  },
  {
    id: 'website',
    header: 'Website',
    cell: (property) => (
      <div className="flex flex-col items-start gap-1">
        <PublicationBadge status={property.publicationStatus} />
        <WebsiteVisibility property={property} />
      </div>
    ),
  },
  {
    id: 'updated',
    header: 'Updated',
    // Least important column: shown only on wide screens so the table fits without scrolling.
    className: 'hidden 2xl:table-cell',
    cell: (property) => (
      <span className="text-sm whitespace-nowrap text-ink-muted figures">
        {formatDate(property.updatedAt)}
      </span>
    ),
  },
];

export const PropertyTable = ({ properties }: { properties: readonly Property[] }) => {
  const navigate = useNavigate();

  return (
    <div className="rounded-xl bg-surface shadow-panel">
      <DataTable
        caption="Properties"
        columns={COLUMNS}
        rows={properties}
        getRowId={(property) => property.id}
        onRowClick={(property) => {
          void navigate(PATHS.propertyDetail(property.id));
        }}
      />
    </div>
  );
};
