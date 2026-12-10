import type { PropertyCategory, PropertyType } from '../constants/property-catalog';
import type { AvailabilityStatus, PublicationStatus } from '../constants/property-status';

export type { PropertyCategory, PropertyType } from '../constants/property-catalog';
export type { AvailabilityStatus, PublicationStatus } from '../constants/property-status';

export const FACING_DIRECTIONS = [
  'NORTH',
  'NORTH_EAST',
  'EAST',
  'SOUTH_EAST',
  'SOUTH',
  'SOUTH_WEST',
  'WEST',
  'NORTH_WEST',
] as const;
export type FacingDirection = (typeof FACING_DIRECTIONS)[number];

export type PriceType = 'FIXED' | 'NEGOTIABLE';

export interface PropertyLocation {
  country: string;
  state: string;
  city: string;
  locality: string;
  address: string;
  pinCode: string;
  mapUrl: string | null;
  latitude: number | null;
  longitude: number | null;
}

/** Fields that do not apply to the property's category are null. */
export interface PropertySpecs {
  totalAreaSqft: number;
  builtUpAreaSqft: number | null;
  carpetAreaSqft: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  balconies: number | null;
  parkingSpaces: number | null;
  floorNumber: number | null;
  totalFloors: number | null;
  facing: FacingDirection | null;
}

export interface PropertyPricing {
  /** Asking price in rupees. */
  price: number;
  priceType: PriceType;
  /** Monthly maintenance in rupees. */
  maintenanceCharges: number | null;
}

export interface PropertyImage {
  id: string;
  /**
   * URL for photos that ship with the demo data. Null for photos uploaded in the browser,
   * which are stored as files locally and resolved by id.
   */
  src: string | null;
  width: number;
  height: number;
}

export interface Property {
  id: string;
  /** Human-readable, unique and permanent, e.g. PRP-00042. */
  referenceId: string;
  /** Internal name used by the team; never shown on the website. */
  name: string;
  /** Public listing headline. */
  title: string;
  /** Public listing description. */
  description: string;
  category: PropertyCategory;
  type: PropertyType;
  location: PropertyLocation;
  specs: PropertySpecs;
  pricing: PropertyPricing;
  /** Ordered as shown in the gallery. */
  images: PropertyImage[];
  featuredImageId: string | null;
  publicationStatus: PublicationStatus;
  availabilityStatus: AvailabilityStatus;
  /** Internal only; never shown on the website. */
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

/** Editable details (statuses and photos change through their own actions). */
export type PropertyInput = Pick<
  Property,
  | 'name'
  | 'title'
  | 'description'
  | 'category'
  | 'type'
  | 'location'
  | 'specs'
  | 'pricing'
  | 'internalNotes'
>;

export type PropertySort = 'newest' | 'oldest' | 'updated' | 'price-asc' | 'price-desc';

export type WebsiteVisibilityFilter = 'LIVE' | 'HIDDEN';

export interface PropertyListParams {
  search: string;
  category: PropertyCategory | null;
  type: PropertyType | null;
  city: string | null;
  availability: AvailabilityStatus | null;
  publication: PublicationStatus | null;
  visibility: WebsiteVisibilityFilter | null;
  minPrice: number | null;
  maxPrice: number | null;
  sort: PropertySort;
  page: number;
  pageSize: number;
}

export interface PropertyListResult {
  items: Property[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
  /** Counts per availability status for the current filters (ignoring the status filter). */
  availabilityCounts: Record<AvailabilityStatus | 'ALL', number>;
}
