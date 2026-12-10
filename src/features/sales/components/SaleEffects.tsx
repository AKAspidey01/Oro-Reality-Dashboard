import { CalendarCheck2, CircleUserRound, Globe, UserRoundCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { Panel } from '@/components/common/Panel';
import { formatDate } from '@/utils/format';

interface SaleEffectsProps {
  status: 'IN_PROGRESS' | 'COMPLETED';
  propertyName: string | null;
  leadName: string | null;
  customerName: string | null;
  isNewCustomer: boolean;
  saleDate: string;
}

const Effect = ({ icon: Icon, children }: { icon: LucideIcon; children: string }) => (
  <li className="flex gap-3">
    <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-muted text-ink-muted">
      <Icon className="size-4" strokeWidth={1.75} aria-hidden />
    </span>
    <span className="text-sm text-ink">{children}</span>
  </li>
);

/** Explains, before saving, every record the sale will change. */
export const SaleEffects = ({
  status,
  propertyName,
  leadName,
  customerName,
  isNewCustomer,
  saleDate,
}: SaleEffectsProps) => {
  const property = propertyName ?? 'The property';
  const customer = customerName ?? 'The customer';
  const completed = status === 'COMPLETED';

  return (
    <Panel title="What happens when you save" description="These records update together.">
      <ul className="flex flex-col gap-3.5">
        <Effect icon={Globe}>
          {completed
            ? `${property} is marked Sold and removed from the website automatically.`
            : `${property} is marked Reserved and hidden from the website until the sale completes.`}
        </Effect>
        <Effect icon={CircleUserRound}>
          {isNewCustomer
            ? `A customer profile is created for ${customer} and linked to this sale.`
            : `${customer}’s profile shows this ${completed ? 'purchase' : 'sale in progress'}.`}
        </Effect>
        {leadName && (
          <Effect icon={UserRoundCheck}>
            {completed
              ? `${leadName}’s lead is marked Converted.`
              : `${leadName}’s lead moves to Negotiation.`}
          </Effect>
        )}
        <Effect icon={CalendarCheck2}>
          {completed
            ? `A “Property sold” event is added to the calendar${saleDate ? ` on ${formatDate(saleDate)}` : ''}.`
            : 'The calendar event is added when you complete the sale.'}
        </Effect>
      </ul>
    </Panel>
  );
};
