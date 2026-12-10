import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { PageLoader } from '@/components/feedback/PageLoader';
import { PageHeader } from '@/components/layout/PageHeader';
import { PATHS, ROUTE_PATHS } from '@/constants/routes';
import { useCustomerOptions } from '@/features/customers';
import { useLeadOptions } from '@/features/leads';
import type { Lead } from '@/features/leads';
import { usePropertyOptions } from '@/features/properties';
import type { Property } from '@/features/properties';
import { getErrorMessage } from '@/services/api/api-error';
import { toDateKey } from '@/utils/date';

import { RecordSaleForm } from '../components/RecordSaleForm';
import { useRecordSale, useSellableProperties } from '../hooks/useSales';
import type { RecordSaleFormValues } from '../schemas/record-sale.schema';

const BACK = { to: ROUTE_PATHS.sales, label: 'Sales' };

/** Why a requested property can't be sold right now. */
const unsellableReason = (property: Property): string => {
  if (property.availabilityStatus === 'SOLD') {
    return `${property.name} is already sold. A property can be sold only once.`;
  }
  if (property.availabilityStatus === 'INACTIVE') {
    return `${property.name} is inactive. Set it to Available in Properties before recording a sale.`;
  }
  return `${property.name} already has a sale in progress. Complete or cancel that sale first.`;
};

const buildDefaults = (
  params: URLSearchParams,
  sellable: readonly Property[],
  leads: readonly Lead[],
  customerIds: ReadonlySet<string>,
): RecordSaleFormValues => {
  const lead = leads.find((candidate) => candidate.id === params.get('leadId')) ?? null;
  const requestedProperty = params.get('propertyId') ?? lead?.propertyId ?? '';
  const property = sellable.find((candidate) => candidate.id === requestedProperty) ?? null;
  const customerId = params.get('customerId') ?? lead?.customerId ?? '';
  const existing = customerIds.has(customerId);

  return {
    propertyId: property?.id ?? '',
    leadId: lead?.id ?? '',
    customerMode: existing ? 'existing' : 'new',
    customerId: existing ? customerId : '',
    fullName: existing ? '' : (lead?.fullName ?? ''),
    email: existing ? '' : (lead?.email ?? ''),
    phone: existing ? '' : (lead?.phone ?? ''),
    alternatePhone: '',
    address: '',
    city: '',
    state: '',
    pinCode: '',
    finalPrice: property ? String(property.pricing.price) : '',
    saleDate: toDateKey(),
    status: 'IN_PROGRESS',
    paymentStatus: 'PENDING',
    amountPaid: '',
    transactionRef: '',
    notes: '',
  };
};

export const SaleCreatePage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sellable = useSellableProperties();
  const allProperties = usePropertyOptions();
  const customers = useCustomerOptions();
  const leads = useLeadOptions();
  const recordSale = useRecordSale();

  const openLeads = useMemo(
    () =>
      (leads.data ?? []).filter((lead) => lead.status !== 'CONVERTED' && lead.status !== 'LOST'),
    [leads.data],
  );

  const queries = [sellable, allProperties, customers, leads];
  const failed = queries.find((query) => query.isError);

  if (failed) {
    return (
      <>
        <PageHeader title="Record sale" backTo={BACK} />
        <Panel>
          <ErrorState
            title="The sale form couldn’t load"
            description={getErrorMessage(failed.error)}
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  for (const query of queries) void query.refetch();
                }}
              >
                Try again
              </Button>
            }
          />
        </Panel>
      </>
    );
  }

  if (!sellable.data || !allProperties.data || !customers.data || !leads.data) {
    return <PageLoader label="Preparing the sale form" />;
  }

  const requestedId = searchParams.get('propertyId');
  const requested = requestedId
    ? allProperties.data.find((property) => property.id === requestedId)
    : undefined;
  const blocked =
    requested && !sellable.data.some((property) => property.id === requested.id) ? requested : null;

  return (
    <>
      <PageHeader
        title="Record sale"
        description="Reserve a property for a buyer, or record a completed sale. Related records update automatically."
        backTo={BACK}
      />
      <RecordSaleForm
        defaultValues={buildDefaults(
          searchParams,
          sellable.data,
          openLeads,
          new Set(customers.data.map((customer) => customer.id)),
        )}
        properties={sellable.data}
        customers={customers.data}
        leads={openLeads}
        notice={
          blocked ? (
            <InlineAlert tone="warning" title="This property can’t be sold">
              {unsellableReason(blocked)} Choose another property below.
            </InlineAlert>
          ) : null
        }
        onSubmit={recordSale.mutateAsync}
        onSaved={(sale) => {
          void navigate(PATHS.saleDetail(sale.id), { replace: true });
        }}
      />
    </>
  );
};
