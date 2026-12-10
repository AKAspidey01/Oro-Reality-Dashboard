import { Link } from 'react-router';

import { Amount } from '@/components/data-display/Amount';
import { PATHS } from '@/constants/routes';
import {
  AvailabilityBadge,
  formatPropertyKind,
  formatShortLocation,
  getCoverImage,
  PropertyPhoto,
} from '@/features/properties';
import type { Property } from '@/features/properties';
import { cn } from '@/utils/cn';

interface SalePropertyCardProps {
  property: Property;
  /** Label above the price, e.g. "Asking price". */
  priceLabel?: string;
  /** Photo above the details — for narrow columns such as a side panel. */
  stacked?: boolean;
}

/** Compact property summary used in the record-sale form and the sale detail page. */
export const SalePropertyCard = ({
  property,
  priceLabel = 'Asking price',
  stacked = false,
}: SalePropertyCardProps) => (
  <div className={cn('flex flex-col gap-4', !stacked && 'sm:flex-row')}>
    <PropertyPhoto
      image={getCoverImage(property)}
      alt=""
      className={cn('aspect-[4/3] w-full shrink-0 rounded-lg', !stacked && 'sm:w-44')}
    />
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-ink-subtle figures">
          {property.referenceId}
        </span>
        <AvailabilityBadge status={property.availabilityStatus} />
      </div>
      <Link
        to={PATHS.propertyDetail(property.id)}
        className="mt-1.5 line-clamp-2 rounded-sm text-md font-bold text-ink focus-ring hover:underline"
      >
        {property.name}
      </Link>
      <p className="mt-0.5 text-sm text-ink-muted">
        {formatPropertyKind(property)} in {formatShortLocation(property)}
      </p>
      <div className="mt-auto pt-3">
        <p className="text-sm text-ink-muted">{priceLabel}</p>
        <Amount value={property.pricing.price} size="md" />
      </div>
    </div>
  </div>
);
