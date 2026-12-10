import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { Skeleton } from '@/components/feedback/Skeleton';
import { TextField } from '@/components/forms/TextField';
import { Modal } from '@/components/overlays/Modal';
import { getErrorMessage } from '@/services/api/api-error';
import type { AdminAccount } from '@/types/auth';

import { useAccount, useUpdateProfile } from '../hooks/useAccount';
import { profileFormSchema } from '../schemas/account.schema';
import type { ProfileFormInput, ProfileFormValues } from '../schemas/account.schema';

const FORM_ID = 'edit-profile-form';

const EditProfileForm = ({ account, onDone }: { account: AdminAccount; onDone: () => void }) => {
  const updateProfile = useUpdateProfile();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormInput, unknown, ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { fullName: account.fullName, email: account.email, phone: account.phone },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit((values) => {
    updateProfile.mutate(values, { onSuccess: onDone });
  });

  return (
    <form
      id={FORM_ID}
      onSubmit={(event) => void onSubmit(event)}
      noValidate
      className="flex flex-col gap-5"
    >
      {updateProfile.isError && (
        <InlineAlert tone="danger">{getErrorMessage(updateProfile.error)}</InlineAlert>
      )}
      <TextField
        label="Full name"
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        label="Mobile number"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        hint="Indian mobile number, e.g. +91 98480 21345."
        error={errors.phone?.message}
        {...register('phone')}
      />
      <div className="flex justify-end gap-2 pt-1">
        <Button variant="ghost" onClick={onDone} disabled={updateProfile.isPending}>
          Cancel
        </Button>
        <Button type="submit" loading={updateProfile.isPending}>
          Save profile
        </Button>
      </div>
    </form>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col gap-0.5">
    <dt className="text-sm text-ink-muted">{label}</dt>
    <dd className="truncate text-base font-semibold text-ink">{value}</dd>
  </div>
);

/** Administrator contact details, editable in a modal. */
export const ProfilePanel = () => {
  const account = useAccount();
  const [editing, setEditing] = useState(false);

  return (
    <Panel
      title="Profile"
      description="Your name and contact details as the administrator."
      actions={
        account.data && (
          <Button
            variant="secondary"
            size="sm"
            leadingIcon={Pencil}
            onClick={() => {
              setEditing(true);
            }}
          >
            Edit profile
          </Button>
        )
      }
    >
      {account.data ? (
        <dl className="grid gap-5 sm:grid-cols-2">
          <Row label="Full name" value={account.data.fullName} />
          <Row label="Username" value={account.data.username} />
          <Row label="Email" value={account.data.email} />
          <Row label="Mobile number" value={account.data.phone} />
        </dl>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-4 w-40" />
            </div>
          ))}
        </div>
      )}

      <Modal
        open={editing}
        onClose={() => {
          setEditing(false);
        }}
        title="Edit profile"
        description="These details identify you as the administrator."
      >
        {editing && account.data && (
          <EditProfileForm
            account={account.data}
            onDone={() => {
              setEditing(false);
            }}
          />
        )}
      </Modal>
    </Panel>
  );
};
