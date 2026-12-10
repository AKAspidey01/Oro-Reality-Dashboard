import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '@/utils/cn';

import { CALENDAR_VIEWS } from '../utils/calendar-dates';
import type { CalendarView } from '../utils/calendar-dates';

interface CalendarToolbarProps {
  view: CalendarView;
  title: string;
  onToday: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onViewChange: (view: CalendarView) => void;
}

const UNIT_LABEL: Record<CalendarView, string> = { month: 'month', week: 'week', day: 'day' };

const OUTLINE =
  'inline-flex h-10 items-center justify-center bg-surface text-ink focus-ring transition-colors duration-150 hover:bg-surface-muted';

/** Period navigation (left), period title (centre) and view switcher (right). */
export const CalendarToolbar = ({
  view,
  title,
  onToday,
  onPrevious,
  onNext,
  onViewChange,
}: CalendarToolbarProps) => (
  <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
    <div className="flex items-center gap-2.5">
      <div className="flex divide-x divide-line overflow-hidden rounded-md border border-line">
        <button
          type="button"
          aria-label={`Previous ${UNIT_LABEL[view]}`}
          onClick={onPrevious}
          className={cn(OUTLINE, 'w-11')}
        >
          <ChevronLeft className="size-4.5" strokeWidth={2} aria-hidden />
        </button>
        <button
          type="button"
          aria-label={`Next ${UNIT_LABEL[view]}`}
          onClick={onNext}
          className={cn(OUTLINE, 'w-11')}
        >
          <ChevronRight className="size-4.5" strokeWidth={2} aria-hidden />
        </button>
      </div>
      <button
        type="button"
        onClick={onToday}
        className={cn(OUTLINE, 'rounded-md border border-line px-5 text-sm font-semibold')}
      >
        Today
      </button>
    </div>

    <h2
      className="order-first text-center text-lg font-semibold tracking-[0.06em] text-ink uppercase sm:order-none sm:text-xl"
      aria-live="polite"
    >
      {title}
    </h2>

    <div
      role="group"
      aria-label="Calendar view"
      className="flex divide-x divide-line justify-self-start overflow-hidden rounded-md border border-line sm:justify-self-end"
    >
      {CALENDAR_VIEWS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={view === option.value}
          onClick={() => {
            onViewChange(option.value);
          }}
          className={cn(
            'h-10 min-w-20 px-5 text-sm font-semibold focus-ring transition-colors duration-200 ease-out-soft',
            view === option.value
              ? 'bg-accent text-white'
              : 'bg-surface text-ink-muted hover:bg-surface-muted hover:text-ink',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  </div>
);
