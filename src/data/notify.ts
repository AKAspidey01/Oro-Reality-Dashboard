import type { AppNotification } from '@/features/notifications';

import type { DemoDatabase } from './demo-db';
import { newId, nowIso } from './demo-db';

const MAX_NOTIFICATIONS = 50;

/** Adds an unread notification inside a `demoDb.write` transaction. */
export const pushNotification = (
  db: DemoDatabase,
  notification: Pick<AppNotification, 'type' | 'title' | 'message' | 'link'>,
): void => {
  db.notifications.unshift({ ...notification, id: newId(), createdAt: nowIso(), read: false });
  db.notifications = db.notifications.slice(0, MAX_NOTIFICATIONS);
};
