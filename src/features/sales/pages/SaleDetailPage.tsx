import { CheckCircle2, CreditCard, Pencil, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { ErrorState } from '@/components/feedback/ErrorState';
import { PageLoader } from '@/components/feedback/PageLoader';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfirmDialog } from '@/components/overlays/ConfirmDialog';
import { ROUTE_PATHS } from '@/constants/routes';
import { getErrorMessage } from '@/services/api/api-error';
import { formatCurrency, formatDate } from '@/utils/format';

import { PaymentBadge, SaleStatusBadge } from '../components/SaleBadges';
import {
  CalendarPanel,
  CustomerPanel,
  LeadPanel,
  PaymentPanel,
  PricePanel,
  TransactionPanel,
} from '../components/SaleDetailPanels';
import { CancelSaleDialog, EditSaleDialog, PaymentDialog } from '../components/SaleDialogs';
import { SalePropertyCard } from '../components/SalePropertyCard';
import { useSale, useSaleActions } from '../hooks/useSales';

const BACK = { to: ROUTE_PATHS.sales, label: 'Sales' };

type DialogName = 'complete' | 'cancel' | 'edit' | 'payment' | null;

export const SaleDetailPage = () => {
  const { saleId = '' } = useParams();
  const query = useSale(saleId);
  const { complete } = useSaleActions(saleId);
  const [dialog, setDialog] = useState<DialogName>(null);
  const close = () => {
    setDialog(null);
  };

  if (query.isPending) return <PageLoader label="Loading sale" />;

  if (query.isError) {
    return (
      <>
        <PageHeader title="Sale" backTo={BACK} />
        <Panel>
          <ErrorState
            title="This sale couldn’t be shown"
            description={getErrorMessage(query.error)}
          />
        </Panel>
      </>
    );
  }

  const { sale, property, customer, lead, event } = query.data;
  const propertyName = property?.name ?? 'The property';
  const inProgress = sale.status === 'IN_PROGRESS';

  return (
    <>
      <PageHeader
        title={`${sale.referenceId}: ${propertyName}`}
        description={`${customer ? `Sold to ${customer.fullName}` : 'Sale'} on ${formatDate(sale.saleDate)} for ${formatCurrency(sale.finalPrice)}`}
        backTo={BACK}
        meta={
          <>
            <SaleStatusBadge status={sale.status} />
            <PaymentBadge status={sale.paymentStatus} />
          </>
        }
        actions={
          sale.status !== 'CANCELLED' && (
            <>
              <Button
                variant="secondary"
                leadingIcon={Pencil}
                onClick={() => {
                  setDialog('edit');
                }}
              >
                Edit details
              </Button>
              <Button
                variant="secondary"
                leadingIcon={CreditCard}
                onClick={() => {
                  setDialog('payment');
                }}
              >
                Update payment
              </Button>
              {inProgress && (
                <>
                  <Button
                    variant="ghost"
                    leadingIcon={XCircle}
                    className="text-danger hover:text-danger"
                    onClick={() => {
                      setDialog('cancel');
                    }}
                  >
                    Cancel sale
                  </Button>
                  <Button
                    leadingIcon={CheckCircle2}
                    onClick={() => {
                      setDialog('complete');
                    }}
                  >
                    Complete sale
                  </Button>
                </>
              )}
            </>
          )
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-5">
        <div className="flex min-w-0 flex-col gap-4 xl:gap-5">
          <Panel title="Property">
            {property ? (
              <SalePropertyCard property={property} />
            ) : (
              <p className="text-sm text-ink-muted">The property record is no longer available.</p>
            )}
          </Panel>
          <CustomerPanel customer={customer} />
          {lead && <LeadPanel lead={lead} />}
          <Panel title="Notes">
            <p className="max-w-[70ch] text-base leading-relaxed whitespace-pre-line text-ink">
              {sale.notes || 'No notes for this sale.'}
            </p>
          </Panel>
        </div>
        <aside className="flex flex-col gap-4 lg:sticky lg:top-22 xl:gap-5">
          <PricePanel sale={sale} />
          <PaymentPanel sale={sale} />
          <TransactionPanel sale={sale} />
          <CalendarPanel sale={sale} event={event} />
        </aside>
      </div>

      <ConfirmDialog
        open={dialog === 'complete'}
        onClose={close}
        onConfirm={() => {
          complete.mutate(undefined, { onSettled: close });
        }}
        loading={complete.isPending}
        title={`Complete ${sale.referenceId}?`}
        description={`${propertyName} will be marked Sold and removed from the website.${lead ? ` ${lead.fullName}’s lead becomes Converted.` : ''} A “Property sold” event is added to the calendar on ${formatDate(sale.saleDate)}. This can’t be undone.`}
        confirmLabel="Complete sale"
      />
      <CancelSaleDialog
        sale={sale}
        propertyName={propertyName}
        open={dialog === 'cancel'}
        onClose={close}
      />
      <EditSaleDialog sale={sale} open={dialog === 'edit'} onClose={close} />
      <PaymentDialog sale={sale} open={dialog === 'payment'} onClose={close} />
    </>
  );
};
