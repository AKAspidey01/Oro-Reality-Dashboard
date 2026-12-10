import { CalendarClock, CalendarPlus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { TextareaField } from '@/components/forms/TextareaField';
import { TextField } from '@/components/forms/TextField';
import { Modal } from '@/components/overlays/Modal';
import { PATHS } from '@/constants/routes';
import { getErrorMessage } from '@/services/api/api-error';
import { dayjs, toDateKey } from '@/utils/date';
import { formatDateTime, formatRelative } from '@/utils/format';

import { useLeadActions } from '../hooks/useLeads';
import type { Lead } from '../types/lead.types';
import { getFollowUpState, isOpenLead } from '../utils/lead-format';
import { CheckboxField } from './LeadFormControls';

const ScheduleFollowUpModal = ({
  lead,
  open,
  onClose,
}: {
  lead: Lead;
  open: boolean;
  onClose: () => void;
}) => {
  const { scheduleFollowUp } = useLeadActions(lead.id);
  const tomorrow = dayjs().add(1, 'day');
  const [date, setDate] = useState(toDateKey(tomorrow.toDate()));
  const [time, setTime] = useState('11:00');
  const [note, setNote] = useState('');
  const [addToCalendar, setAddToCalendar] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (!date || !time) {
      setError('Choose a date and a time.');
      return;
    }
    if (dayjs(`${date}T${time}`).isBefore(dayjs())) {
      setError('Choose a time in the future.');
      return;
    }
    setError(null);
    scheduleFollowUp.mutate(
      { date, time, note, addToCalendar },
      {
        onSuccess: () => {
          setNote('');
          onClose();
        },
        onError: (mutationError) => {
          setError(getErrorMessage(mutationError));
        },
      },
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Schedule follow-up"
      description={`Plan the next conversation with ${lead.fullName}.`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={scheduleFollowUp.isPending} onClick={submit}>
            Schedule follow-up
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {error && <InlineAlert tone="danger">{error}</InlineAlert>}
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Date"
            type="date"
            min={toDateKey()}
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
            }}
          />
          <TextField
            label="Time"
            type="time"
            value={time}
            onChange={(event) => {
              setTime(event.target.value);
            }}
          />
        </div>
        <TextareaField
          label="What to follow up on"
          hint="Optional. Shown on the calendar event."
          rows={3}
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
          }}
        />
        <CheckboxField
          label="Add to the calendar"
          description="Creates a follow-up event linked to this lead."
          checked={addToCalendar}
          onChange={(event) => {
            setAddToCalendar(event.target.checked);
          }}
        />
      </div>
    </Modal>
  );
};

const STATE_STYLES = {
  overdue: { label: 'Overdue', className: 'text-danger' },
  today: { label: 'Due today', className: 'text-warning' },
  upcoming: { label: 'Scheduled', className: 'text-ink-muted' },
} as const;

export const LeadFollowUpPanel = ({ lead }: { lead: Lead }) => {
  const { clearFollowUp } = useLeadActions(lead.id);
  const [scheduling, setScheduling] = useState(false);
  const open = isOpenLead(lead);
  const state = lead.followUpAt ? getFollowUpState(lead.followUpAt) : null;

  return (
    <Panel title="Follow-up">
      {lead.followUpAt && state ? (
        <div className="flex items-start gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-warning-soft text-warning">
            <CalendarClock className="size-5" strokeWidth={1.75} aria-hidden />
          </span>
          <div className="min-w-0">
            <p className={`text-sm font-semibold ${STATE_STYLES[state].className}`}>
              {STATE_STYLES[state].label}
            </p>
            <p className="font-semibold text-ink figures">{formatDateTime(lead.followUpAt)}</p>
            <p className="text-sm text-ink-muted">{formatRelative(lead.followUpAt)}</p>
            <Link
              to={PATHS.calendar({ date: toDateKey(lead.followUpAt), view: 'day' })}
              className="mt-1 inline-block rounded-sm text-sm font-semibold text-accent focus-ring hover:underline"
            >
              Open in calendar
            </Link>
          </div>
        </div>
      ) : (
        <p className="text-sm text-ink-muted">
          {open ? 'No follow-up planned.' : 'Follow-ups are only planned for open leads.'}
        </p>
      )}

      {open && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
          <Button
            size="sm"
            leadingIcon={CalendarPlus}
            onClick={() => {
              setScheduling(true);
            }}
          >
            {lead.followUpAt ? 'Reschedule' : 'Schedule follow-up'}
          </Button>
          {lead.followUpAt && (
            <Button
              size="sm"
              variant="ghost"
              loading={clearFollowUp.isPending}
              onClick={() => {
                clearFollowUp.mutate();
              }}
            >
              Clear
            </Button>
          )}
        </div>
      )}

      {scheduling && (
        <ScheduleFollowUpModal
          lead={lead}
          open={scheduling}
          onClose={() => {
            setScheduling(false);
          }}
        />
      )}
    </Panel>
  );
};
