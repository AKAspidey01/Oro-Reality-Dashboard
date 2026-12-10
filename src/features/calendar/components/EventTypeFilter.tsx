import { cn } from '@/utils/cn';

import { EVENT_TYPE_META, EVENT_TYPES } from '../constants/event-meta';
import type { EventType } from '../types/event.types';
import { eventColorStyle } from '../utils/event-style';

interface EventTypeFilterProps {
  selected: readonly EventType[];
  onChange: (types: EventType[]) => void;
}

/** Multi-select type chips. Nothing selected means every type is shown. */
export const EventTypeFilter = ({ selected, onChange }: EventTypeFilterProps) => {
  const toggle = (type: EventType) => {
    onChange(
      selected.includes(type) ? selected.filter((value) => value !== type) : [...selected, type],
    );
  };

  return (
    <div
      role="group"
      aria-label="Show event types"
      className="-mx-1 flex [scrollbar-width:none] gap-1.5 overflow-x-auto px-1 pb-1"
    >
      {EVENT_TYPES.map((type) => {
        const active = selected.includes(type);
        return (
          <button
            key={type}
            type="button"
            aria-pressed={active}
            onClick={() => {
              toggle(type);
            }}
            style={eventColorStyle(type)}
            className={cn(
              'inline-flex h-8 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-semibold whitespace-nowrap focus-ring transition-[background-color,color,box-shadow] duration-150',
              active
                ? 'bg-surface text-ink shadow-pill'
                : 'text-ink-muted hover:bg-surface/60 hover:text-ink',
            )}
          >
            <span aria-hidden className="size-2 rounded-full bg-(--event-color)" />
            {EVENT_TYPE_META[type].label}
          </button>
        );
      })}
      {selected.length > 0 && (
        <button
          type="button"
          onClick={() => {
            onChange([]);
          }}
          className="ml-1 shrink-0 rounded-sm px-1 text-sm font-semibold text-accent focus-ring hover:underline"
        >
          Show all
        </button>
      )}
    </div>
  );
};
