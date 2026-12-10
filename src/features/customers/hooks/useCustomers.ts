import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';

import { getErrorMessage } from '@/services/api/api-error';
import { toast } from '@/store/toast.store';

import { customerKeys, customersApi } from '../api/customers.api';
import type { CustomerInput, CustomerListParams } from '../api/customers.api';

// Cached queries refresh automatically after any demo-data write (see QueryProvider).

export const useCustomers = (params: CustomerListParams) =>
  useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => customersApi.list(params),
    placeholderData: keepPreviousData,
  });

export const useCustomerOptions = () =>
  useQuery({ queryKey: customerKeys.options(), queryFn: customersApi.all });

export const useCustomerCities = () =>
  useQuery({ queryKey: customerKeys.cities(), queryFn: customersApi.cities });

export const useCustomerProfile = (id: string) =>
  useQuery({ queryKey: customerKeys.detail(id), queryFn: () => customersApi.getProfile(id) });

/** Errors surface in the form (field errors) — no toast. */
export const useCreateCustomer = () =>
  useMutation({
    mutationFn: (input: CustomerInput) => customersApi.create(input),
    onSuccess: (customer) => {
      toast.success('Customer added', `${customer.fullName} (${customer.referenceId})`);
    },
  });

export const useUpdateCustomer = (id: string) =>
  useMutation({
    mutationFn: (input: CustomerInput) => customersApi.update(id, input),
    onSuccess: () => {
      toast.success('Customer updated');
    },
  });

export const useDeleteCustomer = () =>
  useMutation({
    mutationFn: ({ id }: { id: string; name: string }) => customersApi.remove(id),
    onSuccess: (_, { name }) => {
      toast.success('Customer deleted', `${name} was removed.`);
    },
    onError: (error) => {
      toast.error('Customer not deleted', getErrorMessage(error));
    },
  });
