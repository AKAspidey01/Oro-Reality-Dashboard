import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';

import { getErrorMessage } from '@/services/api/api-error';
import { toast } from '@/store/toast.store';

import { saleKeys, salesApi } from '../api/sales.api';
import type {
  PaymentInput,
  RecordSaleInput,
  SaleDetailsInput,
  SaleListParams,
} from '../api/sales.api';

// Cached queries refresh automatically after any demo-data write (see QueryProvider),
// so completing a sale updates properties, leads, customers and the calendar everywhere.

const showError = (title: string) => (error: unknown) => {
  toast.error(title, getErrorMessage(error));
};

export const useSales = (params: SaleListParams) =>
  useQuery({
    queryKey: saleKeys.list(params),
    queryFn: () => salesApi.list(params),
    placeholderData: keepPreviousData,
  });

export const useSale = (id: string) =>
  useQuery({ queryKey: saleKeys.detail(id), queryFn: () => salesApi.get(id) });

export const useSellableProperties = () =>
  useQuery({
    queryKey: [...saleKeys.all, 'sellable-properties'],
    queryFn: salesApi.sellableProperties,
  });

/** Errors surface in the form (field errors) — no toast. */
export const useRecordSale = () =>
  useMutation({
    mutationFn: (input: RecordSaleInput) => salesApi.record(input),
    onSuccess: (sale) => {
      toast.success(
        sale.status === 'COMPLETED' ? 'Sale completed' : 'Sale recorded',
        sale.status === 'COMPLETED'
          ? 'The property is marked sold and the sale is on the calendar.'
          : 'The property is reserved until the sale is completed.',
      );
    },
  });

export const useSaleActions = (id: string) => ({
  complete: useMutation({
    mutationFn: () => salesApi.complete(id),
    onSuccess: () => {
      toast.success(
        'Sale completed',
        'Property marked sold, lead converted and the sale added to the calendar.',
      );
    },
    onError: showError('Sale not completed'),
  }),
  cancel: useMutation({
    mutationFn: (reason: string) => salesApi.cancel(id, reason),
    onSuccess: () => {
      toast.success('Sale cancelled', 'The property is available again.');
    },
    onError: showError('Sale not cancelled'),
  }),
  updateDetails: useMutation({
    mutationFn: (input: SaleDetailsInput) => salesApi.updateDetails(id, input),
    onSuccess: () => {
      toast.success('Sale updated');
    },
  }),
  updatePayment: useMutation({
    mutationFn: (input: PaymentInput) => salesApi.updatePayment(id, input),
    onSuccess: () => {
      toast.success('Payment updated');
    },
  }),
});
