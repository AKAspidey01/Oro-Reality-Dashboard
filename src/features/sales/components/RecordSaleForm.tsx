import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import type { PathValue } from 'react-hook-form';
import { Link } from 'react-router';

import { Button } from '@/components/common/Button';
import { BUTTON_BASE, BUTTON_SIZES, BUTTON_VARIANTS } from '@/components/common/button-styles';
import { Panel } from '@/components/common/Panel';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { SelectField } from '@/components/forms/SelectField';
import { TextareaField } from '@/components/forms/TextareaField';
import { TextField } from '@/components/forms/TextField';
import { FilterTabs } from '@/components/navigation/FilterTabs';
import { UnsavedChangesDialog } from '@/components/overlays/UnsavedChangesDialog';
import { ROUTE_PATHS } from '@/constants/routes';
import type { Customer } from '@/features/customers';
import { LEAD_STATUS_META } from '@/features/leads';
import type { Lead } from '@/features/leads';
import type { Property } from '@/features/properties';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { getErrorMessage } from '@/services/api/api-error';
import { cn } from '@/utils/cn';
import { applyApiFieldErrors } from '@/utils/form-errors';
import { formatCompactCurrency, formatCurrency, formatPercent } from '@/utils/format';

import type { RecordSaleInput } from '../api/sales.api';
import { PAYMENT_STATUSES, PAYMENT_STATUS_META } from '../constants/sale-meta';
import { recordSaleSchema } from '../schemas/record-sale.schema';
import type { RecordSaleFormValues } from '../schemas/record-sale.schema';
import type { Sale } from '../types/sale.types';
import { ChoiceCards } from './ChoiceCards';
import { SaleEffects } from './SaleEffects';
import { SalePropertyCard } from './SalePropertyCard';

interface RecordSaleFormProps {
  defaultValues: RecordSaleFormValues;
  /** Properties that can be sold now. */
  properties: readonly Property[];
  customers: readonly Customer[];
  /** Open leads (converted leads are excluded). */
  leads: readonly Lead[];
  /** Shown when the requested property can't be sold (e.g. already sold). */
  notice: ReactNode;
  onSubmit: (input: RecordSaleInput) => Promise<Sale>;
  onSaved: (sale: Sale) => void;
}

const SERVER_FIELDS = [
  'propertyId',
  'leadId',
  'customerId',
  'finalPrice',
  'amountPaid',
  'phone',
  'email',
] as const;

const STATUS_CHOICES = [
  {
    value: 'IN_PROGRESS',
    label: 'In progress',
    description: 'Agreement signed or token paid. The property is reserved.',
  },
  {
    value: 'COMPLETED',
    label: 'Completed',
    description: 'Registration done. The property is marked sold.',
  },
] as const;

const PAYMENT_OPTIONS = PAYMENT_STATUSES.map((status) => ({
  value: status,
  label: PAYMENT_STATUS_META[status].label,
}));

const Section = ({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) => (
  <Panel title={title} description={description}>
    <div className="grid gap-5 sm:grid-cols-2">{children}</div>
  </Panel>
);

const isDigits = (value: string | undefined): value is string =>
  value !== undefined && /^\d+$/.test(value) && Number(value) > 0;

export const RecordSaleForm = ({
  defaultValues,
  properties,
  customers,
  leads,
  notice,
  onSubmit,
  onSaved,
}: RecordSaleFormProps) => {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<RecordSaleFormValues, unknown, RecordSaleInput>({
    resolver: zodResolver(recordSaleSchema),
    defaultValues,
    mode: 'onTouched',
  });
  const { blocker, allow } = useUnsavedChangesGuard(isDirty && !isSubmitting);

  const [
    propertyId,
    leadId,
    customerMode,
    customerId,
    finalPrice,
    status,
    paymentStatus,
    saleDate,
    fullName,
    amountPaid,
  ] = useWatch({
    control,
    name: [
      'propertyId',
      'leadId',
      'customerMode',
      'customerId',
      'finalPrice',
      'status',
      'paymentStatus',
      'saleDate',
      'fullName',
      'amountPaid',
    ],
  });

  const property = properties.find((candidate) => candidate.id === propertyId) ?? null;
  const lead = leads.find((candidate) => candidate.id === leadId) ?? null;
  const customer = customers.find((candidate) => candidate.id === customerId) ?? null;

  const propertyOptions = useMemo(
    () =>
      properties.map((candidate) => ({
        value: candidate.id,
        label: `${candidate.name} (${formatCompactCurrency(candidate.pricing.price)})`,
      })),
    [properties],
  );

  const customerOptions = useMemo(
    () =>
      customers.map((candidate) => ({
        value: candidate.id,
        label: `${candidate.fullName} (${candidate.referenceId})`,
      })),
    [customers],
  );

  // Leads who asked about the chosen property come first.
  const leadOptions = useMemo(
    () =>
      [...leads]
        .sort(
          (a, b) =>
            Number(b.propertyId === propertyId) - Number(a.propertyId === propertyId) ||
            a.fullName.localeCompare(b.fullName),
        )
        .map((candidate) => ({
          value: candidate.id,
          label: `${candidate.fullName} (${LEAD_STATUS_META[candidate.status].label})${
            propertyId && candidate.propertyId === propertyId ? ' – asked about this property' : ''
          }`,
        })),
    [leads, propertyId],
  );

  const negotiation =
    property && isDigits(finalPrice)
      ? {
          amount: property.pricing.price - Number(finalPrice),
          percent: (property.pricing.price - Number(finalPrice)) / property.pricing.price,
        }
      : null;

  const setDirty = <TField extends keyof RecordSaleFormValues>(
    field: TField,
    value: PathValue<RecordSaleFormValues, TField>,
  ) => {
    setValue(field, value, { shouldDirty: true, shouldValidate: false });
  };

  /** Pre-fills the buyer from the selected lead (only fields the admin hasn't typed). */
  const applyLead = (nextLeadId: string) => {
    const selected = leads.find((candidate) => candidate.id === nextLeadId);
    if (!selected) return;
    if (selected.customerId && customers.some((c) => c.id === selected.customerId)) {
      setDirty('customerMode', 'existing');
      setDirty('customerId', selected.customerId);
    } else if (getValues('customerMode') === 'new' && !getValues('fullName')) {
      setDirty('fullName', selected.fullName);
      setDirty('email', selected.email ?? '');
      setDirty('phone', selected.phone);
    }
    if (!getValues('propertyId') && properties.some((p) => p.id === selected.propertyId)) {
      setDirty('propertyId', selected.propertyId ?? '');
      const match = properties.find((p) => p.id === selected.propertyId);
      if (match) setDirty('finalPrice', String(match.pricing.price));
    }
  };

  const submit = handleSubmit(async (input) => {
    setSubmitError(null);
    try {
      const sale = await onSubmit(input);
      allow();
      onSaved(sale);
    } catch (error) {
      if (!applyApiFieldErrors(error, setError, SERVER_FIELDS)) {
        setSubmitError(getErrorMessage(error));
      }
    }
  });

  const hasErrors = Object.keys(errors).length > 0;
  const buyerName =
    customerMode === 'existing'
      ? (customer?.fullName ?? null)
      : fullName.trim() !== ''
        ? fullName
        : (lead?.fullName ?? null);

  return (
    <form
      onSubmit={(event) => void submit(event)}
      noValidate
      className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-5"
    >
      <div className="flex min-w-0 flex-col gap-4 xl:gap-5">
        {notice}
        {submitError && <InlineAlert tone="danger">{submitError}</InlineAlert>}
        {hasErrors && !submitError && (
          <InlineAlert tone="danger">Some fields need attention. They’re marked below.</InlineAlert>
        )}

        <Panel
          title="Property"
          description="Only properties that aren’t sold or reserved are listed."
        >
          <SelectField
            label="Property being sold"
            placeholder={
              propertyOptions.length > 0
                ? 'Choose a property'
                : 'No properties can be sold right now'
            }
            options={propertyOptions}
            error={errors.propertyId?.message}
            {...register('propertyId', {
              onChange: (event: { target: { value: string } }) => {
                const match = properties.find((p) => p.id === event.target.value);
                if (match) setDirty('finalPrice', String(match.pricing.price));
              },
            })}
          />
        </Panel>

        <Panel title="Buyer" description="Choose an existing customer or add a new one.">
          <div className="flex flex-col gap-5">
            <div>
              <p className="mb-2 text-sm font-semibold text-ink">Customer</p>
              <FilterTabs
                label="Customer type"
                tabs={[
                  { value: 'existing', label: 'Existing customer' },
                  { value: 'new', label: 'New customer' },
                ]}
                value={customerMode}
                onChange={(mode) => {
                  setDirty('customerMode', mode);
                  if (mode === 'new' && lead && !getValues('fullName')) {
                    setDirty('fullName', lead.fullName);
                    setDirty('email', lead.email ?? '');
                    setDirty('phone', lead.phone);
                  }
                }}
              />
            </div>

            {customerMode === 'existing' ? (
              <SelectField
                label="Existing customer"
                placeholder="Choose a customer"
                options={customerOptions}
                error={errors.customerId?.message}
                {...register('customerId')}
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  label="Full name"
                  autoComplete="off"
                  error={errors.fullName?.message}
                  className="sm:col-span-2"
                  {...register('fullName')}
                />
                <TextField
                  label="Email"
                  type="email"
                  inputMode="email"
                  error={errors.email?.message}
                  {...register('email')}
                />
                <TextField
                  label="Mobile number"
                  inputMode="tel"
                  placeholder="+91 98480 12345"
                  error={errors.phone?.message}
                  {...register('phone')}
                />
                <TextField
                  label="Alternate number"
                  hint="Optional."
                  inputMode="tel"
                  error={errors.alternatePhone?.message}
                  {...register('alternatePhone')}
                />
                <TextField
                  label="PIN code"
                  inputMode="numeric"
                  maxLength={6}
                  error={errors.pinCode?.message}
                  {...register('pinCode')}
                />
                <TextField
                  label="Address"
                  error={errors.address?.message}
                  className="sm:col-span-2"
                  {...register('address')}
                />
                <TextField label="City" error={errors.city?.message} {...register('city')} />
                <TextField label="State" error={errors.state?.message} {...register('state')} />
              </div>
            )}

            <SelectField
              label="Related lead"
              hint="Optional. The lead is updated with the sale."
              placeholder="No related lead"
              options={leadOptions}
              error={errors.leadId?.message}
              {...register('leadId', {
                onChange: (event: { target: { value: string } }) => {
                  applyLead(event.target.value);
                },
              })}
            />
          </div>
        </Panel>

        <Section title="Price and date" description="The agreed selling price in rupees.">
          <TextField
            label="Final selling price (₹)"
            inputMode="numeric"
            error={errors.finalPrice?.message}
            labelAside={
              isDigits(finalPrice) ? (
                <span className="text-sm text-ink-muted figures">
                  {formatCurrency(Number(finalPrice))}
                </span>
              ) : undefined
            }
            hint={
              negotiation
                ? negotiation.amount > 0
                  ? `${formatCurrency(negotiation.amount)} below asking (${formatPercent(negotiation.percent)} negotiated).`
                  : negotiation.amount < 0
                    ? `${formatCurrency(-negotiation.amount)} above the asking price.`
                    : 'Same as the asking price.'
                : 'Digits only, e.g. 8500000.'
            }
            {...register('finalPrice')}
          />
          <TextField
            label="Sale date"
            type="date"
            hint="Agreement or registration date."
            error={errors.saleDate?.message}
            {...register('saleDate')}
          />
          <div className="sm:col-span-2">
            <ChoiceCards
              name="sale-status"
              legend="Sale status"
              choices={STATUS_CHOICES}
              value={status}
              onChange={(next) => {
                setDirty('status', next);
              }}
            />
          </div>
        </Section>

        <Section title="Payment" description="What the buyer has paid so far.">
          <SelectField
            label="Payment status"
            options={PAYMENT_OPTIONS}
            error={errors.paymentStatus?.message}
            {...register('paymentStatus')}
          />
          {paymentStatus === 'PARTIALLY_PAID' ? (
            <TextField
              label="Amount received (₹)"
              inputMode="numeric"
              error={errors.amountPaid?.message}
              hint={isDigits(amountPaid) ? formatCurrency(Number(amountPaid)) : 'Digits only.'}
              {...register('amountPaid')}
            />
          ) : (
            <div className="hidden sm:block" />
          )}
          <TextField
            label="Transaction reference"
            hint="UTR, cheque or agreement number. Optional."
            error={errors.transactionRef?.message}
            {...register('transactionRef')}
          />
          <TextareaField
            label="Notes"
            rows={3}
            placeholder="Loan details, registration plans, handover notes…"
            error={errors.notes?.message}
            className="sm:col-span-2"
            {...register('notes')}
          />
        </Section>

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <Link
            to={ROUTE_PATHS.sales}
            className={cn(BUTTON_BASE, BUTTON_VARIANTS.secondary, BUTTON_SIZES.lg)}
          >
            Cancel
          </Link>
          <Button type="submit" size="lg" loading={isSubmitting}>
            {status === 'COMPLETED' ? 'Complete sale' : 'Record sale'}
          </Button>
        </div>
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-22 xl:gap-5">
        {property ? (
          <Panel title="Selected property">
            <SalePropertyCard property={property} stacked />
            {negotiation && negotiation.amount !== 0 && (
              <p className="mt-4 border-t border-line pt-3 text-sm text-ink-muted figures">
                Negotiated:{' '}
                <span className="font-semibold text-ink">
                  {formatCompactCurrency(Math.abs(negotiation.amount))}
                </span>{' '}
                {negotiation.amount > 0 ? 'off' : 'above asking'} (
                {formatPercent(Math.abs(negotiation.percent))})
              </p>
            )}
          </Panel>
        ) : (
          <Panel title="Selected property">
            <p className="text-sm text-ink-muted">Choose a property to see its details here.</p>
          </Panel>
        )}
        <SaleEffects
          status={status}
          propertyName={property?.name ?? null}
          leadName={lead?.fullName ?? null}
          customerName={buyerName}
          isNewCustomer={customerMode === 'new'}
          saleDate={saleDate}
        />
      </aside>

      <UnsavedChangesDialog blocker={blocker} />
    </form>
  );
};
