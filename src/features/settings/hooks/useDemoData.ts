import { useMutation, useQuery } from '@tanstack/react-query';

import { getErrorMessage } from '@/services/api/api-error';
import { toast } from '@/store/toast.store';

import { demoDataApi, demoDataKeys } from '../api/demo-data.api';

// Cached queries refresh automatically after the reset (see QueryProvider).

export const useDemoDataSummary = () =>
  useQuery({ queryKey: demoDataKeys.summary, queryFn: demoDataApi.summary });

export const useResetDemoData = () =>
  useMutation({
    mutationFn: demoDataApi.reset,
    onSuccess: () => {
      toast.success('Demo data reset', 'Every module is back to the original sample records.');
    },
    onError: (error) => {
      toast.error('Demo data not reset', getErrorMessage(error));
    },
  });
