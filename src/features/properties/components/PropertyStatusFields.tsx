import { useId } from 'react';

import { Panel } from '@/components/common/Panel';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { SelectField } from '@/components/forms/SelectField';
import { cn } from '@/utils/cn';

import { AVAILABILITY_META } from '../constants/property-status';
import type { AvailabilityStatus, PublicationStatus } from '../types/property.types';
import { MANUAL_AVAILABILITY } from '../utils/property-rules';
import { AvailabilityBadge, WebsiteVisibility } from './PropertyStatusBadges';

interface PropertyStatusFieldsProps {
  /** Publication status saved on the property (DRAFT for a new one). */
  currentPublication: PublicationStatus;
  isNew: boolean;
  /** SOLD properties keep their availability; it changes only through Sales. */
  isSold: boolean;
  availability: AvailabilityStatus;
  onAvailabilityChange: (status: AvailabilityStatus) => void;
  publication: PublicationStatus;
  onPublicationChange: (status: PublicationStatus) => void;
  publishError?: string;
}

interface Choice {
  value: PublicationStatus;
  label: string;
  description: string;
}

const PUBLISH: Choice = {
  value: 'PUBLISHED',
  label: 'Publish to website',
  description: 'Listed while available or under negotiation. Needs at least one photo.',
};

/** Two choices: keep the current state, or the one change that applies to it. */
const getChoices = (current: PublicationStatus, isNew: boolean): [Choice, Choice] => {
  if (isNew || current === 'DRAFT') {
    return [
      {
        value: 'DRAFT',
        label: isNew ? 'Save as draft' : 'Keep as draft',
        description: 'Only your team can see it. Publish when it’s ready.',
      },
      PUBLISH,
    ];
  }
  if (current === 'PUBLISHED') {
    return [
      {
        value: 'PUBLISHED',
        label: 'Keep published',
        description: 'Stays listed on the website while it’s available.',
      },
      {
        value: 'UNPUBLISHED',
        label: 'Unpublish',
        description: 'Removed from the website. You can publish it again later.',
      },
    ];
  }
  return [
    { value: 'UNPUBLISHED', label: 'Keep unpublished', description: 'Stays off the website.' },
    PUBLISH,
  ];
};

const AVAILABILITY_OPTIONS = MANUAL_AVAILABILITY.map((status) => ({
  value: status,
  label: AVAILABILITY_META[status].label,
}));

export const PropertyStatusFields = ({
  currentPublication,
  isNew,
  isSold,
  availability,
  onAvailabilityChange,
  publication,
  onPublicationChange,
  publishError,
}: PropertyStatusFieldsProps) => {
  const groupName = useId();
  const choices = getChoices(currentPublication, isNew);

  return (
    <Panel title="Status" description="Availability and publication are set separately.">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="flex flex-col gap-3">
          {isSold ? (
            <div className="flex flex-col gap-1.5">
              <p className="text-sm font-semibold text-ink">Availability</p>
              <div>
                <AvailabilityBadge status="SOLD" />
              </div>
              <p className="text-sm text-ink-muted">
                Sold through a recorded sale. The status is locked and the property is kept with its
                sales history.
              </p>
            </div>
          ) : (
            <SelectField
              label="Availability"
              options={AVAILABILITY_OPTIONS}
              value={availability}
              hint="To mark it sold, record the sale in Sales."
              onChange={(event) => {
                onAvailabilityChange(event.target.value as AvailabilityStatus);
              }}
            />
          )}
          <div className="rounded-lg bg-surface-muted px-4 py-3">
            <WebsiteVisibility
              property={{ publicationStatus: publication, availabilityStatus: availability }}
              withReason
            />
          </div>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-sm font-semibold text-ink">Publication</legend>
          {publishError && <InlineAlert tone="danger">{publishError}</InlineAlert>}
          {choices.map((choice) => (
            <label
              key={choice.value}
              className={cn(
                'flex cursor-pointer gap-3 rounded-lg px-4 py-3 transition-[background-color,box-shadow] duration-150',
                'shadow-[inset_0_0_0_1px_var(--line)] hover:shadow-[inset_0_0_0_1px_var(--line-strong)]',
                'has-[:checked]:bg-accent-soft/50 has-[:checked]:shadow-[inset_0_0_0_2px_var(--accent)]',
                'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
              )}
            >
              <input
                type="radio"
                name={groupName}
                value={choice.value}
                checked={publication === choice.value}
                onChange={() => {
                  onPublicationChange(choice.value);
                }}
                className="mt-1 size-4 shrink-0 accent-accent outline-none"
              />
              <span className="min-w-0">
                <span className="block text-base font-semibold text-ink">{choice.label}</span>
                <span className="block text-sm text-ink-muted">{choice.description}</span>
              </span>
            </label>
          ))}
        </fieldset>
      </div>
    </Panel>
  );
};
