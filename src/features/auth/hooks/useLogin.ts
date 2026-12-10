import { useMutation } from '@tanstack/react-query';

import { useAuthStore } from '@/store/auth.store';

import { authApi } from '../api/auth.api';

export const useLogin = () => {
  const startSession = useAuthStore((state) => state.startSession);

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: startSession,
  });
};
