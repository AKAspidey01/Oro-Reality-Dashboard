import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getErrorMessage } from '@/services/api/api-error';
import { toast } from '@/store/toast.store';

import { propertiesApi, propertyKeys } from '../api/properties.api';
import { AVAILABILITY_META } from '../constants/property-status';
import type { AvailabilityStatus, Property, PropertyListParams } from '../types/property.types';
import type { PublicationAction } from '../utils/property-rules';

export const useProperties = (params: PropertyListParams) =>
  useQuery({
    queryKey: propertyKeys.list(params),
    queryFn: () => propertiesApi.list(params),
    // Keep showing the current page while the next filters load (no flash of empty state).
    placeholderData: keepPreviousData,
  });

export const useProperty = (id: string) =>
  useQuery({
    queryKey: propertyKeys.detail(id),
    queryFn: () => propertiesApi.get(id),
  });

/** All properties, for pickers in other modules (leads, sales, calendar). */
export const usePropertyOptions = () =>
  useQuery({
    queryKey: propertyKeys.options(),
    queryFn: propertiesApi.all,
  });

export const usePropertyCities = () =>
  useQuery({
    queryKey: propertyKeys.cities(),
    queryFn: propertiesApi.cities,
  });

/** Stores the returned property and refreshes every list and derived query. */
const useSyncProperty = () => {
  const queryClient = useQueryClient();
  return (property: Property) => {
    queryClient.setQueryData(propertyKeys.detail(property.id), property);
    void queryClient.invalidateQueries({ queryKey: propertyKeys.lists() });
    void queryClient.invalidateQueries({ queryKey: propertyKeys.cities() });
  };
};

const showError = (title: string) => (error: unknown) => {
  toast.error(title, getErrorMessage(error));
};

/** Sales recorded for a property (read-only summary). */
export const usePropertySales = (id: string) =>
  useQuery({
    queryKey: propertyKeys.sales(id),
    queryFn: () => propertiesApi.salesForProperty(id),
  });

/** Leads interested in a property (read-only summary). */
export const usePropertyLeads = (id: string) =>
  useQuery({
    queryKey: propertyKeys.leads(id),
    queryFn: () => propertiesApi.leadsForProperty(id),
  });

export const useSetPublication = (id: string) => {
  const sync = useSyncProperty();
  return useMutation({
    mutationFn: (action: PublicationAction) => propertiesApi.setPublication(id, action),
    onSuccess: (property) => {
      sync(property);
      toast.success(property.publicationStatus === 'PUBLISHED' ? 'Published' : 'Unpublished');
    },
    onError: showError('Publication status not changed'),
  });
};

export const useSetAvailability = (id: string) => {
  const sync = useSyncProperty();
  return useMutation({
    mutationFn: (status: AvailabilityStatus) => propertiesApi.setAvailability(id, status),
    onSuccess: (property) => {
      sync(property);
      toast.success(
        `Marked as ${AVAILABILITY_META[property.availabilityStatus].label.toLowerCase()}`,
      );
    },
    onError: showError('Availability not changed'),
  });
};

export const useDeleteProperty = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (property: Property) => propertiesApi.remove(property.id),
    onSuccess: (_, property) => {
      queryClient.removeQueries({ queryKey: propertyKeys.detail(property.id) });
      void queryClient.invalidateQueries({ queryKey: propertyKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: propertyKeys.cities() });
      toast.success('Property deleted', `${property.referenceId} and its photos were removed.`);
    },
    onError: showError('Property not deleted'),
  });
};

export const usePropertyPhotos = (id: string) => {
  const sync = useSyncProperty();
  const onError = showError('Photos not updated');

  return {
    add: useMutation({
      mutationFn: (files: readonly File[]) => propertiesApi.addImages(id, files),
      onSuccess: (property, files) => {
        sync(property);
        toast.success(files.length === 1 ? 'Photo added' : `${String(files.length)} photos added`);
      },
      onError,
    }),
    remove: useMutation({
      mutationFn: (imageId: string) => propertiesApi.removeImage(id, imageId),
      onSuccess: (property) => {
        sync(property);
        toast.success('Photo removed');
      },
      onError,
    }),
    reorder: useMutation({
      mutationFn: (orderedIds: readonly string[]) => propertiesApi.reorderImages(id, orderedIds),
      onSuccess: sync,
      onError,
    }),
    setFeatured: useMutation({
      mutationFn: (imageId: string) => propertiesApi.setFeaturedImage(id, imageId),
      onSuccess: (property) => {
        sync(property);
        toast.success('Cover photo updated');
      },
      onError,
    }),
  };
};
