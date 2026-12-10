// Public API of the Leads feature. Other modules import from '@/features/leads' only.
export { leadsRoutes } from './routes';
export type {
  Lead,
  LeadActivity,
  LeadNote,
  LeadPriority,
  LeadSource,
  LeadStatus,
} from './types/lead.types';
export {
  LEAD_PRIORITIES,
  LEAD_PRIORITY_META,
  LEAD_SOURCES,
  LEAD_SOURCE_META,
  LEAD_STATUSES,
  LEAD_STATUS_META,
  OPEN_LEAD_STATUSES,
} from './constants/lead-meta';
export { useLead, useLeadOptions } from './hooks/useLeads';
