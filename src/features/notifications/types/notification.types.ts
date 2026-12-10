export type NotificationType = 'LEAD' | 'SALE' | 'EVENT' | 'PROPERTY' | 'PAYMENT';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  /** In-app path to open, e.g. a lead or sale detail page. */
  link: string | null;
  createdAt: string;
  read: boolean;
}
