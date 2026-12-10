import { RotateCcw } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { ConfirmDialog } from '@/components/overlays/ConfirmDialog';
import { formatDateTime, formatNumber } from '@/utils/format';

import { useDemoDataSummary, useResetDemoData } from '../hooks/useDemoData';

const LABELS = [
  ['properties', 'Properties'],
  ['leads', 'Leads'],
  ['customers', 'Customers'],
  ['sales', 'Sales'],
  ['events', 'Calendar events'],
  ['notifications', 'Notifications'],
] as const;

/** Explains where demo records live and lets the administrator restore the sample data. */
export const DemoDataPanel = () => {
  const summary = useDemoDataSummary();
  const reset = useResetDemoData();
  const [confirming, setConfirming] = useState(false);

  return (
    <Panel
      title="Demo data"
      description="Records are saved in this browser until the backend is connected. Your sign-in details are not affected by a reset."
    >
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
        {LABELS.map(([key, label]) => (
          <div key={key} className="flex flex-col gap-0.5">
            <dt className="text-sm text-ink-muted">{label}</dt>
            <dd className="text-lg font-bold text-ink">
              {summary.data ? formatNumber(summary.data[key]) : '–'}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-muted">
          {summary.data
            ? `Sample data created ${formatDateTime(summary.data.seededAt)}.`
            : 'Loading…'}
        </p>
        <Button
          variant="secondary"
          leadingIcon={RotateCcw}
          onClick={() => {
            setConfirming(true);
          }}
        >
          Reset demo data
        </Button>
      </div>

      <ConfirmDialog
        open={confirming}
        onClose={() => {
          setConfirming(false);
        }}
        onConfirm={() => {
          reset.mutate(undefined, {
            onSettled: () => {
              setConfirming(false);
            },
          });
        }}
        loading={reset.isPending}
        title="Reset demo data?"
        description="Every property, lead, customer, sale, event and notification you added or changed is replaced with the original sample data. This can’t be undone."
        confirmLabel="Reset demo data"
        tone="danger"
      />
    </Panel>
  );
};
