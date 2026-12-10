/** Request bodies for the account endpoints (docs/api-contract.md). */
export interface UpdateUsernamePayload {
  username: string;
  currentPassword: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}
