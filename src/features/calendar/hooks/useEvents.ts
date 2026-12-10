import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';

import { getErrorMessage } from '@/services/api/api-error';
import { toast } from '@/store/toast.store';

import { eventKeys, eventsApi } from '../api/events.api';
import type { EventInput, EventRangeParams } from '../api/events.api';
import { EVENT_STATUS_META } from '../constants/event-meta';
import type { EventStatus } from '../types/event.types';

// Cached queries refresh automatically after any demo-data write (see QueryProvider).

export const useEventsInRange = (params: EventRangeParams) =>
  useQuery({
    queryKey: eventKeys.range(params),
    queryFn: () => eventsApi.range(params),
    placeholderData: keepPreviousData,
  });

export const useUpcomingEvents = (limit = 6) =>
  useQuery({ queryKey: eventKeys.upcoming(limit), queryFn: () => eventsApi.upcoming(limit) });

export const useEvent = (id: string | null) =>
  useQuery({
    queryKey: eventKeys.detail(id ?? ''),
    queryFn: () => eventsApi.get(id ?? ''),
    enabled: id !== null,
  });

/** Errors surface in the form (field errors) — no toast. */
export const useSaveEvent = () =>
  useMutation({
    mutationFn: ({ id, input }: { id: string | null; input: EventInput }) =>
      id ? eventsApi.update(id, input) : eventsApi.create(input),
    onSuccess: (event, { id }) => {
      toast.success(id ? 'Event updated' : 'Event added', event.title);
    },
  });

export const useEventActions = () => ({
  setStatus: useMutation({
    mutationFn: ({ id, status }: { id: string; status: EventStatus }) =>
      eventsApi.setStatus(id, status),
    onSuccess: (event) => {
      toast.success(
        `Marked as ${EVENT_STATUS_META[event.status].label.toLowerCase()}`,
        event.title,
      );
    },
    onError: (error) => {
      toast.error('Event not updated', getErrorMessage(error));
    },
  }),
  remove: useMutation({
    mutationFn: ({ id }: { id: string; title: string }) => eventsApi.remove(id),
    onSuccess: (_, { title }) => {
      toast.success('Event deleted', title);
    },
    onError: (error) => {
      toast.error('Event not deleted', getErrorMessage(error));
    },
  }),
});
