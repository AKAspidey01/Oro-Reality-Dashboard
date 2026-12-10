import { cn } from '@/utils/cn';

import type { EventType } from '../types/event.types';
import { EVENT_ICONS, eventColorStyle } from '../utils/event-style';

const SIZES = {
  sm: { box: 'size-5 rounded-[0.3125rem]', icon: 'size-3' },
  md: { box: 'size-7 rounded-md', icon: 'size-4' },
} as const;

/** Solid rounded square in the event's colour with its type glyph (decorative). */
export const EventIconBadge = ({
  type,
  size = 'md',
  className,
}: {
  type: EventType;
  size?: keyof typeof SIZES;
  className?: string;
}) => {
  const Icon = EVENT_ICONS[type];
  return (
    <span
      aria-hidden
      style={eventColorStyle(type)}
      className={cn(
        'inline-grid shrink-0 place-items-center bg-(--event-color) text-white shadow-[0_2px_6px_-2px_var(--event-color)]',
        SIZES[size].box,
        className,
      )}
    >
      <Icon className={SIZES[size].icon} strokeWidth={2.25} />
    </span>
  );
};
