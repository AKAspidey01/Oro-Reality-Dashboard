import { PhoneCall } from 'lucide-react';
import { useId, useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { Select } from '@/components/forms/Select';
import { TextareaField } from '@/components/forms/TextareaField';
import { Modal } from '@/components/overlays/Modal';
import { PATHS } from '@/constants/routes';

import { LEAD_STATUS_META, MANUAL_LEAD_STATUSES } from '../constants/lead-meta';
import { useLeadActions } from '../hooks/useLeads';
import type { Lead, LeadStatus } from '../types/lead.types';
import { LeadPriorityBadge, LeadStatusBadge } from './LeadBadges';

const STATUS_OPTIONS = MANUAL_LEAD_STATUSES.map((status) => ({
  value: status,
  label: LEAD_STATUS_META[status].label,
}));

const LogContactModal = ({
  lead,
  open,
  onClose,
}: {
  lead: Lead;
  open: boolean;
  onClose: () => void;
}) => {
  const { markContacted } = useLeadActions(lead.id);
  const [summary, setSummary] = useState('');

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log contact"
      description={`Record a call, message or meeting with ${lead.fullName}.`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            loading={markContacted.isPending}
            onClick={() => {
              markContacted.mutate(summary, {
                onSuccess: () => {
                  setSummary('');
                  onClose();
                },
              });
            }}
          >
            Log contact
          </Button>
        </>
      }
    >
      <TextareaField
        label="What was discussed?"
        rows={4}
        placeholder="Called to confirm the site visit; asked for the maintenance breakdown."
        hint={lead.status === 'NEW' ? 'The lead moves from New to Contacted.' : undefined}
        value={summary}
        onChange={(event) => {
          setSummary(event.target.value);
        }}
      />
    </Modal>
  );
};

/** Status, priority and contact logging. Converted leads are locked to their sale. */
export const LeadStatusPanel = ({ lead }: { lead: Lead }) => {
  const selectId = useId();
  const { setStatus } = useLeadActions(lead.id);
  const [logOpen, setLogOpen] = useState(false);
  const isConverted = lead.status === 'CONVERTED';

  return (
    <Panel title="Status">
      <div className="flex flex-col gap-4">
        {isConverted ? (
          <div className="flex flex-col gap-2.5">
            <div>
              <LeadStatusBadge status={lead.status} />
            </div>
            <p className="text-sm text-ink-muted">
              Converted through a completed sale, so the status is locked.
            </p>
            {lead.customerId && (
              <Link
                to={PATHS.customerDetail(lead.customerId)}
                className="self-start rounded-sm text-sm font-semibold text-accent focus-ring hover:underline"
              >
                View customer profile
              </Link>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <label htmlFor={selectId} className="text-sm font-semibold text-ink-muted">
              Lead status
            </label>
            <Select
              id={selectId}
              controlSize="md"
              options={STATUS_OPTIONS}
              value={lead.status}
              disabled={setStatus.isPending}
              onChange={(event) => {
                setStatus.mutate(event.target.value as LeadStatus);
              }}
            />
            <p className="text-sm text-ink-muted">
              A lead becomes Converted when its sale is completed in Sales.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
          <span className="text-sm font-semibold text-ink-muted">Priority</span>
          <LeadPriorityBadge priority={lead.priority} />
        </div>

        {!isConverted && (
          <Button
            variant="secondary"
            leadingIcon={PhoneCall}
            fullWidth
            onClick={() => {
              setLogOpen(true);
            }}
          >
            Log contact
          </Button>
        )}
      </div>
      <LogContactModal
        lead={lead}
        open={logOpen}
        onClose={() => {
          setLogOpen(false);
        }}
      />
    </Panel>
  );
};
