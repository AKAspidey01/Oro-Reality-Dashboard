import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/common/Button';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { SelectField } from '@/components/forms/SelectField';
import { TextareaField } from '@/components/forms/TextareaField';
import { TextField } from '@/components/forms/TextField';
import { Modal } from '@/components/overlays/Modal';
import { useCustomerOptions } from '@/features/customers';
import { useLeadOptions } from '@/features/leads';
import { usePropertyOptions } from '@/features/properties';
import { getErrorMessage } from '@/services/api/api-error';
import { applyApiFieldErrors } from '@/utils/form-errors';

import type { EventInput } from '../api/events.api';
import {
  EVENT_REMINDER_LABELS,
  EVENT_REMINDERS,
  EVENT_STATUS_META,
  EVENT_STATUSES,
  EVENT_TYPE_META,
  MANUAL_EVENT_TYPES,
} from '../constants/event-meta';
import { useSaveEvent } from '../hooks/useEvents';
import { eventFormSchema } from '../schemas/event.schema';
import type { EventFormValues } from '../schemas/event.schema';

export interface EventFormTarget {
  /** null when creating. */
  eventId: string | null;
  values: EventFormValues;
}

interface EventFormModalProps {
  target: EventFormTarget | null;
  onClose: () => void;
  /** Called with the saved event's id (e.g. to show its details). */
  onSaved: (eventId: string) => void;
}

const TYPE_OPTIONS = MANUAL_EVENT_TYPES.map((type) => ({
  value: type,
  label: EVENT_TYPE_META[type].label,
}));
const STATUS_OPTIONS = EVENT_STATUSES.map((status) => ({
  value: status,
  label: EVENT_STATUS_META[status].label,
}));
const REMINDER_OPTIONS = EVENT_REMINDERS.map((reminder) => ({
  value: reminder,
  label: EVENT_REMINDER_LABELS[reminder],
}));
const FIELDS = [
  'title',
  'type',
  'date',
  'startTime',
  'endTime',
  'propertyId',
  'leadId',
  'customerId',
] as const;

interface EventFormProps {
  formId: string;
  target: EventFormTarget;
  save: ReturnType<typeof useSaveEvent>;
  onSaved: (eventId: string) => void;
}

const EventForm = ({ formId, target, save, onSaved }: EventFormProps) => {
  const properties = usePropertyOptions();
  const leads = useLeadOptions();
  const customers = useCustomerOptions();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<EventFormValues, unknown, EventInput>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: target.values,
  });

  const submit = handleSubmit((input) => {
    setFormError(null);
    save.mutate(
      { id: target.eventId, input },
      {
        onSuccess: (event) => {
          onSaved(event.id);
        },
        onError: (error) => {
          if (!applyApiFieldErrors(error, setError, FIELDS)) setFormError(getErrorMessage(error));
        },
      },
    );
  });

  const propertyOptions = (properties.data ?? []).map((property) => ({
    value: property.id,
    label: `${property.name} (${property.location.city})`,
  }));
  const leadOptions = (leads.data ?? []).map((lead) => ({
    value: lead.id,
    label: `${lead.fullName} (${lead.referenceId})`,
  }));
  const customerOptions = (customers.data ?? []).map((customer) => ({
    value: customer.id,
    label: `${customer.fullName} (${customer.referenceId})`,
  }));

  return (
    <form
      id={formId}
      noValidate
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-5"
    >
      {formError && <InlineAlert tone="danger">{formError}</InlineAlert>}
      <TextField
        label="Title"
        placeholder="Site visit – Rahul Varma"
        autoFocus
        error={errors.title?.message}
        {...register('title')}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Type"
          options={TYPE_OPTIONS}
          error={errors.type?.message}
          {...register('type')}
        />
        <SelectField
          label="Status"
          options={STATUS_OPTIONS}
          error={errors.status?.message}
          {...register('status')}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <TextField label="Date" type="date" error={errors.date?.message} {...register('date')} />
        <TextField
          label="Starts"
          type="time"
          step={900}
          error={errors.startTime?.message}
          {...register('startTime')}
        />
        <TextField
          label="Ends"
          type="time"
          step={900}
          error={errors.endTime?.message}
          {...register('endTime')}
        />
      </div>
      <TextField
        label="Location"
        hint="Optional. An address, the office or “Phone call”."
        error={errors.location?.message}
        {...register('location')}
      />
      <TextareaField
        label="Description"
        hint="Optional."
        rows={3}
        error={errors.description?.message}
        {...register('description')}
      />
      <fieldset className="grid gap-5 sm:grid-cols-3">
        <legend className="mb-3 text-sm font-semibold text-ink">
          Linked records <span className="font-normal text-ink-muted">(optional)</span>
        </legend>
        <SelectField
          label="Property"
          placeholder="None"
          options={propertyOptions}
          error={errors.propertyId?.message}
          {...register('propertyId')}
        />
        <SelectField
          label="Lead"
          placeholder="None"
          options={leadOptions}
          error={errors.leadId?.message}
          {...register('leadId')}
        />
        <SelectField
          label="Customer"
          placeholder="None"
          options={customerOptions}
          error={errors.customerId?.message}
          {...register('customerId')}
        />
      </fieldset>
      <SelectField
        label="Reminder"
        options={REMINDER_OPTIONS}
        className="sm:max-w-[calc(50%-0.625rem)]"
        {...register('reminder')}
      />
    </form>
  );
};

/** Add or edit a manual event. The form remounts for each target so it starts clean. */
export const EventFormModal = ({ target, onClose, onSaved }: EventFormModalProps) => {
  const formId = useId();
  const save = useSaveEvent();
  const formKey = target
    ? (target.eventId ?? `new-${target.values.date}-${target.values.startTime}`)
    : 'closed';

  return (
    <Modal
      open={target !== null}
      onClose={onClose}
      title={target?.eventId ? 'Edit event' : 'Add event'}
      description={
        target?.eventId ? undefined : 'Schedule a visit, meeting, follow-up or reminder.'
      }
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={save.isPending}>
            {target?.eventId ? 'Save changes' : 'Add event'}
          </Button>
        </>
      }
    >
      {target && (
        <EventForm key={formKey} formId={formId} target={target} save={save} onSaved={onSaved} />
      )}
    </Modal>
  );
};
