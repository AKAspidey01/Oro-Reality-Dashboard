import { demoDb, respond } from '@/data/demo-db';

import type { AppNotification } from '../types/notification.types';

export const notificationKeys = {
  all: ['notifications'] as const,
};

export const notificationsApi = {
  /** Newest first. */
  list: (): Promise<AppNotification[]> =>
    respond(
      structuredClone(demoDb.read().notifications).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt),
      ),
    ),

  markRead: (id: string): Promise<void> => {
    demoDb.write((db) => {
      const notification = db.notifications.find((candidate) => candidate.id === id);
      if (notification) notification.read = true;
    });
    return respond(undefined);
  },

  markAllRead: (): Promise<void> => {
    demoDb.write((db) => {
      for (const notification of db.notifications) notification.read = true;
    });
    return respond(undefined);
  },

  dismiss: (id: string): Promise<void> => {
    demoDb.write((db) => {
      db.notifications = db.notifications.filter((candidate) => candidate.id !== id);
    });
    return respond(undefined);
  },
};
