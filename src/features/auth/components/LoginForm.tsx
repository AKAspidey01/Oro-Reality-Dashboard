import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/common/Button';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { PasswordField } from '@/components/forms/PasswordField';
import { TextField } from '@/components/forms/TextField';
import { ApiError, getErrorMessage } from '@/services/api/api-error';
import { applyApiFieldErrors } from '@/utils/form-errors';

import { useLogin } from '../hooks/useLogin';
import { loginSchema } from '../schemas/login.schema';
import type { LoginFormValues } from '../schemas/login.schema';

export const LoginForm = () => {
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = handleSubmit((values) => {
    login.mutate(values, {
      onError: (error) => {
        applyApiFieldErrors(error, setError, ['username', 'password']);
      },
    });
  });

  // Field errors are shown inline; anything else (wrong credentials, network) goes in the alert.
  const formError =
    login.error && !(login.error instanceof ApiError && login.error.fieldErrors)
      ? getErrorMessage(login.error)
      : null;

  return (
    <form onSubmit={(event) => void onSubmit(event)} noValidate className="flex flex-col gap-5">
      {formError && <InlineAlert tone="danger">{formError}</InlineAlert>}

      <TextField
        label="Username"
        autoComplete="username"
        autoCapitalize="off"
        spellCheck={false}
        autoFocus
        error={errors.username?.message}
        {...register('username')}
      />

      <PasswordField
        label="Password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />

      <Button type="submit" size="lg" fullWidth loading={login.isPending} className="mt-2">
        Sign in
      </Button>
    </form>
  );
};
