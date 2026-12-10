import { Ellipsis, Handshake, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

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
import { useProperty } from '@/features/properties';
import { getErrorMessage } from '@/services/api/api-error';
import { cn } from '@/utils/cn';

import { LeadActivityTimeline } from '../components/LeadActivityTimeline';
import { LeadPriorityBadge, LeadSourceBadge, LeadStatusBadge } from '../components/LeadBadges';
import {
  LeadContactPanel,
  LeadInquiryPanel,
  LeadRecordPanel,
} from '../components/LeadDetailPanels';
import { LeadFollowUpPanel } from '../components/LeadFollowUpPanel';
import { LeadFormDrawer } from '../components/LeadFormDrawer';
import { LeadNotesPanel } from '../components/LeadNotesPanel';
import { LeadStatusPanel } from '../components/LeadStatusPanel';
import { useDeleteLead, useLead } from '../hooks/useLeads';
import { isOpenLead } from '../utils/lead-format';

const BACK_TO_LIST = { to: ROUTE_PATHS.leads, label: 'Leads' };

export const LeadDetailPage = () => {
  const { leadId = '' } = useParams();
  const navigate = useNavigate();
  const query = useLead(leadId);
  const property = useProperty(query.data?.propertyId ?? '');
  const deleteLead = useDeleteLead();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (query.isPending) return <PageLoader label="Loading lead" />;

  if (query.isError) {
    return (
      <>
        <PageHeader title="Lead" backTo={BACK_TO_LIST} />
        <Panel>
          <ErrorState
            title="This lead couldn’t be shown"
            description={getErrorMessage(query.error)}
            action={
              <Link
                to={ROUTE_PATHS.leads}
                className={cn(BUTTON_BASE, BUTTON_VARIANTS.secondary, BUTTON_SIZES.md)}
              >
                Back to leads
              </Link>
            }
          />
        </Panel>
      </>
    );
  }

  const lead = query.data;
  const linkedProperty = lead.propertyId && property.data ? property.data : null;
  const canDelete = lead.status !== 'CONVERTED';

  return (
    <>
      <PageHeader
        title={lead.fullName}
        description={
          lead.status === 'CONVERTED'
            ? 'Converted to a customer through a completed sale.'
            : lead.preferredLocation
              ? `Looking in ${lead.preferredLocation}`
              : undefined
        }
        backTo={BACK_TO_LIST}
        meta={
          <>
            <span className="text-sm font-semibold text-ink-muted figures">{lead.referenceId}</span>
            <LeadStatusBadge status={lead.status} />
            <LeadPriorityBadge priority={lead.priority} />
            <LeadSourceBadge source={lead.source} />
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
            {isOpenLead(lead) && (
              <Link
                to={PATHS.saleCreate({ leadId: lead.id, propertyId: lead.propertyId ?? undefined })}
                className={cn(BUTTON_BASE, BUTTON_VARIANTS.primary, BUTTON_SIZES.md)}
              >
                <Handshake className="size-4" strokeWidth={2} aria-hidden />
                Convert to sale
              </Link>
            )}
            {canDelete && (
              <Menu
                label="More actions"
                items={[
                  {
                    label: 'Delete lead',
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
          <LeadInquiryPanel lead={lead} property={linkedProperty} />
          <LeadNotesPanel lead={lead} />
          <LeadActivityTimeline activities={lead.activities} />
        </div>
        <aside className="flex flex-col gap-4 lg:sticky lg:top-22 xl:gap-5">
          <LeadStatusPanel lead={lead} />
          <LeadFollowUpPanel lead={lead} />
          <LeadContactPanel lead={lead} />
          <LeadRecordPanel lead={lead} />
        </aside>
      </div>

      <LeadFormDrawer
        open={editing}
        lead={lead}
        onClose={() => {
          setEditing(false);
        }}
      />

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => {
          setConfirmDelete(false);
        }}
        onConfirm={() => {
          deleteLead.mutate(
            { id: lead.id, name: lead.fullName },
            {
              onSuccess: () => {
                void navigate(ROUTE_PATHS.leads, { replace: true });
              },
              onSettled: () => {
                setConfirmDelete(false);
              },
            },
          );
        }}
        loading={deleteLead.isPending}
        title="Delete lead?"
        description={`Are you sure you want to delete ${lead.fullName} (${lead.referenceId})? Their notes and activity history are removed. This can’t be undone.`}
        confirmLabel="Delete lead"
        tone="danger"
      />
    </>
  );
};
