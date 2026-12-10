import { PageHeader } from '@/components/layout/PageHeader';

import { AccountOverview } from '../components/AccountOverview';
import { DemoDataPanel } from '../components/DemoDataPanel';
import { PasswordForm } from '../components/PasswordForm';
import { ProfilePanel } from '../components/ProfilePanel';
import { SignOutPanel } from '../components/SignOutPanel';
import { UsernameForm } from '../components/UsernameForm';

export const SettingsPage = () => (
  <>
    <PageHeader
      title="Settings"
      description="Manage the administrator profile, sign-in details and demo data."
    />
    <div className="grid items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)] xl:gap-6">
      <div className="lg:sticky lg:top-22">
        <AccountOverview />
      </div>
      <div className="flex flex-col gap-4 xl:gap-6">
        <ProfilePanel />
        <UsernameForm />
        <PasswordForm />
        <DemoDataPanel />
        <SignOutPanel />
      </div>
    </div>
  </>
);
