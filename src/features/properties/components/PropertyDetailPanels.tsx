import { ExternalLink } from 'lucide-react';
import type { ReactNode } from 'react';

import { Badge } from '@/components/common/Badge';
import { Panel } from '@/components/common/Panel';
import { Amount } from '@/components/data-display/Amount';
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatNumber,
} from '@/utils/format';

import { getCategoryLabel, getTypeLabel } from '../constants/property-catalog';
import type { Property } from '../types/property.types';
import { FACING_LABELS, formatArea, formatPricePerSqft } from '../utils/property-format';

const Detail = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-0.5">
    <dt className="text-sm text-ink-muted">{label}</dt>
    <dd className="text-base font-semibold text-ink figures">{children}</dd>
  </div>
);

export const PropertyPricePanel = ({ property }: { property: Property }) => {
  const { price, priceType, maintenanceCharges } = property.pricing;
  const perSqft = formatPricePerSqft(property);

  return (
    <Panel>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-ink-muted">Asking price</p>
        <Badge tone={priceType === 'NEGOTIABLE' ? 'warning' : 'neutral'}>
          {priceType === 'NEGOTIABLE' ? 'Negotiable' : 'Fixed price'}
        </Badge>
      </div>
      <Amount value={price} size="xl" className="mt-2" />
      <p className="mt-1 text-sm text-ink-muted figures">{formatCompactCurrency(price)}</p>
      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4">
        {perSqft && <Detail label="Per sq ft">{perSqft.replace(' / sq ft', '')}</Detail>}
        <Detail label="Maintenance">
          {maintenanceCharges === null
            ? 'Not set'
            : `${formatCurrency(maintenanceCharges)} / month`}
        </Detail>
      </dl>
    </Panel>
  );
};

export const PropertySpecsPanel = ({ property }: { property: Property }) => {
  const { specs } = property;
  const count = (value: number | null) => (value === null ? null : formatNumber(value));
  const floor =
    specs.floorNumber === null
      ? null
      : `${specs.floorNumber === 0 ? 'Ground' : formatNumber(specs.floorNumber)}${
          specs.totalFloors === null ? '' : ` of ${formatNumber(specs.totalFloors)}`
        }`;

  const items: [string, string | null][] = [
    ['Category', getCategoryLabel(property.category)],
    ['Type', getTypeLabel(property.type)],
    ['Total area', formatArea(specs.totalAreaSqft)],
    ['Built-up area', specs.builtUpAreaSqft === null ? null : formatArea(specs.builtUpAreaSqft)],
    ['Carpet area', specs.carpetAreaSqft === null ? null : formatArea(specs.carpetAreaSqft)],
    ['Bedrooms', count(specs.bedrooms)],
    [property.category === 'COMMERCIAL' ? 'Washrooms' : 'Bathrooms', count(specs.bathrooms)],
    ['Balconies', count(specs.balconies)],
    [
      'Parking',
      specs.parkingSpaces === null
        ? null
        : specs.parkingSpaces === 0
          ? 'None'
          : `${formatNumber(specs.parkingSpaces)} spaces`,
    ],
    ['Floor', floor],
    ['Total floors', specs.floorNumber === null ? count(specs.totalFloors) : null],
    ['Facing', specs.facing ? FACING_LABELS[specs.facing] : null],
  ];

  return (
    <Panel title="Specifications">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
        {items
          .filter((item): item is [string, string] => item[1] !== null)
          .map(([label, value]) => (
            <Detail key={label} label={label}>
              {value}
            </Detail>
          ))}
      </dl>
    </Panel>
  );
};

export const PropertyLocationPanel = ({ property }: { property: Property }) => {
  const { location } = property;
  return (
    <Panel
      title="Location"
      actions={
        location.mapUrl && (
          <a
            href={location.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-accent focus-ring hover:underline"
          >
            Open map
            <ExternalLink className="size-3.5" strokeWidth={2} aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )
      }
    >
      <address className="text-base leading-relaxed text-ink not-italic">
        {location.address}
        <br />
        {location.locality}, {location.city}
        <br />
        {location.state} {location.pinCode}, {location.country}
      </address>
      {location.latitude !== null && location.longitude !== null && (
        <p className="mt-3 text-sm text-ink-muted figures">
          {location.latitude}, {location.longitude}
        </p>
      )}
    </Panel>
  );
};

export const PropertyRecordPanel = ({ property }: { property: Property }) => (
  <Panel title="Record">
    <dl className="grid gap-4">
      <Detail label="Reference">{property.referenceId}</Detail>
      <Detail label="Created">{formatDate(property.createdAt)}</Detail>
      <Detail label="Last updated">{formatDateTime(property.updatedAt)}</Detail>
      <Detail label="First published">
        {property.publishedAt ? formatDate(property.publishedAt) : 'Not yet'}
      </Detail>
    </dl>
  </Panel>
);

export const PropertyTextPanel = ({
  title,
  description,
  text,
}: {
  title: string;
  description?: string;
  text: string;
}) => (
  <Panel title={title} description={description}>
    <p className="max-w-[70ch] text-base leading-relaxed whitespace-pre-line text-ink">{text}</p>
  </Panel>
);
