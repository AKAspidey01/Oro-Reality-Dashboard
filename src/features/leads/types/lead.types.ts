import type { PropertyType } from '@/features/properties';

import type { LeadPriority, LeadSource, LeadStatus } from '../constants/lead-meta';

export type { LeadPriority, LeadSource, LeadStatus } from '../constants/lead-meta';

export type LeadActivityType =
  | 'CREATED'
  | 'UPDATED'
  | 'STATUS_CHANGED'
  | 'CONTACTED'
  | 'NOTE_ADDED'
  | 'FOLLOW_UP_SCHEDULED'
  | 'CONVERTED';

export interface LeadNote {
  id: string;
  text: string;
  createdAt: string;
}

export interface LeadActivity {
  id: string;
  type: LeadActivityType;
  /** Plain-language summary, e.g. "Status changed from Contacted to Interested". */
  description: string;
  createdAt: string;
}

/** A potential buyer, from a website inquiry or added by the administrator. */
export interface Lead {
  id: string;
  /** e.g. LD-00012 */
  referenceId: string;
  fullName: string;
  email: string | null;
  phone: string;
  whatsapp: string | null;
  /** The property the lead asked about, if any. */
  propertyId: string | null;
  interestedType: PropertyType | null;
  preferredLocation: string;
  budgetMin: number | null;
  budgetMax: number | null;
  message: string;
  source: LeadSource;
  status: LeadStatus;
  priority: LeadPriority;
  /** Next planned follow-up (ISO date-time). */
  followUpAt: string | null;
  notes: LeadNote[];
  /** Newest first. */
  activities: LeadActivity[];
  /** Set when the lead converts into a customer through a sale. */
  customerId: string | null;
  createdAt: string;
  updatedAt: string;
  lastContactedAt: string | null;
}
