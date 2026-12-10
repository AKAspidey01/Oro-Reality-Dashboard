import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';

import { getErrorMessage } from '@/services/api/api-error';
import { toast } from '@/store/toast.store';

import { leadKeys, leadsApi } from '../api/leads.api';
import type { FollowUpInput, LeadInput, LeadListParams } from '../api/leads.api';
import { LEAD_STATUS_META } from '../constants/lead-meta';
import type { LeadStatus } from '../types/lead.types';

// Cached queries refresh automatically after any demo-data write (see QueryProvider).

const showError = (title: string) => (error: unknown) => {
  toast.error(title, getErrorMessage(error));
};

export const useLeads = (params: LeadListParams) =>
  useQuery({
    queryKey: leadKeys.list(params),
    queryFn: () => leadsApi.list(params),
    placeholderData: keepPreviousData,
  });

export const useLeadOptions = () =>
  useQuery({ queryKey: leadKeys.options(), queryFn: leadsApi.all });

export const useLead = (id: string) =>
  useQuery({ queryKey: leadKeys.detail(id), queryFn: () => leadsApi.get(id) });

/** Errors surface in the form (field errors) — no toast. */
export const useCreateLead = () =>
  useMutation({
    mutationFn: ({
      input,
      status,
      followUpAt,
    }: {
      input: LeadInput;
      status?: LeadStatus;
      followUpAt?: string | null;
    }) => leadsApi.create(input, { status, followUpAt }),
    onSuccess: (lead) => {
      toast.success('Lead added', `${lead.fullName} (${lead.referenceId})`);
    },
  });

export const useUpdateLead = (id: string) =>
  useMutation({
    mutationFn: (input: LeadInput) => leadsApi.update(id, input),
    onSuccess: () => {
      toast.success('Lead updated');
    },
  });

export const useLeadActions = (id: string) => ({
  setStatus: useMutation({
    mutationFn: (status: LeadStatus) => leadsApi.setStatus(id, status),
    onSuccess: (lead) => {
      toast.success(`Status set to ${LEAD_STATUS_META[lead.status].label.toLowerCase()}`);
    },
    onError: showError('Status not changed'),
  }),
  markContacted: useMutation({
    mutationFn: (summary: string) => leadsApi.markContacted(id, summary),
    onSuccess: () => {
      toast.success('Contact logged');
    },
    onError: showError('Contact not logged'),
  }),
  addNote: useMutation({
    mutationFn: (text: string) => leadsApi.addNote(id, text),
    onSuccess: () => {
      toast.success('Note added');
    },
  }),
  deleteNote: useMutation({
    mutationFn: (noteId: string) => leadsApi.deleteNote(id, noteId),
    onSuccess: () => {
      toast.success('Note deleted');
    },
    onError: showError('Note not deleted'),
  }),
  scheduleFollowUp: useMutation({
    mutationFn: (input: FollowUpInput) => leadsApi.scheduleFollowUp(id, input),
    onSuccess: () => {
      toast.success('Follow-up scheduled', 'It’s also on the calendar.');
    },
  }),
  clearFollowUp: useMutation({
    mutationFn: () => leadsApi.clearFollowUp(id),
    onSuccess: () => {
      toast.success('Follow-up cleared');
    },
    onError: showError('Follow-up not cleared'),
  }),
});

export const useDeleteLead = () =>
  useMutation({
    mutationFn: ({ id }: { id: string; name: string }) => leadsApi.remove(id),
    onSuccess: (_, { name }) => {
      toast.success('Lead deleted', `${name} was removed.`);
    },
    onError: showError('Lead not deleted'),
  });

export const useSimulateWebsiteInquiry = () =>
  useMutation({
    mutationFn: leadsApi.simulateWebsiteInquiry,
    onSuccess: ({ lead, duplicate }) => {
      if (duplicate)
        toast.info('Repeat inquiry', `${lead.fullName} already had an open lead — added to it.`);
      else toast.success('New website inquiry', `${lead.fullName} (${lead.referenceId})`);
    },
    onError: showError('Inquiry not received'),
  });
