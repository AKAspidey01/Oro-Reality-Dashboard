import { useMutation, useQuery } from '@tanstack/react-query';

import { notificationKeys, notificationsApi } from '../api/notifications.api';

export const useNotifications = () =>
  useQuery({ queryKey: notificationKeys.all, queryFn: notificationsApi.list });

export const useNotificationActions = () => ({
  markRead: useMutation({ mutationFn: notificationsApi.markRead }),
  markAllRead: useMutation({ mutationFn: notificationsApi.markAllRead }),
  dismiss: useMutation({ mutationFn: notificationsApi.dismiss }),
});
