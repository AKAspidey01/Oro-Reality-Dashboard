/**
 * Properties API. Frontend-only: records live in the demo data store (src/data) and uploaded
 * photos in the browser's IndexedDB. It behaves like the planned backend — it enforces the
 * status and visibility rules itself rather than trusting the UI — so swapping in HTTP calls
 * later changes only this file. Contract: docs/backend/properties.md.
 */
import { demoDb, newId, notFound, nowIso, respond } from '@/data/demo-db';
import type { LeadStatus } from '@/features/leads';
import type { SaleStatus } from '@/features/sales';
import { ApiError } from '@/services/api/api-error';
import { localDb } from '@/services/local/indexed-db';
import { resizeImage } from '@/utils/image';

import { AVAILABILITY_STATUSES } from '../constants/property-status';
import type {
  AvailabilityStatus,
  Property,
  PropertyImage,
  PropertyInput,
  PropertyListParams,
  PropertyListResult,
} from '../types/property.types';
import {
  canChangeAvailability,
  canDeleteProperty,
  getPublishBlockers,
  isVisibleOnWebsite,
  MANUAL_AVAILABILITY,
  NEW_PROPERTY_STATUS,
} from '../utils/property-rules';
import type { PublicationAction } from '../utils/property-rules';

export const propertyKeys = {
  all: ['properties'] as const,
  lists: () => [...propertyKeys.all, 'list'] as const,
  list: (params: PropertyListParams) => [...propertyKeys.lists(), params] as const,
  options: () => [...propertyKeys.all, 'options'] as const,
  details: () => [...propertyKeys.all, 'detail'] as const,
  detail: (id: string) => [...propertyKeys.details(), id] as const,
  cities: () => [...propertyKeys.all, 'cities'] as const,
  sales: (id: string) => [...propertyKeys.all, 'sales', id] as const,
  leads: (id: string) => [...propertyKeys.all, 'leads', id] as const,
};

export const PHOTO_LIMITS = {
  maxPhotos: 20,
  maxFileBytes: 15 * 1024 * 1024,
  acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'],
} as const;

const FULL_IMAGE_MAX_PX = 1920;
const THUMB_IMAGE_MAX_PX = 640;

/** Uploaded photo bytes, kept in IndexedDB (too large for localStorage). */
interface StoredImage {
  id: string;
  propertyId: string;
  full: Blob;
  thumb: Blob;
  createdAt: string;
}

const PROPERTY = 'property';

const findProperty = (properties: Property[], id: string): Property => {
  const property = properties.find((candidate) => candidate.id === id);
  if (!property) throw notFound(PROPERTY);
  return property;
};

/** Applies `change` to one property inside a demo-db transaction and returns the result. */
const updateProperty = (id: string, change: (property: Property) => void): Promise<Property> =>
  respond(
    demoDb.write((db) => {
      const property = findProperty(db.properties, id);
      change(property);
      property.updatedAt = nowIso();
      return structuredClone(property);
    }),
  );

const normalise = (value: string) => value.trim().toLowerCase();

const matchesSearch = (property: Property, search: string): boolean => {
  if (!search) return true;
  const haystack = [
    property.referenceId,
    property.name,
    property.title,
    property.location.locality,
    property.location.city,
    property.location.address,
    property.location.pinCode,
  ]
    .join(' ')
    .toLowerCase();
  return normalise(search)
    .split(/\s+/)
    .every((term) => haystack.includes(term));
};

const SORTERS: Record<PropertyListParams['sort'], (a: Property, b: Property) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
  updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  'price-asc': (a, b) => a.pricing.price - b.pricing.price,
  'price-desc': (a, b) => b.pricing.price - a.pricing.price,
};

const deleteStoredImages = async (imageIds: readonly string[]): Promise<void> => {
  if (imageIds.length === 0) return;
  await localDb.write(['propertyImages'], (transaction) => {
    const store = transaction.objectStore('propertyImages');
    for (const id of imageIds) store.delete(id);
  });
};

export const propertiesApi = {
  list: (params: PropertyListParams): Promise<PropertyListResult> => {
    const all = demoDb.read().properties;

    // Every filter except availability, so the status tabs can show counts.
    const filtered = all.filter(
      (property) =>
        matchesSearch(property, params.search) &&
        (!params.category || property.category === params.category) &&
        (!params.type || property.type === params.type) &&
        (!params.city || normalise(property.location.city) === normalise(params.city)) &&
        (!params.publication || property.publicationStatus === params.publication) &&
        (!params.visibility || isVisibleOnWebsite(property) === (params.visibility === 'LIVE')) &&
        (params.minPrice === null || property.pricing.price >= params.minPrice) &&
        (params.maxPrice === null || property.pricing.price <= params.maxPrice),
    );

    const availabilityCounts = Object.fromEntries([
      ['ALL', filtered.length],
      ...AVAILABILITY_STATUSES.map((status) => [
        status,
        filtered.filter((property) => property.availabilityStatus === status).length,
      ]),
    ]) as PropertyListResult['availabilityCounts'];

    const matching = (
      params.availability
        ? filtered.filter((property) => property.availabilityStatus === params.availability)
        : filtered
    ).sort(SORTERS[params.sort]);

    const pageCount = Math.max(1, Math.ceil(matching.length / params.pageSize));
    const page = Math.min(Math.max(1, params.page), pageCount);
    const start = (page - 1) * params.pageSize;

    return respond({
      items: structuredClone(matching.slice(start, start + params.pageSize)),
      total: matching.length,
      page,
      pageSize: params.pageSize,
      pageCount,
      availabilityCounts,
    });
  },

  /** Every property, sorted by name — for pickers in leads, sales and calendar forms. */
  all: (): Promise<Property[]> =>
    respond(structuredClone(demoDb.read().properties).sort((a, b) => a.name.localeCompare(b.name))),

  get: (id: string): Promise<Property> =>
    respond(structuredClone(findProperty(demoDb.read().properties, id))),

  /** Distinct cities, for the location filter and address suggestions. */
  cities: (): Promise<string[]> => {
    const byKey = new Map(
      demoDb
        .read()
        .properties.map((property) => [
          normalise(property.location.city),
          property.location.city.trim(),
        ]),
    );
    return respond([...byKey.values()].sort((a, b) => a.localeCompare(b)));
  },

  /**
   * New properties start as DRAFT + AVAILABLE and are never auto-published. A different
   * starting availability (not SOLD) may be chosen; publish separately once photos exist.
   */
  create: (
    input: PropertyInput,
    options: { availabilityStatus?: AvailabilityStatus } = {},
  ): Promise<Property> => {
    const availability = options.availabilityStatus ?? NEW_PROPERTY_STATUS.availabilityStatus;
    if (!MANUAL_AVAILABILITY.includes(availability)) {
      throw new ApiError('Record a sale in Sales to mark a property as sold.', { status: 409 });
    }
    return respond(
      demoDb.write((db) => {
        const now = nowIso();
        const property: Property = {
          ...input,
          id: newId(),
          referenceId: demoDb.nextReference(db, 'property'),
          images: [],
          featuredImageId: null,
          publicationStatus: NEW_PROPERTY_STATUS.publicationStatus,
          availabilityStatus: availability,
          createdAt: now,
          updatedAt: now,
          publishedAt: null,
        };
        db.properties.push(property);
        return structuredClone(property);
      }),
    );
  },

  /** Updates details only. Statuses and photos change through their dedicated actions. */
  update: (id: string, input: PropertyInput): Promise<Property> =>
    updateProperty(id, (property) => {
      Object.assign(property, input);
    }),

  setPublication: (id: string, action: PublicationAction): Promise<Property> =>
    updateProperty(id, (property) => {
      if (action === 'PUBLISHED') {
        const blockers = getPublishBlockers(property);
        if (blockers.length > 0) {
          throw new ApiError(`This property can’t be published yet. ${blockers.join(' ')}`, {
            status: 409,
          });
        }
        property.publicationStatus = 'PUBLISHED';
        property.publishedAt ??= nowIso();
        return;
      }
      if (property.publicationStatus !== 'PUBLISHED') {
        throw new ApiError('Only published properties can be unpublished.', { status: 409 });
      }
      property.publicationStatus = 'UNPUBLISHED';
    }),

  setAvailability: (id: string, status: AvailabilityStatus): Promise<Property> =>
    updateProperty(id, (property) => {
      if (!canChangeAvailability(property)) {
        throw new ApiError('Sold properties keep their status; it changes only through Sales.', {
          status: 409,
        });
      }
      if (!MANUAL_AVAILABILITY.includes(status)) {
        throw new ApiError('Record a sale in Sales to mark a property as sold.', { status: 409 });
      }
      property.availabilityStatus = status;
    }),

  /**
   * Permanently deletes a property and its photos. Properties with any sale record (including
   * every SOLD property) are kept for the sales history. Leads and events that referenced the
   * property stay, without the link.
   */
  remove: async (id: string): Promise<void> => {
    const removed = demoDb.write((db) => {
      const property = findProperty(db.properties, id);
      if (!canDeleteProperty(property)) {
        throw new ApiError(
          'Sold properties are kept with their sales history and can’t be deleted.',
          { status: 409 },
        );
      }
      if (db.sales.some((sale) => sale.propertyId === id)) {
        throw new ApiError(
          'This property has a sale record, so it’s kept for the sales history. Mark it Inactive instead.',
          { status: 409 },
        );
      }
      db.properties = db.properties.filter((candidate) => candidate.id !== id);
      for (const lead of db.leads) if (lead.propertyId === id) lead.propertyId = null;
      for (const event of db.events) if (event.propertyId === id) event.propertyId = null;
      return property;
    });
    await deleteStoredImages(
      removed.images.filter((image) => image.src === null).map((image) => image.id),
    );
  },

  addImages: async (id: string, files: readonly File[]): Promise<Property> => {
    const property = findProperty(demoDb.read().properties, id);
    if (property.images.length + files.length > PHOTO_LIMITS.maxPhotos) {
      throw new ApiError(`A property can have up to ${String(PHOTO_LIMITS.maxPhotos)} photos.`, {
        status: 400,
      });
    }
    for (const file of files) {
      if (!(PHOTO_LIMITS.acceptedTypes as readonly string[]).includes(file.type)) {
        throw new ApiError(`${file.name} isn’t a JPG, PNG or WebP image.`, { status: 400 });
      }
      if (file.size > PHOTO_LIMITS.maxFileBytes) {
        throw new ApiError(`${file.name} is larger than 15 MB.`, { status: 400 });
      }
    }

    const now = nowIso();
    const stored: (StoredImage & { width: number; height: number })[] = [];
    for (const file of files) {
      const [full, thumb] = await Promise.all([
        resizeImage(file, FULL_IMAGE_MAX_PX),
        resizeImage(file, THUMB_IMAGE_MAX_PX, 0.78),
      ]);
      stored.push({
        id: newId(),
        propertyId: id,
        full: full.blob,
        thumb: thumb.blob,
        width: full.width,
        height: full.height,
        createdAt: now,
      });
    }

    await localDb.write(['propertyImages'], (transaction) => {
      const imageStore = transaction.objectStore('propertyImages');
      for (const { width: _width, height: _height, ...image } of stored) imageStore.put(image);
    });

    return updateProperty(id, (draft) => {
      draft.images.push(
        ...stored.map(({ id: imageId, width, height }): PropertyImage => ({
          id: imageId,
          src: null,
          width,
          height,
        })),
      );
      draft.featuredImageId ??= draft.images[0]?.id ?? null;
    });
  },

  removeImage: async (id: string, imageId: string): Promise<Property> => {
    const property = await updateProperty(id, (draft) => {
      draft.images = draft.images.filter((image) => image.id !== imageId);
      if (draft.featuredImageId === imageId) draft.featuredImageId = draft.images[0]?.id ?? null;
    });
    await deleteStoredImages([imageId]);
    return property;
  },

  reorderImages: (id: string, orderedIds: readonly string[]): Promise<Property> =>
    updateProperty(id, (draft) => {
      const byId = new Map(draft.images.map((image) => [image.id, image]));
      const images = orderedIds
        .map((imageId) => byId.get(imageId))
        .filter((image): image is PropertyImage => image !== undefined);
      if (images.length !== draft.images.length) {
        throw new ApiError('The photo order is out of date. Reload and try again.', {
          status: 409,
        });
      }
      draft.images = images;
    }),

  setFeaturedImage: (id: string, imageId: string): Promise<Property> =>
    updateProperty(id, (draft) => {
      if (!draft.images.some((image) => image.id === imageId)) {
        throw new ApiError('That photo no longer exists.', { status: 404 });
      }
      draft.featuredImageId = imageId;
    }),

  /** Bytes of an uploaded photo. Demo photos have a `src` URL instead. */
  getImageBlob: async (imageId: string, variant: 'thumb' | 'full'): Promise<Blob | null> => {
    const image = await localDb.get<StoredImage>('propertyImages', imageId);
    return image ? image[variant] : null;
  },

  /** Sales recorded for a property, newest first (read-only summary for the detail page). */
  salesForProperty: (id: string): Promise<PropertySaleSummary[]> => {
    const db = demoDb.read();
    return respond(
      db.sales
        .filter((sale) => sale.propertyId === id)
        .sort((a, b) => b.saleDate.localeCompare(a.saleDate))
        .map((sale) => ({
          id: sale.id,
          referenceId: sale.referenceId,
          status: sale.status,
          finalPrice: sale.finalPrice,
          saleDate: sale.saleDate,
          customerId: sale.customerId,
          customerName:
            db.customers.find((customer) => customer.id === sale.customerId)?.fullName ??
            'Customer',
        })),
    );
  },

  /** Leads interested in a property, newest first (read-only summary for the detail page). */
  leadsForProperty: (id: string): Promise<PropertyLeadSummary[]> =>
    respond(
      demoDb
        .read()
        .leads.filter((lead) => lead.propertyId === id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((lead) => ({
          id: lead.id,
          referenceId: lead.referenceId,
          fullName: lead.fullName,
          status: lead.status,
          createdAt: lead.createdAt,
        })),
    ),
};

export interface PropertySaleSummary {
  id: string;
  referenceId: string;
  status: SaleStatus;
  finalPrice: number;
  /** YYYY-MM-DD */
  saleDate: string;
  customerId: string;
  customerName: string;
}

export interface PropertyLeadSummary {
  id: string;
  referenceId: string;
  fullName: string;
  status: LeadStatus;
  createdAt: string;
}
