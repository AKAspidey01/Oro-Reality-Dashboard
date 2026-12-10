import { adminAccountService } from '@/services/local/admin-account';
import type { AdminAccount } from '@/types/auth';

import type { LoginFormValues } from '../schemas/login.schema';

/**
 * Authentication API. Frontend-only for now: credentials are checked against the local
 * administrator account. When the backend exists, this becomes a POST /auth/login call.
 */
export const authApi = {
  login: ({ username, password }: LoginFormValues): Promise<AdminAccount> =>
    adminAccountService.signIn(username, password),
};
