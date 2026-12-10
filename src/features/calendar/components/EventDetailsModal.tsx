import {
  CalendarClock,
  Check,
  ChevronRight,
  MapPin,
  Pencil,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { Skeleton } from '@/components/feedback/Skeleton';
import { ConfirmDialog } from '@/components/overlays/ConfirmDialog';
import { Modal } from '@/components/overlays/Modal';
import { PATHS } from '@/constants/routes';
import { getErrorMessage } from '@/services/api/api-error';
import { dayjs } from '@/utils/date';

import type { EventWithLinks } from '../api/events.api';
import { EVENT_REMINDER_LABELS, EVENT_STATUS_META, EVENT_TYPE_META } from '../constants/event-meta';
import { useEvent, useEventActions } from '../hooks/useEvents';
import { formatTimeRange } from '../utils/calendar-dates';
import { eventColorStyle } from '../utils/event-style';

interface EventDetailsModalProps {
  eventId: string | null;
  onClose: () => void;
  onEdit: (event: EventWithLinks) => void;
}

const DetailRow = ({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) => (
  <div className="flex items-start gap-3 text-base text-ink">
    <Icon className="mt-0.5 size-4 shrink-0 text-ink-subtle" strokeWidth={2} aria-hidden />
    <div className="min-w-0">{children}</div>
  </div>
);

const LinkedRecord = ({ label, name, to }: { label: string; name: string; to: string }) => (
  <Link
    to={to}
    className="flex items-center justify-between gap-3 rounded-md bg-surface-muted px-3.5 py-2.5 focus-ring transition-colors hover:bg-surface-sunken/60"
  >
    <span className="min-w-0">
      <span className="block text-xs font-semibold text-ink-muted">{label}</span>
      <span className="block truncate text-base font-semibold text-ink">{name}</span>
    </span>
    <ChevronRight className="size-4 shrink-0 text-ink-subtle" strokeWidth={2} aria-hidden />
  </Link>
);

const EventBody = ({ event }: { event: EventWithLinks }) => {
  const { links } = event;
  const hasLinks = Boolean(links.property ?? links.lead ?? links.customer ?? links.sale);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2" style={eventColorStyle(event.type)}>
        <Badge tone={EVENT_TYPE_META[event.type].tone} dot>
          {EVENT_TYPE_META[event.type].label}
        </Badge>
        <Badge tone={EVENT_STATUS_META[event.status].tone}>
          {EVENT_STATUS_META[event.status].label}
        </Badge>
      </div>

      {event.source === 'SYSTEM' && links.sale && (
        <InlineAlert tone="info" title="Created automatically">
          Recorded by sale{' '}
          <Link
            to={PATHS.saleDetail(links.sale.id)}
            className="font-semibold text-accent underline"
          >
            {links.sale.referenceId}
          </Link>
          . It stays in sync with the sale, so change the sale to update it.
        </InlineAlert>
      )}

      <div className="flex flex-col gap-3">
        <DetailRow icon={CalendarClock}>
          <p className="font-semibold">{dayjs(event.date).format('dddd, D MMMM YYYY')}</p>
          <p className="text-sm text-ink-muted figures">
            {formatTimeRange(event.startTime, event.endTime)}
          </p>
          {event.reminder !== 'NONE' && (
            <p className="text-sm text-ink-muted">
              Reminder {EVENT_REMINDER_LABELS[event.reminder].toLowerCase()}
            </p>
          )}
        </DetailRow>
        {event.location && (
          <DetailRow icon={MapPin}>
            <p>{event.location}</p>
          </DetailRow>
        )}
      </div>

      {event.description && (
        <p className="text-base leading-relaxed whitespace-pre-line text-ink-muted">
          {event.description}
        </p>
      )}

      {hasLinks && (
        <section aria-label="Linked records" className="grid gap-2 sm:grid-cols-2">
          {links.property && (
            <LinkedRecord
              label="Property"
              name={links.property.name}
              to={PATHS.propertyDetail(links.property.id)}
            />
          )}
          {links.lead && (
            <LinkedRecord
              label="Lead"
              name={links.lead.name}
              to={PATHS.leadDetail(links.lead.id)}
            />
          )}
          {links.customer && (
            <LinkedRecord
              label="Customer"
              name={links.customer.name}
              to={PATHS.customerDetail(links.customer.id)}
            />
          )}
          {links.sale && (
            <LinkedRecord
              label="Sale"
              name={links.sale.referenceId}
              to={PATHS.saleDetail(links.sale.id)}
            />
          )}
        </section>
      )}
    </div>
  );
};

/** Read-only view of an event with status, edit and delete actions (manual events only). */
export const EventDetailsModal = ({ eventId, onClose, onEdit }: EventDetailsModalProps) => {
  const query = useEvent(eventId);
  const actions = useEventActions();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const event = query.data;
  const editable = event?.source === 'MANUAL';

  const statusButton = (status: EventWithLinks['status'], label: string, icon: LucideIcon) =>
    event && (
      <Button
        variant="secondary"
        size="sm"
        leadingIcon={icon}
        loading={actions.setStatus.isPending && actions.setStatus.variables.status === status}
        onClick={() => {
          actions.setStatus.mutate({ id: event.id, status });
        }}
      >
        {label}
      </Button>
    );

  return (
    <>
      <Modal
        open={eventId !== null}
        onClose={onClose}
        title={event?.title ?? 'Event'}
        size="md"
        footer={
          editable ? (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <Button
                variant="ghost"
                size="sm"
                leadingIcon={Trash2}
                className="text-danger hover:text-danger"
                onClick={() => {
                  setConfirmDelete(true);
                }}
              >
                Delete
              </Button>
              <div className="flex flex-wrap gap-2">
                {event.status === 'SCHEDULED' ? (
                  <>
                    {statusButton('CANCELLED', 'Cancel event', X)}
                    {statusButton('COMPLETED', 'Mark completed', Check)}
                  </>
                ) : (
                  statusButton('SCHEDULED', 'Move back to scheduled', RotateCcw)
                )}
                <Button
                  size="sm"
                  leadingIcon={Pencil}
                  onClick={() => {
                    onEdit(event);
                  }}
                >
                  Edit
                </Button>
              </div>
            </div>
          ) : undefined
        }
      >
        {query.isPending && eventId !== null ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-12" />
            <Skeleton className="h-20" />
          </div>
        ) : query.isError ? (
          <ErrorState
            title="This event couldn’t be shown"
            description={getErrorMessage(query.error)}
            className="py-6"
          />
        ) : event ? (
          <EventBody event={event} />
        ) : null}
      </Modal>

      <ConfirmDialog
        open={confirmDelete && event !== undefined}
        onClose={() => {
          setConfirmDelete(false);
        }}
        onConfirm={() => {
          if (!event) return;
          actions.remove.mutate(
            { id: event.id, title: event.title },
            {
              onSuccess: () => {
                setConfirmDelete(false);
                onClose();
              },
              onSettled: () => {
                setConfirmDelete(false);
              },
            },
          );
        }}
        loading={actions.remove.isPending}
        title="Delete event?"
        description={`“${event?.title ?? ''}” will be removed from the calendar. This can’t be undone.`}
        confirmLabel="Delete event"
        tone="danger"
      />
    </>
  );
};
