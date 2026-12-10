import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { getErrorMessage } from '@/services/api/api-error';
import { toast } from '@/store/toast.store';

import { propertiesApi } from '../api/properties.api';
import type { PropertyFormExtras } from '../types/property-form.types';
import type { Property, PropertyInput } from '../types/property.types';

export type SavePhase = 'details' | 'photos' | 'status';

export const SAVE_PHASE_LABELS: Record<SavePhase, string> = {
  details: 'Saving details…',
  photos: 'Saving photos…',
  status: 'Updating status…',
};

interface SavePropertyArgs {
  /** The property being edited; undefined when creating. */
  existing: Property | undefined;
  input: PropertyInput;
  extras: PropertyFormExtras;
}

/** Thrown when the details were saved but a later step failed, so the caller can still navigate. */
export class PartialSaveError extends Error {
  readonly property: Property;

  constructor(property: Property, cause: unknown) {
    super(getErrorMessage(cause), { cause });
    this.name = 'PartialSaveError';
    this.property = property;
  }
}

const sameOrder = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id, index) => id === b[index]);

/**
 * Saves the form in order: details → removed photos → new photos → order → cover → status.
 * Removing before uploading keeps the 20-photo limit accurate; statuses come last because
 * publishing requires at least one saved photo.
 */
const saveProperty = async (
  { existing, input, extras }: SavePropertyArgs,
  onPhase: (phase: SavePhase) => void,
): Promise<Property> => {
  onPhase('details');
  let property = existing
    ? await propertiesApi.update(existing.id, input)
    : await propertiesApi.create(input, {
        availabilityStatus: extras.availability === 'SOLD' ? 'AVAILABLE' : extras.availability,
      });

  try {
    const keptIds = new Set(
      extras.photos.flatMap((photo) => (photo.kind === 'existing' ? [photo.image.id] : [])),
    );
    const removedIds = property.images.map((image) => image.id).filter((id) => !keptIds.has(id));
    const newPhotos = extras.photos.filter((photo) => photo.kind === 'new');

    if (removedIds.length > 0 || newPhotos.length > 0) onPhase('photos');
    for (const imageId of removedIds) {
      property = await propertiesApi.removeImage(property.id, imageId);
    }

    const idByKey = new Map<string, string>();
    if (newPhotos.length > 0) {
      property = await propertiesApi.addImages(
        property.id,
        newPhotos.map((photo) => photo.file),
      );
      // Uploaded photos are appended in the order given.
      const added = property.images.slice(-newPhotos.length);
      newPhotos.forEach((photo, index) => {
        const image = added[index];
        if (image) idByKey.set(photo.key, image.id);
      });
    }

    const resolveId = (key: string) =>
      extras.photos.find((photo) => photo.key === key)?.kind === 'existing'
        ? key
        : idByKey.get(key);

    const finalOrder = extras.photos
      .map((photo) => (photo.kind === 'existing' ? photo.image.id : idByKey.get(photo.key)))
      .filter((id): id is string => id !== undefined);
    if (
      finalOrder.length === property.images.length &&
      !sameOrder(
        finalOrder,
        property.images.map((image) => image.id),
      )
    ) {
      property = await propertiesApi.reorderImages(property.id, finalOrder);
    }

    const coverId = (extras.coverKey ? resolveId(extras.coverKey) : undefined) ?? finalOrder[0];
    if (coverId && coverId !== property.featuredImageId) {
      property = await propertiesApi.setFeaturedImage(property.id, coverId);
    }

    onPhase('status');
    if (
      property.availabilityStatus !== 'SOLD' &&
      extras.availability !== 'SOLD' &&
      extras.availability !== property.availabilityStatus
    ) {
      property = await propertiesApi.setAvailability(property.id, extras.availability);
    }
    if (extras.publication !== property.publicationStatus) {
      if (extras.publication === 'PUBLISHED') {
        property = await propertiesApi.setPublication(property.id, 'PUBLISHED');
      } else if (
        extras.publication === 'UNPUBLISHED' &&
        property.publicationStatus === 'PUBLISHED'
      ) {
        property = await propertiesApi.setPublication(property.id, 'UNPUBLISHED');
      }
    }
  } catch (error) {
    throw new PartialSaveError(property, error);
  }

  return property;
};

/** Create or update a property together with its photos and statuses. */
export const useSaveProperty = () => {
  const [phase, setPhase] = useState<SavePhase>('details');

  const mutation = useMutation({
    mutationFn: (args: SavePropertyArgs) => saveProperty(args, setPhase),
    onSuccess: (property, { existing }) => {
      if (existing) {
        toast.success('Changes saved', property.title);
      } else {
        toast.success(
          'Property created',
          property.publicationStatus === 'PUBLISHED'
            ? `${property.referenceId} is published.`
            : `${property.referenceId} is saved as a draft.`,
        );
      }
    },
    onError: (error) => {
      if (error instanceof PartialSaveError) {
        toast.error('Details saved, but not everything else', error.message);
      }
    },
  });

  return { ...mutation, phase };
};
