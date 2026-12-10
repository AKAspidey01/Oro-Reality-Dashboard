import { Mail, MessageCircle, Phone } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { Panel } from '@/components/common/Panel';
import { Amount } from '@/components/data-display/Amount';
import { PATHS } from '@/constants/routes';
import {
  AvailabilityBadge,
  formatShortLocation,
  getCoverImage,
  getTypeLabel,
  PropertyPhoto,
} from '@/features/properties';
import type { Property } from '@/features/properties';
import { formatDateTime, formatRelative } from '@/utils/format';

import type { Lead } from '../types/lead.types';
import { formatBudget, toDialable } from '../utils/lead-format';

const Detail = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-0.5">
    <dt className="text-sm text-ink-muted">{label}</dt>
    <dd className="text-base font-semibold text-ink">{children}</dd>
  </div>
);

const ContactRow = ({
  icon: Icon,
  label,
  value,
  href,
  external = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  href: string;
  external?: boolean;
}) => (
  <li>
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className="group -mx-2 flex items-center gap-3 rounded-lg p-2 focus-ring transition-colors hover:bg-surface-muted"
    >
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
        <Icon className="size-4" strokeWidth={2} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-sm text-ink-muted">{label}</span>
        <span className="block truncate font-semibold text-ink figures group-hover:underline">
          {value}
        </span>
      </span>
      {external && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  </li>
);

export const LeadContactPanel = ({ lead }: { lead: Lead }) => (
  <Panel title="Contact">
    <ul className="flex flex-col gap-1">
      <ContactRow
        icon={Phone}
        label="Mobile"
        value={lead.phone}
        href={`tel:+${toDialable(lead.phone)}`}
      />
      {lead.whatsapp && (
        <ContactRow
          icon={MessageCircle}
          label="WhatsApp"
          value={lead.whatsapp}
          href={`https://wa.me/${toDialable(lead.whatsapp)}`}
          external
        />
      )}
      {lead.email && (
        <ContactRow icon={Mail} label="Email" value={lead.email} href={`mailto:${lead.email}`} />
      )}
    </ul>
  </Panel>
);

const PropertyCard = ({ property }: { property: Property }) => (
  <Link
    to={PATHS.propertyDetail(property.id)}
    className="-mx-2 flex items-center gap-4 rounded-lg p-2 focus-ring transition-colors hover:bg-surface-muted"
  >
    <PropertyPhoto
      image={getCoverImage(property)}
      alt=""
      className="h-20 w-28 shrink-0 rounded-md"
    />
    <div className="min-w-0 flex-1">
      <p className="line-clamp-1 font-semibold text-ink">{property.name}</p>
      <p className="text-sm text-ink-muted">{formatShortLocation(property)}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <Amount value={property.pricing.price} compact size="sm" />
        <AvailabilityBadge status={property.availabilityStatus} />
      </div>
    </div>
  </Link>
);

export const LeadInquiryPanel = ({ lead, property }: { lead: Lead; property: Property | null }) => {
  const budget = formatBudget(lead);
  return (
    <Panel
      title="Inquiry"
      description={
        lead.source === 'WEBSITE' ? 'Sent from the website contact form.' : 'Recorded by the team.'
      }
    >
      {lead.message ? (
        <blockquote className="max-w-[70ch] border-l-2 border-accent/40 pl-4 text-base leading-relaxed whitespace-pre-line text-ink">
          {lead.message}
        </blockquote>
      ) : (
        <p className="text-base text-ink-muted">No message was left.</p>
      )}

      {property && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="mb-2 text-sm font-semibold text-ink-muted">Interested property</p>
          <PropertyCard property={property} />
        </div>
      )}

      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-4 sm:grid-cols-3">
        <Detail label="Property type">
          {lead.interestedType ? getTypeLabel(lead.interestedType) : 'Any'}
        </Detail>
        <Detail label="Preferred location">{lead.preferredLocation || 'Not specified'}</Detail>
        <Detail label="Budget">
          <span className="figures">{budget ?? 'Not specified'}</span>
        </Detail>
      </dl>
    </Panel>
  );
};

export const LeadRecordPanel = ({ lead }: { lead: Lead }) => (
  <Panel title="Record">
    <dl className="grid gap-4">
      <Detail label="Reference">
        <span className="figures">{lead.referenceId}</span>
      </Detail>
      <Detail label="Received">
        <span title={formatDateTime(lead.createdAt)}>{formatDateTime(lead.createdAt)}</span>
      </Detail>
      <Detail label="Last contacted">
        {lead.lastContactedAt ? (
          <span title={formatDateTime(lead.lastContactedAt)}>
            {formatRelative(lead.lastContactedAt)}
          </span>
        ) : (
          'Not yet'
        )}
      </Detail>
      <Detail label="Last updated">
        <span title={formatDateTime(lead.updatedAt)}>{formatRelative(lead.updatedAt)}</span>
      </Detail>
    </dl>
  </Panel>
);
