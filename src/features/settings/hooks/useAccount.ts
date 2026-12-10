import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '@/store/auth.store';
import { toast } from '@/store/toast.store';

import { accountApi, accountKeys } from '../api/account.api';

export const useAccount = () =>
  useQuery({
    queryKey: accountKeys.detail(),
    queryFn: accountApi.get,
  });

export const useUpdateUsername = () => {
  const queryClient = useQueryClient();
  const updateAdmin = useAuthStore((state) => state.updateAdmin);

  return useMutation({
    mutationFn: accountApi.updateUsername,
    onSuccess: (account) => {
      queryClient.setQueryData(accountKeys.detail(), account);
      updateAdmin(account);
      toast.success('Username updated', `You now sign in as ${account.username}.`);
    },
  });
};

export const useChangePassword = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: accountApi.changePassword,
    onSuccess: (account) => {
      queryClient.setQueryData(accountKeys.detail(), account);
      toast.success('Password changed', 'Use your new password the next time you sign in.');
    },
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const updateAdmin = useAuthStore((state) => state.updateAdmin);

  return useMutation({
    mutationFn: accountApi.updateProfile,
    onSuccess: (account) => {
      queryClient.setQueryData(accountKeys.detail(), account);
      updateAdmin(account);
      toast.success('Profile updated');
    },
  });
};
