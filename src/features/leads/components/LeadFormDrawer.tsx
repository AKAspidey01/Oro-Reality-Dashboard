import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/common/Button';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { SelectField } from '@/components/forms/SelectField';
import { TextareaField } from '@/components/forms/TextareaField';
import { TextField } from '@/components/forms/TextField';
import { Drawer } from '@/components/overlays/Drawer';
import { PROPERTY_CATALOG, usePropertyOptions } from '@/features/properties';
import { getErrorMessage } from '@/services/api/api-error';
import { toDateKey } from '@/utils/date';
import { applyApiFieldErrors } from '@/utils/form-errors';
import { formatCompactCurrency } from '@/utils/format';

import {
  LEAD_PRIORITIES,
  LEAD_PRIORITY_META,
  LEAD_SOURCE_META,
  LEAD_SOURCES,
  LEAD_STATUS_META,
  MANUAL_LEAD_STATUSES,
} from '../constants/lead-meta';
import { useCreateLead, useUpdateLead } from '../hooks/useLeads';
import { EMPTY_LEAD_FORM, leadFormSchema, toLeadFormValues } from '../schemas/lead.schema';
import type { LeadFormOutput, LeadFormValues } from '../schemas/lead.schema';
import type { Lead } from '../types/lead.types';
import { CheckboxField, GroupedSelectField } from './LeadFormControls';

interface LeadFormDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Edit this lead; omit to add a new one. */
  lead?: Lead;
  onCreated?: (lead: Lead) => void;
}

const TYPE_GROUPS = PROPERTY_CATALOG.map((category) => ({
  label: category.label,
  options: category.types,
}));

const SOURCE_OPTIONS = LEAD_SOURCES.map((value) => ({
  value,
  label: LEAD_SOURCE_META[value].label,
}));
const PRIORITY_OPTIONS = LEAD_PRIORITIES.map((value) => ({
  value,
  label: LEAD_PRIORITY_META[value].label,
}));
const STATUS_OPTIONS = MANUAL_LEAD_STATUSES.map((value) => ({
  value,
  label: LEAD_STATUS_META[value].label,
}));

const AmountPreview = ({ value }: { value: string }) =>
  /^\d+$/.test(value) && Number(value) > 0 ? (
    <span className="text-sm text-ink-muted figures">{formatCompactCurrency(Number(value))}</span>
  ) : null;

const LeadForm = ({
  formId,
  lead,
  onDone,
  onCreated,
}: {
  formId: string;
  lead?: Lead;
  onDone: () => void;
  onCreated?: (lead: Lead) => void;
}) => {
  const isEdit = lead !== undefined;
  const properties = usePropertyOptions();
  const createLead = useCreateLead();
  const updateLead = useUpdateLead(lead?.id ?? '');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setError,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<LeadFormValues, unknown, LeadFormOutput>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: lead ? toLeadFormValues(lead) : EMPTY_LEAD_FORM,
    mode: 'onTouched',
  });

  const sameAsPhone = useWatch({ control, name: 'sameAsPhone' });
  const budgetMin = useWatch({ control, name: 'budgetMin' });
  const budgetMax = useWatch({ control, name: 'budgetMax' });

  const propertyOptions = (properties.data ?? []).map((property) => ({
    value: property.id,
    label: `${property.name}${property.availabilityStatus === 'SOLD' ? ' (sold)' : ''}`,
  }));

  const submit = handleSubmit(async ({ input, status, followUpAt }) => {
    setSubmitError(null);
    try {
      if (lead) {
        await updateLead.mutateAsync(input);
      } else {
        const created = await createLead.mutateAsync({ input, status, followUpAt });
        onCreated?.(created);
      }
      onDone();
    } catch (error) {
      if (!applyApiFieldErrors(error, setError, ['phone', 'email', 'propertyId', 'budgetMax'])) {
        setSubmitError(getErrorMessage(error));
      }
    }
  });

  return (
    <form
      id={formId}
      onSubmit={(event) => void submit(event)}
      noValidate
      className="flex flex-col gap-6 px-6 py-5"
    >
      {submitError && <InlineAlert tone="danger">{submitError}</InlineAlert>}

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-md font-bold text-ink">Contact</legend>
        <TextField
          label="Full name"
          autoComplete="off"
          error={errors.fullName?.message}
          className="sm:col-span-2"
          {...register('fullName')}
        />
        <TextField
          label="Mobile number"
          type="tel"
          inputMode="tel"
          placeholder="+91 98480 12345"
          error={errors.phone?.message}
          {...register('phone')}
        />
        <TextField
          label="Email"
          hint="Optional."
          type="email"
          inputMode="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <div className="flex flex-col gap-3 sm:col-span-2">
          <CheckboxField label="WhatsApp is on the same number" {...register('sameAsPhone')} />
          {!sameAsPhone && (
            <TextField
              label="WhatsApp number"
              hint="Optional."
              type="tel"
              inputMode="tel"
              error={errors.whatsapp?.message}
              {...register('whatsapp')}
            />
          )}
        </div>
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-md font-bold text-ink">Interest</legend>
        <SelectField
          label="Interested property"
          placeholder={properties.isPending ? 'Loading properties…' : 'Not a specific property'}
          options={propertyOptions}
          error={errors.propertyId?.message}
          className="sm:col-span-2"
          {...register('propertyId', {
            onChange: (event: { target: { value: string } }) => {
              const property = properties.data?.find((item) => item.id === event.target.value);
              if (!property) return;
              if (!getValues('interestedType')) {
                setValue('interestedType', property.type, { shouldDirty: true });
              }
              if (!getValues('preferredLocation')) {
                setValue(
                  'preferredLocation',
                  `${property.location.locality}, ${property.location.city}`,
                  { shouldDirty: true },
                );
              }
            },
          })}
        />
        <GroupedSelectField
          label="Property type"
          placeholder="Any type"
          groups={TYPE_GROUPS}
          error={errors.interestedType?.message}
          {...register('interestedType')}
        />
        <TextField
          label="Preferred location"
          placeholder="Madhurawada, Visakhapatnam"
          error={errors.preferredLocation?.message}
          {...register('preferredLocation')}
        />
        <TextField
          label="Budget from (₹)"
          inputMode="numeric"
          placeholder="8000000"
          error={errors.budgetMin?.message}
          labelAside={<AmountPreview value={budgetMin} />}
          {...register('budgetMin')}
        />
        <TextField
          label="Budget up to (₹)"
          inputMode="numeric"
          placeholder="9000000"
          error={errors.budgetMax?.message}
          labelAside={<AmountPreview value={budgetMax} />}
          {...register('budgetMax')}
        />
        <TextareaField
          label="Message or requirements"
          rows={4}
          error={errors.message?.message}
          className="sm:col-span-2"
          {...register('message')}
        />
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-md font-bold text-ink">Tracking</legend>
        <SelectField label="Source" options={SOURCE_OPTIONS} {...register('source')} />
        <SelectField label="Priority" options={PRIORITY_OPTIONS} {...register('priority')} />
        {!isEdit && (
          <>
            <SelectField
              label="Status"
              options={STATUS_OPTIONS}
              error={errors.status?.message}
              className="sm:col-span-2"
              {...register('status')}
            />
            <TextField
              label="Follow-up date"
              hint="Optional."
              type="date"
              min={toDateKey()}
              error={errors.followUpDate?.message}
              {...register('followUpDate')}
            />
            <TextField
              label="Follow-up time"
              type="time"
              error={errors.followUpTime?.message}
              {...register('followUpTime')}
            />
          </>
        )}
      </fieldset>
    </form>
  );
};

/** Add or edit a lead in a side drawer, keeping the list or detail page in view. */
export const LeadFormDrawer = ({ open, onClose, lead, onCreated }: LeadFormDrawerProps) => {
  const formId = useId();

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={lead ? 'Edit lead' : 'Add lead'}
      description={
        lead
          ? `${lead.fullName} (${lead.referenceId})`
          : 'Record a buyer who called, walked in or was referred.'
      }
      width="40rem"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            {lead ? 'Save changes' : 'Add lead'}
          </Button>
        </>
      }
    >
      {open && (
        <LeadForm
          key={lead?.id ?? 'new'}
          formId={formId}
          lead={lead}
          onDone={onClose}
          onCreated={onCreated}
        />
      )}
    </Drawer>
  );
};
