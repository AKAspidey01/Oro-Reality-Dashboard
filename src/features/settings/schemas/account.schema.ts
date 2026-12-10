import { z } from 'zod';

/**
 * Client-side validation mirrors the API's rules for instant feedback. The API re-validates
 * every request; these rules are never the only line of defence.
 */
export const PASSWORD_RULES = [
  { id: 'length', label: 'At least 10 characters', test: (value: string) => value.length >= 10 },
  { id: 'letter', label: 'At least one letter', test: (value: string) => /[a-zA-Z]/.test(value) },
  { id: 'number', label: 'At least one number', test: (value: string) => /\d/.test(value) },
] as const;

const PASSWORD_MAX_LENGTH = 128;

export const usernameFormSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Use at least 3 characters.')
    .max(32, 'Use at most 32 characters.')
    .regex(
      /^[a-z][a-z0-9._-]*$/,
      'Start with a letter; use lowercase letters, numbers, dots, hyphens or underscores.',
    ),
  currentPassword: z.string().min(1, 'Enter your current password to confirm.'),
});

export type UsernameFormValues = z.infer<typeof usernameFormSchema>;

export const passwordFormSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.'),
    newPassword: z
      .string()
      .max(PASSWORD_MAX_LENGTH, `Use at most ${String(PASSWORD_MAX_LENGTH)} characters.`)
      .refine((value) => PASSWORD_RULES.every((rule) => rule.test(value)), {
        error: 'Meet all the password requirements below.',
      }),
    confirmPassword: z.string().min(1, 'Re-enter the new password.'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    error: 'The passwords do not match.',
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ['newPassword'],
    error: 'Choose a password different from your current one.',
  });

export type PasswordFormValues = z.infer<typeof passwordFormSchema>;

/** Indian mobile number: optional +91, then 10 digits starting 6–9 (spaces and hyphens allowed). */
const INDIAN_MOBILE = /^(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/;

/** Formats a valid Indian mobile number as "+91 98480 21345". */
export const formatIndianMobile = (value: string): string => {
  const digits = value.replace(/\D/g, '').slice(-10);
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
};

export const profileFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.').max(80, 'Use at most 80 characters.'),
  email: z.string().trim().pipe(z.email('Enter a valid email address, like name@company.in.')),
  phone: z
    .string()
    .trim()
    .regex(INDIAN_MOBILE, 'Enter a 10-digit Indian mobile number, like +91 98480 21345.')
    .transform(formatIndianMobile),
});

export type ProfileFormInput = z.input<typeof profileFormSchema>;
export type ProfileFormValues = z.output<typeof profileFormSchema>;
