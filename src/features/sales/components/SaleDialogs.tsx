import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/common/Button';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { SelectField } from '@/components/forms/SelectField';
import { TextareaField } from '@/components/forms/TextareaField';
import { TextField } from '@/components/forms/TextField';
import { Modal } from '@/components/overlays/Modal';
import { getErrorMessage } from '@/services/api/api-error';
import { applyApiFieldErrors } from '@/utils/form-errors';
import { formatCurrency } from '@/utils/format';

import { PAYMENT_STATUSES, PAYMENT_STATUS_META } from '../constants/sale-meta';
import { useSaleActions } from '../hooks/useSales';
import { saleDetailsSchema } from '../schemas/record-sale.schema';
import type { SaleDetailsFormValues } from '../schemas/record-sale.schema';
import type { PaymentStatus, Sale } from '../types/sale.types';

interface SaleDialogProps {
  sale: Sale;
  open: boolean;
  onClose: () => void;
}

const DetailsForm = ({ sale, onClose }: Omit<SaleDialogProps, 'open'>) => {
  const { updateDetails } = useSaleActions(sale.id);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<SaleDetailsFormValues>({
    resolver: zodResolver(saleDetailsSchema),
    defaultValues: {
      finalPrice: String(sale.finalPrice),
      saleDate: sale.saleDate,
      transactionRef: sale.transactionRef,
      notes: sale.notes,
    },
  });
  const finalPrice = useWatch({ control, name: 'finalPrice' });

  const submit = handleSubmit((values) => {
    setFormError(null);
    updateDetails.mutate(
      {
        finalPrice: Number(values.finalPrice),
        saleDate: values.saleDate,
        transactionRef: values.transactionRef,
        notes: values.notes,
      },
      {
        onSuccess: onClose,
        onError: (error) => {
          if (!applyApiFieldErrors(error, setError, ['finalPrice'])) {
            setFormError(getErrorMessage(error));
          }
        },
      },
    );
  });

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="flex flex-col gap-5">
      {formError && <InlineAlert tone="danger">{formError}</InlineAlert>}
      {sale.status === 'COMPLETED' && (
        <InlineAlert tone="info">
          The calendar event for this sale moves with the sale date automatically.
        </InlineAlert>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Final selling price (₹)"
          inputMode="numeric"
          error={errors.finalPrice?.message}
          hint={
            /^\d+$/.test(finalPrice)
              ? `${formatCurrency(Number(finalPrice))}. Asking price was ${formatCurrency(sale.originalPrice)}.`
              : undefined
          }
          {...register('finalPrice')}
        />
        <TextField
          label="Sale date"
          type="date"
          error={errors.saleDate?.message}
          {...register('saleDate')}
        />
        <TextField
          label="Transaction reference"
          error={errors.transactionRef?.message}
          className="sm:col-span-2"
          {...register('transactionRef')}
        />
        <TextareaField
          label="Notes"
          rows={4}
          error={errors.notes?.message}
          className="sm:col-span-2"
          {...register('notes')}
        />
      </div>
      <div className="flex justify-end gap-2 pb-1">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={updateDetails.isPending}>
          Save changes
        </Button>
      </div>
    </form>
  );
};

/** Edit price, date, reference and notes. */
export const EditSaleDialog = ({ sale, open, onClose }: SaleDialogProps) => (
  <Modal
    open={open}
    onClose={onClose}
    title={`Edit ${sale.referenceId}`}
    description="Change the agreed price, date or reference."
    size="lg"
  >
    {open && <DetailsForm sale={sale} onClose={onClose} />}
  </Modal>
);

const PAYMENT_OPTIONS = PAYMENT_STATUSES.map((status) => ({
  value: status,
  label: PAYMENT_STATUS_META[status].label,
}));

const PaymentForm = ({ sale, onClose }: Omit<SaleDialogProps, 'open'>) => {
  const { updatePayment } = useSaleActions(sale.id);
  const [status, setStatus] = useState<PaymentStatus>(sale.paymentStatus);
  const [amount, setAmount] = useState(
    sale.paymentStatus === 'PARTIALLY_PAID' ? String(sale.amountPaid) : '',
  );
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    setError(null);
    let amountPaid = 0;
    if (status === 'PAID') amountPaid = sale.finalPrice;
    if (status === 'PARTIALLY_PAID') {
      if (!/^\d+$/.test(amount) || Number(amount) <= 0) {
        setError('Enter the amount received so far.');
        return;
      }
      if (Number(amount) >= sale.finalPrice) {
        setError(`A partial payment must be less than ${formatCurrency(sale.finalPrice)}.`);
        return;
      }
      amountPaid = Number(amount);
    }
    updatePayment.mutate(
      { paymentStatus: status, amountPaid },
      {
        onSuccess: onClose,
        onError: (failure) => {
          setError(getErrorMessage(failure));
        },
      },
    );
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      noValidate
      className="flex flex-col gap-5"
    >
      <SelectField
        label="Payment status"
        options={PAYMENT_OPTIONS}
        value={status}
        onChange={(event) => {
          setStatus(event.target.value as PaymentStatus);
        }}
      />
      {status === 'PARTIALLY_PAID' && (
        <TextField
          label="Amount received so far (₹)"
          inputMode="numeric"
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value.trim());
          }}
          error={error ?? undefined}
          hint={
            /^\d+$/.test(amount)
              ? `${formatCurrency(Number(amount))} of ${formatCurrency(sale.finalPrice)}`
              : `Selling price: ${formatCurrency(sale.finalPrice)}`
          }
        />
      )}
      {error && status !== 'PARTIALLY_PAID' && <InlineAlert tone="danger">{error}</InlineAlert>}
      <div className="flex justify-end gap-2 pb-1">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={updatePayment.isPending}>
          Save payment
        </Button>
      </div>
    </form>
  );
};

/** Record how much of the selling price has been received. */
export const PaymentDialog = ({ sale, open, onClose }: SaleDialogProps) => (
  <Modal
    open={open}
    onClose={onClose}
    title="Update payment"
    description={`${sale.referenceId}: ${formatCurrency(sale.amountPaid)} of ${formatCurrency(sale.finalPrice)} received so far.`}
    size="sm"
  >
    {open && <PaymentForm sale={sale} onClose={onClose} />}
  </Modal>
);

const CancelForm = ({ sale, onClose }: Omit<SaleDialogProps, 'open'>) => {
  const { cancel } = useSaleActions(sale.id);
  const [reason, setReason] = useState('');
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        cancel.mutate(reason, { onSuccess: onClose });
      }}
      className="flex flex-col gap-5"
    >
      <TextareaField
        label="Reason"
        hint="Optional. Added to the sale notes and the lead history."
        rows={3}
        placeholder="Buyer’s home loan was not approved."
        value={reason}
        onChange={(event) => {
          setReason(event.target.value);
        }}
      />
      <div className="flex justify-end gap-2 pb-1">
        <Button variant="ghost" onClick={onClose} disabled={cancel.isPending}>
          Keep sale
        </Button>
        <Button type="submit" variant="danger" loading={cancel.isPending}>
          Cancel sale
        </Button>
      </div>
    </form>
  );
};

/** Cancels an in-progress sale; the property becomes available again. */
export const CancelSaleDialog = ({
  sale,
  propertyName,
  open,
  onClose,
}: SaleDialogProps & { propertyName: string }) => (
  <Modal
    open={open}
    onClose={onClose}
    title={`Cancel ${sale.referenceId}?`}
    description={`${propertyName} will be released and marked Available again. The cancelled sale stays in the sales history.`}
    size="md"
  >
    {open && <CancelForm sale={sale} onClose={onClose} />}
  </Modal>
);
