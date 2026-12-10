import type { AvailabilityStatus, PropertyImage, PublicationStatus } from './property.types';

/**
 * A photo in the property form before saving: either one already saved on the property or a
 * newly chosen file shown from a temporary object URL.
 */
export type PhotoDraft =
  | { key: string; kind: 'existing'; image: PropertyImage }
  | { key: string; kind: 'new'; file: File; previewUrl: string };

/** Photos, cover and statuses edited alongside the details form. */
export interface PropertyFormExtras {
  photos: PhotoDraft[];
  /** Key of the cover photo; null = first photo. */
  coverKey: string | null;
  availability: AvailabilityStatus;
  /** Target publication status after saving. */
  publication: PublicationStatus;
}
