import type { ReactNode } from 'react';

import { Amount } from '@/components/data-display/Amount';
import { formatNumber } from '@/utils/format';

import type { SaleListResult } from '../api/sales.api';

const Stat = ({ label, children, hint }: { label: string; children: ReactNode; hint: string }) => (
  <div className="rounded-xl bg-surface px-4 py-3.5 shadow-panel sm:px-5 sm:py-4">
    <p className="text-sm font-semibold text-ink-muted">{label}</p>
    <div className="mt-1.5">{children}</div>
    <p className="mt-1 hidden text-sm text-ink-subtle sm:block">{hint}</p>
  </div>
);

/** Headline figures for the sales list (all time; not affected by filters). */
export const SalesSummary = ({ result }: { result: SaleListResult }) => (
  <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
    <Stat label="Completed revenue" hint="All completed sales">
      <Amount value={result.completedRevenue} compact size="lg" />
    </Stat>
    <Stat label="In the pipeline" hint="Sales in progress">
      <Amount value={result.pipelineValue} compact size="lg" />
    </Stat>
    <Stat label="Completed sales" hint="Properties sold">
      <span className="text-2xl font-bold text-ink figures">
        {formatNumber(result.statusCounts.COMPLETED)}
      </span>
    </Stat>
    <Stat label="In progress" hint="Reserved, awaiting completion">
      <span className="text-2xl font-bold text-ink figures">
        {formatNumber(result.statusCounts.IN_PROGRESS)}
      </span>
    </Stat>
  </div>
);
