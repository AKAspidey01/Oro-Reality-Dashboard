import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { getErrorMessage } from '@/services/api/api-error';
import { formatDate, formatDateTime, formatRelative } from '@/utils/format';

import { useAccount } from '../hooks/useAccount';

const DetailRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0">
    <dt className="text-sm text-ink-muted">{label}</dt>
    <dd className="text-base font-semibold text-ink">{value}</dd>
  </div>
);

export const AccountOverview = () => {
  const account = useAccount();

  if (account.isPending) {
    return (
      <Panel>
        <div className="flex items-center gap-4">
          <Skeleton className="size-14 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <div className="mt-6 space-y-4">
          <Skeleton className="h-9" />
          <Skeleton className="h-9" />
          <Skeleton className="h-9" />
        </div>
      </Panel>
    );
  }

  if (account.isError) {
    return (
      <Panel>
        <ErrorState
          title="Account details didn't load"
          description={getErrorMessage(account.error)}
          action={
            <Button variant="secondary" onClick={() => void account.refetch()}>
              Try again
            </Button>
          }
          className="py-6"
        />
      </Panel>
    );
  }

  const { username, fullName, email, createdAt, lastLoginAt, passwordChangedAt } = account.data;

  return (
    <Panel>
      <div className="flex items-center gap-4">
        <Avatar name={fullName || username} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-ink">{fullName || username}</p>
          <p className="truncate text-sm text-ink-muted">{email}</p>
          <p className="text-sm text-ink-muted">Administrator, signs in as {username}</p>
        </div>
      </div>
      <dl className="mt-6 divide-y divide-line">
        <DetailRow
          label="Last sign-in"
          value={lastLoginAt ? formatDateTime(lastLoginAt) : 'Never'}
        />
        <DetailRow
          label="Password last changed"
          value={passwordChangedAt ? formatRelative(passwordChangedAt) : 'Not changed since setup'}
        />
        <DetailRow label="Account created" value={formatDate(createdAt)} />
      </dl>
    </Panel>
  );
};
