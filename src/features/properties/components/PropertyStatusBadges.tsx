import { Badge } from '@/components/common/Badge';
import { cn } from '@/utils/cn';

import { AVAILABILITY_META, PUBLICATION_META } from '../constants/property-status';
import type { AvailabilityStatus, Property, PublicationStatus } from '../types/property.types';
import { getVisibilityReason, isVisibleOnWebsite } from '../utils/property-rules';

export const AvailabilityBadge = ({ status }: { status: AvailabilityStatus }) => (
  <Badge tone={AVAILABILITY_META[status].tone} dot>
    {AVAILABILITY_META[status].label}
  </Badge>
);

export const PublicationBadge = ({ status }: { status: PublicationStatus }) => (
  <Badge tone={PUBLICATION_META[status].tone}>{PUBLICATION_META[status].label}</Badge>
);

interface WebsiteVisibilityProps {
  property: Pick<Property, 'publicationStatus' | 'availabilityStatus'>;
  /** Show the reason under the label (detail view). */
  withReason?: boolean;
  className?: string;
}

/** Whether the property is listed on the public website, derived from both statuses. */
export const WebsiteVisibility = ({
  property,
  withReason = false,
  className,
}: WebsiteVisibilityProps) => {
  const live = isVisibleOnWebsite(property);
  const reason = getVisibilityReason(property);

  return (
    <div className={cn('min-w-0', className)} title={withReason ? undefined : reason}>
      <span className="inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap">
        <span
          aria-hidden
          className={cn(
            'size-2 shrink-0 rounded-full',
            live ? 'bg-success shadow-[0_0_0_3px_var(--success-soft)]' : 'bg-ink-subtle/60',
          )}
        />
        <span className={live ? 'text-ink' : 'text-ink-muted'}>
          {live ? 'Live on website' : 'Not on website'}
        </span>
      </span>
      {withReason ? (
        <p className="mt-1 text-sm text-ink-muted">{reason}</p>
      ) : (
        <span className="sr-only">{reason}</span>
      )}
    </div>
  );
};
