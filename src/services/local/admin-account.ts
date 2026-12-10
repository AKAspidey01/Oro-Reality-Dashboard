/**
 * TEMPORARY administrator account stored in this browser until the backend exists.
 * The backend will replace this module: it will own the account, hash passwords server-side
 * and issue sessions. The password is still never stored in plain text here.
 */
import { STORAGE_KEYS } from '@/constants/storage-keys';
import { ApiError } from '@/services/api/api-error';
import type { AdminAccount, AdminProfileInput } from '@/types/auth';

import { readJson, writeJson } from './storage';

/** First-run credentials for local development only — change them in Settings after signing in. */
export const DEFAULT_ADMIN_CREDENTIALS = { username: 'admin', password: 'Admin@12345' } as const;

/** Demo profile for the administrator of the fictional agency in the sample data. */
const DEFAULT_PROFILE: AdminProfileInput = {
  fullName: 'Anil Krishna',
  email: 'anil.krishna@bayviewrealty.in',
  phone: '+91 98480 21345',
};

/** Earlier demo profile; accounts still showing it unedited move to the current default. */
const PREVIOUS_DEFAULT = { fullName: 'Karthik Reddy', email: 'karthik.reddy@bayviewrealty.in' };

interface StoredAdminAccount extends AdminAccount {
  passwordSalt: string;
  passwordHash: string;
}

const isStoredAdminAccount = (value: unknown): value is StoredAdminAccount =>
  typeof value === 'object' &&
  value !== null &&
  'username' in value &&
  'passwordHash' in value &&
  'passwordSalt' in value;

const toHex = (buffer: ArrayBuffer | Uint8Array): string =>
  Array.from(buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');

const hashPassword = async (password: string, salt: string): Promise<string> =>
  toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${password}`)));

const createSalt = (): string => toHex(crypto.getRandomValues(new Uint8Array(16)));

const toAdminAccount = ({
  id,
  username,
  fullName,
  email,
  phone,
  createdAt,
  lastLoginAt,
  passwordChangedAt,
}: StoredAdminAccount): AdminAccount => ({
  id,
  username,
  fullName,
  email,
  phone,
  createdAt,
  lastLoginAt,
  passwordChangedAt,
});

const save = (account: StoredAdminAccount): void => {
  writeJson(STORAGE_KEYS.adminAccount, account);
};

const loadAccount = async (): Promise<StoredAdminAccount> => {
  const stored = readJson(STORAGE_KEYS.adminAccount, isStoredAdminAccount);
  if (stored) {
    // Accounts saved before profile fields existed get the demo profile.
    const account = { ...DEFAULT_PROFILE, ...stored };
    if (
      account.fullName === PREVIOUS_DEFAULT.fullName &&
      account.email === PREVIOUS_DEFAULT.email
    ) {
      account.fullName = DEFAULT_PROFILE.fullName;
      account.email = DEFAULT_PROFILE.email;
      save(account);
    }
    return account;
  }

  const passwordSalt = createSalt();
  const account: StoredAdminAccount = {
    id: crypto.randomUUID(),
    username: DEFAULT_ADMIN_CREDENTIALS.username,
    ...DEFAULT_PROFILE,
    passwordSalt,
    passwordHash: await hashPassword(DEFAULT_ADMIN_CREDENTIALS.password, passwordSalt),
    createdAt: new Date().toISOString(),
    lastLoginAt: null,
    passwordChangedAt: null,
  };
  save(account);
  return account;
};

const isPasswordCorrect = async (account: StoredAdminAccount, password: string) =>
  (await hashPassword(password, account.passwordSalt)) === account.passwordHash;

const incorrectCurrentPassword = () =>
  new ApiError('Your current password is incorrect.', {
    status: 400,
    fieldErrors: { currentPassword: 'Your current password is incorrect.' },
  });

export const adminAccountService = {
  get: async (): Promise<AdminAccount> => toAdminAccount(await loadAccount()),

  signIn: async (username: string, password: string): Promise<AdminAccount> => {
    const account = await loadAccount();
    const valid =
      username.trim().toLowerCase() === account.username.toLowerCase() &&
      (await isPasswordCorrect(account, password));
    if (!valid) {
      // One message for both cases: never reveal whether the username exists.
      throw new ApiError('Incorrect username or password.', { status: 401 });
    }
    account.lastLoginAt = new Date().toISOString();
    save(account);
    return toAdminAccount(account);
  },

  updateUsername: async (username: string, currentPassword: string): Promise<AdminAccount> => {
    const account = await loadAccount();
    if (!(await isPasswordCorrect(account, currentPassword))) throw incorrectCurrentPassword();
    if (username === account.username) {
      throw new ApiError('This is already your username.', {
        status: 400,
        fieldErrors: { username: 'This is already your username.' },
      });
    }
    account.username = username;
    save(account);
    return toAdminAccount(account);
  },

  updateProfile: async (input: AdminProfileInput): Promise<AdminAccount> => {
    const account = await loadAccount();
    Object.assign(account, {
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
    });
    save(account);
    return toAdminAccount(account);
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<AdminAccount> => {
    const account = await loadAccount();
    if (!(await isPasswordCorrect(account, currentPassword))) throw incorrectCurrentPassword();
    account.passwordSalt = createSalt();
    account.passwordHash = await hashPassword(newPassword, account.passwordSalt);
    account.passwordChangedAt = new Date().toISOString();
    save(account);
    return toAdminAccount(account);
  },
};
