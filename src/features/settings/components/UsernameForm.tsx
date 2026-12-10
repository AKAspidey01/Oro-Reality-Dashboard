import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { PasswordField } from '@/components/forms/PasswordField';
import { TextField } from '@/components/forms/TextField';
import { getErrorMessage } from '@/services/api/api-error';
import { useAuthStore } from '@/store/auth.store';
import { applyApiFieldErrors } from '@/utils/form-errors';

import { useUpdateUsername } from '../hooks/useAccount';
import { usernameFormSchema } from '../schemas/account.schema';
import type { UsernameFormValues } from '../schemas/account.schema';

export const UsernameForm = () => {
  const currentUsername = useAuthStore((state) => state.admin?.username ?? '');
  const updateUsername = useUpdateUsername();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm<UsernameFormValues>({
    resolver: zodResolver(usernameFormSchema),
    values: { username: currentUsername, currentPassword: '' },
  });

  const onSubmit = handleSubmit((values) => {
    updateUsername.reset();
    updateUsername.mutate(values, {
      onSuccess: (account) => {
        reset({ username: account.username, currentPassword: '' });
      },
      onError: (error) => {
        applyApiFieldErrors(error, setError, ['username', 'currentPassword']);
      },
    });
  });

  const generalError =
    updateUsername.isError && !errors.username && !errors.currentPassword
      ? getErrorMessage(updateUsername.error)
      : null;

  return (
    <Panel title="Username" description="The name you use to sign in.">
      <form onSubmit={(event) => void onSubmit(event)} noValidate className="flex flex-col gap-5">
        {generalError && <InlineAlert tone="danger">{generalError}</InlineAlert>}
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Username"
            autoComplete="username"
            autoCapitalize="off"
            spellCheck={false}
            hint="Lowercase letters, numbers, dots, hyphens or underscores."
            error={errors.username?.message}
            {...register('username')}
          />
          <PasswordField
            label="Current password"
            autoComplete="current-password"
            hint="Required to confirm the change."
            error={errors.currentPassword?.message}
            {...register('currentPassword')}
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" loading={updateUsername.isPending} disabled={!isDirty}>
            Update username
          </Button>
        </div>
      </form>
    </Panel>
  );
};
