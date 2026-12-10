// Public API of the Calendar feature. Other modules import from '@/features/calendar' only.
export { calendarRoutes } from './routes';
export type { CalendarEvent, EventReminder, EventStatus, EventType } from './types/event.types';
export {
  EVENT_STATUS_META,
  EVENT_TYPE_META,
  EVENT_TYPES,
  MANUAL_EVENT_TYPES,
} from './constants/event-meta';
export { useUpcomingEvents } from './hooks/useEvents';
export { MiniCalendar } from './components/MiniCalendar';
