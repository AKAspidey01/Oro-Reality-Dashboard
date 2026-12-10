import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Circle } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { PasswordField } from '@/components/forms/PasswordField';
import { getErrorMessage } from '@/services/api/api-error';
import { cn } from '@/utils/cn';
import { applyApiFieldErrors } from '@/utils/form-errors';

import { useChangePassword } from '../hooks/useAccount';
import { PASSWORD_RULES, passwordFormSchema } from '../schemas/account.schema';
import type { PasswordFormValues } from '../schemas/account.schema';

const EMPTY_VALUES: PasswordFormValues = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

const PasswordRequirements = ({ password }: { password: string }) => (
  <ul aria-label="Password requirements" className="flex flex-col gap-1.5">
    {PASSWORD_RULES.map((rule) => {
      const met = rule.test(password);
      const Icon = met ? Check : Circle;
      return (
        <li
          key={rule.id}
          className={cn(
            'flex items-center gap-2 text-sm transition-colors duration-150',
            met ? 'font-semibold text-success' : 'text-ink-muted',
          )}
        >
          <Icon
            className={cn('shrink-0', met ? 'size-4' : 'mx-0.75 size-2.5')}
            strokeWidth={met ? 2.5 : 3}
            aria-hidden
          />
          {rule.label}
          <span className="sr-only">{met ? '(met)' : '(not met)'}</span>
        </li>
      );
    })}
  </ul>
);

export const PasswordForm = () => {
  const changePassword = useChangePassword();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    formState: { errors },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: EMPTY_VALUES,
  });
  const newPassword = useWatch({ control, name: 'newPassword' });

  const onSubmit = handleSubmit(({ currentPassword, newPassword: password }) => {
    changePassword.reset();
    changePassword.mutate(
      { currentPassword, newPassword: password },
      {
        onSuccess: () => {
          reset(EMPTY_VALUES);
        },
        onError: (error) => {
          applyApiFieldErrors(error, setError, ['currentPassword', 'newPassword']);
        },
      },
    );
  });

  const generalError =
    changePassword.isError && !errors.currentPassword && !errors.newPassword
      ? getErrorMessage(changePassword.error)
      : null;

  return (
    <Panel title="Password" description="Confirm your current password to set a new one.">
      <form onSubmit={(event) => void onSubmit(event)} noValidate className="flex flex-col gap-5">
        {generalError && <InlineAlert tone="danger">{generalError}</InlineAlert>}
        <PasswordField
          label="Current password"
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          className="sm:max-w-[calc(50%-0.625rem)]"
          {...register('currentPassword')}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <PasswordField
            label="New password"
            autoComplete="new-password"
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />
          <PasswordField
            label="Confirm new password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
        </div>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <PasswordRequirements password={newPassword} />
          <Button type="submit" loading={changePassword.isPending} className="self-end">
            Change password
          </Button>
        </div>
      </form>
    </Panel>
  );
};
