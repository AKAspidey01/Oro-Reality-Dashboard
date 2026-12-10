import { Handshake, Ellipsis, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { BUTTON_BASE, BUTTON_SIZES, BUTTON_VARIANTS } from '@/components/common/button-styles';
import { IconButton } from '@/components/common/IconButton';
import { Panel } from '@/components/common/Panel';
import { ErrorState } from '@/components/feedback/ErrorState';
import { PageLoader } from '@/components/feedback/PageLoader';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfirmDialog } from '@/components/overlays/ConfirmDialog';
import { Menu } from '@/components/overlays/Menu';
import { PATHS, ROUTE_PATHS } from '@/constants/routes';
import { getErrorMessage } from '@/services/api/api-error';
import { cn } from '@/utils/cn';

import { CustomerFormDrawer } from '../components/CustomerFormDrawer';
import {
  CustomerContactPanel,
  CustomerNotesPanel,
  CustomerRecordPanel,
  CustomerSummaryPanel,
  LeadOriginPanel,
  PurchasedPropertiesPanel,
  PurchaseHistoryPanel,
} from '../components/CustomerProfilePanels';
import { useCustomerProfile, useDeleteCustomer } from '../hooks/useCustomers';

const BACK_TO_LIST = { to: ROUTE_PATHS.customers, label: 'Customers' };

export const CustomerProfilePage = () => {
  const { customerId = '' } = useParams();
  const navigate = useNavigate();
  const query = useCustomerProfile(customerId);
  const deleteCustomer = useDeleteCustomer();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (query.isPending) return <PageLoader label="Loading customer" />;

  if (query.isError) {
    return (
      <>
        <PageHeader title="Customer" backTo={BACK_TO_LIST} />
        <Panel>
          <ErrorState
            title="This customer couldn’t be shown"
            description={getErrorMessage(query.error)}
            action={
              <Link
                to={ROUTE_PATHS.customers}
                className={cn(BUTTON_BASE, BUTTON_VARIANTS.secondary, BUTTON_SIZES.md)}
              >
                Back to customers
              </Link>
            }
          />
        </Panel>
      </>
    );
  }

  const profile = query.data;
  const { customer, summary, purchases, lead } = profile;
  // Customers with any sale record are kept for the sales history (the API enforces this too).
  const canDelete = purchases.length === 0;

  return (
    <>
      <PageHeader
        title={customer.fullName}
        description={`${customer.city}, ${customer.state}`}
        backTo={BACK_TO_LIST}
        meta={
          <>
            <span className="text-sm font-semibold text-ink-muted figures">
              {customer.referenceId}
            </span>
            {summary.purchasedCount > 1 && <Badge tone="violet">Repeat buyer</Badge>}
            {summary.inProgressCount > 0 && (
              <Badge tone="warning" dot>
                Sale in progress
              </Badge>
            )}
            {lead && (
              <Link
                to={PATHS.leadDetail(lead.id)}
                className="rounded-sm text-sm font-semibold text-accent focus-ring hover:underline"
              >
                Converted from lead {lead.referenceId}
              </Link>
            )}
          </>
        }
        actions={
          <>
            <Button
              variant="secondary"
              leadingIcon={Pencil}
              onClick={() => {
                setEditing(true);
              }}
            >
              Edit
            </Button>
            <Link
              to={PATHS.saleCreate({ customerId: customer.id })}
              className={cn(BUTTON_BASE, BUTTON_VARIANTS.primary, BUTTON_SIZES.md)}
            >
              <Handshake className="size-4" strokeWidth={2} aria-hidden />
              Record purchase
            </Link>
            {canDelete && (
              <Menu
                label="More actions"
                items={[
                  {
                    label: 'Delete customer',
                    icon: Trash2,
                    tone: 'danger',
                    onSelect: () => {
                      setConfirmDelete(true);
                    },
                  },
                ]}
                trigger={(props) => (
                  <IconButton {...props} icon={Ellipsis} label="More actions" variant="secondary" />
                )}
              />
            )}
          </>
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-5">
        <div className="flex min-w-0 flex-col gap-4 xl:gap-5">
          <CustomerContactPanel customer={customer} />
          <PurchasedPropertiesPanel purchases={purchases} customerId={customer.id} />
          <PurchaseHistoryPanel
            purchases={purchases}
            onOpenSale={(saleId) => {
              void navigate(PATHS.saleDetail(saleId));
            }}
          />
          <CustomerNotesPanel notes={customer.notes} />
        </div>
        <aside className="flex flex-col gap-4 lg:sticky lg:top-22 xl:gap-5">
          <CustomerSummaryPanel profile={profile} />
          <LeadOriginPanel lead={lead} />
          <CustomerRecordPanel customer={customer} />
          {!canDelete && (
            <p className="px-1 text-sm text-ink-muted">
              This customer has sale records, so the profile is kept for the sales history and can’t
              be deleted.
            </p>
          )}
        </aside>
      </div>

      <CustomerFormDrawer
        open={editing}
        onClose={() => {
          setEditing(false);
        }}
        customer={customer}
      />

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => {
          setConfirmDelete(false);
        }}
        onConfirm={() => {
          deleteCustomer.mutate(
            { id: customer.id, name: customer.fullName },
            {
              onSuccess: () => {
                void navigate(ROUTE_PATHS.customers, { replace: true });
              },
              onSettled: () => {
                setConfirmDelete(false);
              },
            },
          );
        }}
        loading={deleteCustomer.isPending}
        title="Delete customer?"
        description={`Are you sure you want to delete ${customer.fullName} (${customer.referenceId})? This action can’t be undone.`}
        confirmLabel="Delete customer"
        tone="danger"
      />
    </>
  );
};
