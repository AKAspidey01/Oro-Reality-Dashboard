import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/common/Button';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { TextareaField } from '@/components/forms/TextareaField';
import { TextField } from '@/components/forms/TextField';
import { Drawer } from '@/components/overlays/Drawer';
import { ApiError, getErrorMessage } from '@/services/api/api-error';
import { applyApiFieldErrors } from '@/utils/form-errors';

import type { CustomerInput } from '../api/customers.api';
import { INDIAN_STATES } from '../constants/customer-filters';
import { useCreateCustomer, useUpdateCustomer } from '../hooks/useCustomers';
import {
  customerFormSchema,
  EMPTY_CUSTOMER_FORM,
  toCustomerFormValues,
} from '../schemas/customer.schema';
import type { CustomerFormValues } from '../schemas/customer.schema';
import type { Customer } from '../types/customer.types';

interface CustomerFormDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Edit this customer; omit to add a new one. */
  customer?: Customer;
  onSaved?: (customer: Customer) => void;
}

interface CustomerFormProps {
  formId: string;
  customer?: Customer;
  onSubmitting: (submitting: boolean) => void;
  onSaved: (customer: Customer) => void;
}

const CustomerForm = ({ formId, customer, onSubmitting, onSaved }: CustomerFormProps) => {
  const statesListId = useId();
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer(customer?.id ?? '');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CustomerFormValues, unknown, CustomerInput>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: customer ? toCustomerFormValues(customer) : EMPTY_CUSTOMER_FORM,
    mode: 'onTouched',
  });

  const submit = handleSubmit(async (input) => {
    setSubmitError(null);
    onSubmitting(true);
    try {
      const saved = customer
        ? await updateCustomer.mutateAsync(input)
        : await createCustomer.mutateAsync(input);
      onSaved(saved);
    } catch (error) {
      const applied = applyApiFieldErrors(error, setError, [
        'fullName',
        'email',
        'phone',
        'alternatePhone',
      ]);
      if (!applied || !(error instanceof ApiError)) setSubmitError(getErrorMessage(error));
    } finally {
      onSubmitting(false);
    }
  });

  return (
    <form
      id={formId}
      noValidate
      onSubmit={(event) => void submit(event)}
      className="flex flex-col gap-5 px-6 py-5"
    >
      {submitError && <InlineAlert tone="danger">{submitError}</InlineAlert>}

      <TextField
        label="Full name"
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Mobile number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+91 98480 11234"
          error={errors.phone?.message}
          {...register('phone')}
        />
        <TextField
          label="Alternate number"
          hint="Optional."
          type="tel"
          inputMode="tel"
          error={errors.alternatePhone?.message}
          {...register('alternatePhone')}
        />
      </div>
      <TextField
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        label="Street address"
        autoComplete="street-address"
        error={errors.address?.message}
        {...register('address')}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="City"
          autoComplete="address-level2"
          error={errors.city?.message}
          {...register('city')}
        />
        <TextField
          label="State"
          list={statesListId}
          autoComplete="off"
          error={errors.state?.message}
          {...register('state')}
        />
        <datalist id={statesListId}>
          {INDIAN_STATES.map((state) => (
            <option key={state} value={state} />
          ))}
        </datalist>
        <TextField
          label="PIN code"
          inputMode="numeric"
          maxLength={6}
          autoComplete="postal-code"
          error={errors.pinCode?.message}
          {...register('pinCode')}
        />
      </div>
      <TextareaField
        label="Internal notes"
        hint="Only your team sees these."
        rows={4}
        placeholder="Loan details, preferred contact times, family members involved…"
        error={errors.notes?.message}
        {...register('notes')}
      />
    </form>
  );
};

/** Add or edit a customer. Purchases are recorded separately through Sales. */
export const CustomerFormDrawer = ({
  open,
  onClose,
  customer,
  onSaved,
}: CustomerFormDrawerProps) => {
  const formId = useId();
  const [submitting, setSubmitting] = useState(false);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={customer ? 'Edit customer' : 'Add customer'}
      description={
        customer
          ? `${customer.fullName} (${customer.referenceId})`
          : 'Record a buyer’s contact details. Add their purchase from Sales.'
      }
      width="36rem"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={submitting}>
            {customer ? 'Save changes' : 'Add customer'}
          </Button>
        </>
      }
    >
      {/* Remount on open so the form starts from the current record. */}
      {open && (
        <CustomerForm
          formId={formId}
          customer={customer}
          onSubmitting={setSubmitting}
          onSaved={(saved) => {
            onSaved?.(saved);
            onClose();
          }}
        />
      )}
    </Drawer>
  );
};
