import {
  BadgeCheck,
  BellRing,
  BriefcaseBusiness,
  ClipboardCheck,
  Handshake,
  MapPin,
  PhoneCall,
  UsersRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CSSProperties } from 'react';

import type { EventWithLinks } from '../api/events.api';
import { EVENT_TYPE_META } from '../constants/event-meta';
import type { EventStatus, EventType } from '../types/event.types';

/** Exposes the event type's colour as `--event-color` for chips, bars and dots. */
export const eventColorStyle = (type: EventType): CSSProperties =>
  ({ '--event-color': EVENT_TYPE_META[type].color }) as CSSProperties;

/** One glyph per event type, shown in the coloured badge beside every event. */
export const EVENT_ICONS: Record<EventType, LucideIcon> = {
  SITE_VISIT: MapPin,
  CUSTOMER_MEETING: UsersRound,
  FOLLOW_UP: PhoneCall,
  INSPECTION: ClipboardCheck,
  SALES_APPOINTMENT: Handshake,
  BUSINESS: BriefcaseBusiness,
  REMINDER: BellRing,
  SALE: BadgeCheck,
};

/** Pastel wash: the event colour fading downward into the surface. */
export const EVENT_WASH =
  'bg-[linear-gradient(180deg,color-mix(in_srgb,var(--event-color)_30%,var(--surface))_0%,color-mix(in_srgb,var(--event-color)_4%,var(--surface))_100%)]';

/** Tinted gradient surface shared by every event block. */
export const EVENT_SURFACE =
  'bg-[linear-gradient(180deg,color-mix(in_srgb,var(--event-color)_22%,var(--surface)),color-mix(in_srgb,var(--event-color)_8%,var(--surface)))] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--event-color)_18%,transparent)]';

/** Completed events recede; cancelled events are struck through. */
export const eventStatusClass = (status: EventStatus): string => {
  if (status === 'CANCELLED') return 'opacity-55 [&_.event-title]:line-through';
  if (status === 'COMPLETED') return 'opacity-75';
  return '';
};

/** The person or property an event is about, for compact lists. */
export const linkedRecordName = (event: EventWithLinks): string | null =>
  event.links.lead?.name ?? event.links.customer?.name ?? event.links.property?.name ?? null;
