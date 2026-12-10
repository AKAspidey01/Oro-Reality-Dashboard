import { Globe, GlobeLock } from 'lucide-react';
import { useId } from 'react';
import type { ReactNode } from 'react';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { Select } from '@/components/forms/Select';

import { AVAILABILITY_META } from '../constants/property-status';
import { useSetAvailability, useSetPublication } from '../hooks/useProperties';
import type { AvailabilityStatus, Property } from '../types/property.types';
import {
  canChangeAvailability,
  getNextPublicationAction,
  getPublishBlockers,
  MANUAL_AVAILABILITY,
} from '../utils/property-rules';
import { AvailabilityBadge, PublicationBadge, WebsiteVisibility } from './PropertyStatusBadges';

const AVAILABILITY_OPTIONS = MANUAL_AVAILABILITY.map((status) => ({
  value: status,
  label: AVAILABILITY_META[status].label,
}));

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-2.5 py-4 first:pt-0 last:pb-0">
    <p className="text-sm font-semibold text-ink-muted">{label}</p>
    {children}
  </div>
);

/** Publication and availability are independent; website visibility is derived from both. */
export const PropertyStatusPanel = ({ property }: { property: Property }) => {
  const availabilityId = useId();
  const setPublication = useSetPublication(property.id);
  const setAvailability = useSetAvailability(property.id);

  const nextAction = getNextPublicationAction(property);
  const blockers = nextAction === 'PUBLISHED' ? getPublishBlockers(property) : [];

  return (
    <Panel title="Status">
      <div className="divide-y divide-line">
        <Row label="Website">
          <WebsiteVisibility property={property} withReason />
        </Row>

        <Row label="Publication">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PublicationBadge status={property.publicationStatus} />
            <Button
              size="sm"
              variant={nextAction === 'PUBLISHED' ? 'primary' : 'secondary'}
              leadingIcon={nextAction === 'PUBLISHED' ? Globe : GlobeLock}
              loading={setPublication.isPending}
              disabled={blockers.length > 0}
              onClick={() => {
                setPublication.mutate(nextAction);
              }}
            >
              {nextAction === 'PUBLISHED' ? 'Publish' : 'Unpublish'}
            </Button>
          </div>
          {blockers.length > 0 && (
            <p className="text-sm text-ink-muted">To publish: {blockers.join(' ').toLowerCase()}</p>
          )}
        </Row>

        <Row label="Availability">
          {canChangeAvailability(property) ? (
            <>
              <label htmlFor={availabilityId} className="sr-only">
                Availability
              </label>
              <Select
                id={availabilityId}
                controlSize="md"
                options={AVAILABILITY_OPTIONS}
                value={property.availabilityStatus}
                disabled={setAvailability.isPending}
                onChange={(event) => {
                  setAvailability.mutate(event.target.value as AvailabilityStatus);
                }}
              />
              <p className="text-sm text-ink-muted">
                To mark it sold, record the sale in Sales so the customer and sale are saved too.
              </p>
            </>
          ) : (
            <>
              <div>
                <AvailabilityBadge status={property.availabilityStatus} />
              </div>
              <p className="text-sm text-ink-muted">
                Sold through a recorded sale. The status is locked and the property is kept with its
                sales history.
              </p>
            </>
          )}
        </Row>
      </div>
    </Panel>
  );
};
