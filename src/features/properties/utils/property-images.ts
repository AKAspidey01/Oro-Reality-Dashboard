import type { PropertyImage } from '../types/property.types';

/** The cover photo, or the first photo when no cover is set. */
export const getCoverImage = (property: {
  images: readonly PropertyImage[];
  featuredImageId: string | null;
}): PropertyImage | null =>
  property.images.find((image) => image.id === property.featuredImageId) ??
  property.images[0] ??
  null;
