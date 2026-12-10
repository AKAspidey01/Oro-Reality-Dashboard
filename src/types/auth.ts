/** The single administrator account. The password is never part of this object. */
export interface AdminAccount {
  id: string;
  username: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: string;
  lastLoginAt: string | null;
  passwordChangedAt: string | null;
}

export type AdminProfileInput = Pick<AdminAccount, 'fullName' | 'email' | 'phone'>;
