/**
 * Business rules for property visibility and status changes. The backend must enforce the
 * same rules (docs/backend/properties.md); the UI uses them to explain and pre-empt errors.
 */
import type { AvailabilityStatus, Property, PublicationStatus } from '../types/property.types';

/** Availability states that may appear on the public website when published. */
export const PUBLIC_AVAILABILITY: readonly AvailabilityStatus[] = [
  'AVAILABLE',
  'UNDER_NEGOTIATION',
];

/**
 * Website visibility is derived, never stored: a property is listed publicly only when it is
 * PUBLISHED and AVAILABLE or UNDER_NEGOTIATION. Marking a property SOLD (or RESERVED, or
 * INACTIVE) therefore removes it from the website immediately.
 */
export const isVisibleOnWebsite = (
  property: Pick<Property, 'publicationStatus' | 'availabilityStatus'>,
): boolean =>
  property.publicationStatus === 'PUBLISHED' &&
  PUBLIC_AVAILABILITY.includes(property.availabilityStatus);

/** Plain-language reason a property is or isn't on the website. */
export const getVisibilityReason = (
  property: Pick<Property, 'publicationStatus' | 'availabilityStatus'>,
): string => {
  if (isVisibleOnWebsite(property)) return 'Listed on the public website.';
  if (property.publicationStatus === 'DRAFT')
    return 'Drafts are never shown. Publish it to list it.';
  if (property.publicationStatus === 'UNPUBLISHED')
    return 'Unpublished. Publish it to list it again.';
  switch (property.availabilityStatus) {
    case 'RESERVED':
      return 'Reserved properties are hidden from the website.';
    case 'SOLD':
      return 'Sold properties are removed from the website automatically.';
    case 'INACTIVE':
      return 'Inactive properties are never shown on the website.';
    default:
      return 'Hidden from the website.';
  }
};

/** Availability the admin can set from the Properties module. SOLD comes only from a sale. */
export const MANUAL_AVAILABILITY: readonly AvailabilityStatus[] = [
  'AVAILABLE',
  'UNDER_NEGOTIATION',
  'RESERVED',
  'INACTIVE',
];

export const canChangeAvailability = (property: Pick<Property, 'availabilityStatus'>): boolean =>
  property.availabilityStatus !== 'SOLD';

/** Sold properties are kept permanently with their sales history. */
export const canDeleteProperty = (property: Pick<Property, 'availabilityStatus'>): boolean =>
  property.availabilityStatus !== 'SOLD';

export type PublicationAction = Extract<PublicationStatus, 'PUBLISHED' | 'UNPUBLISHED'>;

/** Publishing makes a listing eligible for the website; unpublishing withdraws it. */
export const getNextPublicationAction = (
  property: Pick<Property, 'publicationStatus'>,
): PublicationAction => (property.publicationStatus === 'PUBLISHED' ? 'UNPUBLISHED' : 'PUBLISHED');

/** Reasons a property can't be published yet (empty when it can). */
export const getPublishBlockers = (property: Pick<Property, 'images'>): string[] => {
  const blockers: string[] = [];
  if (property.images.length === 0) blockers.push('Add at least one photo.');
  return blockers;
};

export const NEW_PROPERTY_STATUS = {
  publicationStatus: 'DRAFT',
  availabilityStatus: 'AVAILABLE',
} as const satisfies Pick<Property, 'publicationStatus' | 'availabilityStatus'>;
