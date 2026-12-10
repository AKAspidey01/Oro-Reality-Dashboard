import { MapPin } from 'lucide-react';
import { Link } from 'react-router';

import { Amount } from '@/components/data-display/Amount';
import { PATHS } from '@/constants/routes';

import type { Property } from '../types/property.types';
import { formatArea, formatPropertyKind, formatShortLocation } from '../utils/property-format';
import { getCoverImage } from '../utils/property-images';
import { isVisibleOnWebsite } from '../utils/property-rules';
import { PropertyPhoto } from './PropertyPhoto';
import { AvailabilityBadge, PublicationBadge } from './PropertyStatusBadges';

/** Grid card: the photo leads, the price is the figure the eye lands on. */
export const PropertyCard = ({ property }: { property: Property }) => {
  const live = isVisibleOnWebsite(property);

  return (
    <article className="group relative flex flex-col rounded-xl bg-surface p-2 shadow-panel">
      <div className="relative">
        <PropertyPhoto image={getCoverImage(property)} alt="" className="aspect-[4/3] rounded-lg" />
        <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2">
          <span className="rounded-full bg-surface/90 shadow-pill backdrop-blur-sm">
            <AvailabilityBadge status={property.availabilityStatus} />
          </span>
          {live ? (
            <span className="rounded-full bg-surface/90 px-2.5 py-1 text-xs font-semibold text-success shadow-pill backdrop-blur-sm">
              Live
            </span>
          ) : (
            <span className="rounded-full bg-surface/90 shadow-pill backdrop-blur-sm">
              <PublicationBadge status={property.publicationStatus} />
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-2.5 pt-3.5 pb-2.5">
        <p className="text-xs font-semibold text-ink-subtle figures">{property.referenceId}</p>
        <h3 className="mt-1 line-clamp-1 text-md font-bold text-ink">
          <Link
            to={PATHS.propertyDetail(property.id)}
            className="rounded-sm outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
          >
            {property.title}
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-muted">
          <MapPin className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />
          <span className="truncate">{formatShortLocation(property)}</span>
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <Amount value={property.pricing.price} compact size="lg" />
          <p className="pb-1 text-right text-sm text-ink-muted">
            {formatPropertyKind(property)}
            <br />
            <span className="figures">{formatArea(property.specs.totalAreaSqft)}</span>
          </p>
        </div>
      </div>
    </article>
  );
};
