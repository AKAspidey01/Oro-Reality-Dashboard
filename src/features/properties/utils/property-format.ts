import { formatCurrency, formatNumber } from '@/utils/format';

import { getTypeLabel } from '../constants/property-catalog';
import type { FacingDirection, Property } from '../types/property.types';

export const formatArea = (sqft: number): string => `${formatNumber(sqft)} sq ft`;

/** "3 BHK Apartment" for homes, the type alone otherwise. */
export const formatPropertyKind = (property: Pick<Property, 'type' | 'specs'>): string => {
  const type = getTypeLabel(property.type);
  return property.specs.bedrooms
    ? `${String(property.specs.bedrooms)} BHK ${type.toLowerCase()}`
    : type;
};

/** "Madhapur, Hyderabad" */
export const formatShortLocation = (property: Pick<Property, 'location'>): string =>
  [property.location.locality, property.location.city].filter(Boolean).join(', ');

export const formatPricePerSqft = (property: Pick<Property, 'pricing' | 'specs'>): string | null =>
  property.specs.totalAreaSqft > 0
    ? `${formatCurrency(Math.round(property.pricing.price / property.specs.totalAreaSqft))} / sq ft`
    : null;

export const FACING_LABELS: Record<FacingDirection, string> = {
  NORTH: 'North',
  NORTH_EAST: 'North-east',
  EAST: 'East',
  SOUTH_EAST: 'South-east',
  SOUTH: 'South',
  SOUTH_WEST: 'South-west',
  WEST: 'West',
  NORTH_WEST: 'North-west',
};
