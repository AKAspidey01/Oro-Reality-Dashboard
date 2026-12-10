// Public API of the Properties feature. Other modules import from '@/features/properties' only.
export { propertiesRoutes } from './routes';
export type {
  AvailabilityStatus,
  FacingDirection,
  Property,
  PropertyCategory,
  PropertyImage,
  PropertyType,
  PublicationStatus,
} from './types/property.types';
export {
  CATEGORY_OPTIONS,
  getCategoryLabel,
  getTypeLabel,
  getTypesForCategory,
  PROPERTY_CATALOG,
} from './constants/property-catalog';
export {
  AVAILABILITY_META,
  AVAILABILITY_STATUSES,
  PUBLICATION_META,
} from './constants/property-status';
export { isVisibleOnWebsite } from './utils/property-rules';
export { getCoverImage } from './utils/property-images';
export { formatArea, formatPropertyKind, formatShortLocation } from './utils/property-format';
export { PropertyPhoto } from './components/PropertyPhoto';
export { AvailabilityBadge, PublicationBadge } from './components/PropertyStatusBadges';
export { useProperty, usePropertyOptions } from './hooks/useProperties';
