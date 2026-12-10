import { adminAccountService } from '@/services/local/admin-account';
import type { AdminAccount, AdminProfileInput } from '@/types/auth';

import type { ChangePasswordPayload, UpdateUsernamePayload } from '../types/account.types';

export const accountKeys = {
  all: ['account'] as const,
  detail: () => [...accountKeys.all, 'detail'] as const,
};

/**
 * Account API. Frontend-only for now (local administrator account). When the backend exists,
 * these become GET /account, PATCH /account/profile, PATCH /account/username and
 * PUT /account/password.
 */
export const accountApi = {
  get: (): Promise<AdminAccount> => adminAccountService.get(),

  updateProfile: (input: AdminProfileInput): Promise<AdminAccount> =>
    adminAccountService.updateProfile(input),

  updateUsername: ({ username, currentPassword }: UpdateUsernamePayload): Promise<AdminAccount> =>
    adminAccountService.updateUsername(username, currentPassword),

  changePassword: ({
    currentPassword,
    newPassword,
  }: ChangePasswordPayload): Promise<AdminAccount> =>
    adminAccountService.changePassword(currentPassword, newPassword),
};
