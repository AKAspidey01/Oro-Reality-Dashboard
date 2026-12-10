import { z } from 'zod';

import type { CustomerInput } from '../api/customers.api';
import type { Customer } from '../types/customer.types';

/** Ten-digit Indian mobile number, optionally prefixed with +91 / 91 / 0. */
const mobileDigits = (value: string): string | null => {
  const digits = value.replace(/\D/g, '');
  const local =
    digits.length === 12 && digits.startsWith('91')
      ? digits.slice(2)
      : digits.length === 11 && digits.startsWith('0')
        ? digits.slice(1)
        : digits;
  return /^[6-9]\d{9}$/.test(local) ? local : null;
};

/** Stored consistently as "+91 98480 11234". */
const formatMobile = (local: string): string => `+91 ${local.slice(0, 5)} ${local.slice(5)}`;

const MOBILE_MESSAGE = 'Enter a 10-digit Indian mobile number, e.g. 98480 11234.';

export const customerFormSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Enter the customer’s full name.')
      .max(120, 'Use at most 120 characters.'),
    email: z
      .string()
      .trim()
      .min(1, 'Enter an email address.')
      .pipe(z.email('Enter a valid email address.')),
    phone: z
      .string()
      .trim()
      .min(1, 'Enter a mobile number.')
      .refine((value) => mobileDigits(value) !== null, MOBILE_MESSAGE),
    alternatePhone: z
      .string()
      .trim()
      .refine((value) => value === '' || mobileDigits(value) !== null, MOBILE_MESSAGE),
    address: z
      .string()
      .trim()
      .min(1, 'Enter the street address.')
      .max(300, 'Use at most 300 characters.'),
    city: z.string().trim().min(1, 'Enter the city.').max(80, 'Use at most 80 characters.'),
    state: z.string().trim().min(1, 'Enter the state.').max(60, 'Use at most 60 characters.'),
    pinCode: z
      .string()
      .trim()
      .regex(/^[1-9]\d{5}$/, 'Enter a 6-digit PIN code.'),
    notes: z.string().trim().max(2000, 'Use at most 2,000 characters.'),
  })
  .superRefine((values, context) => {
    const primary = mobileDigits(values.phone);
    if (
      primary &&
      values.alternatePhone !== '' &&
      mobileDigits(values.alternatePhone) === primary
    ) {
      context.addIssue({
        code: 'custom',
        path: ['alternatePhone'],
        message: 'Use a different number from the main phone.',
      });
    }
  })
  .transform((values): CustomerInput => ({
    fullName: values.fullName,
    email: values.email.toLowerCase(),
    phone: formatMobile(mobileDigits(values.phone) ?? values.phone),
    alternatePhone:
      values.alternatePhone === ''
        ? null
        : formatMobile(mobileDigits(values.alternatePhone) ?? values.alternatePhone),
    address: values.address,
    city: values.city,
    state: values.state,
    pinCode: values.pinCode,
    notes: values.notes,
  }));

export type CustomerFormValues = z.input<typeof customerFormSchema>;

export const EMPTY_CUSTOMER_FORM: CustomerFormValues = {
  fullName: '',
  email: '',
  phone: '',
  alternatePhone: '',
  address: '',
  city: '',
  state: 'Andhra Pradesh',
  pinCode: '',
  notes: '',
};

export const toCustomerFormValues = (customer: Customer): CustomerFormValues => ({
  fullName: customer.fullName,
  email: customer.email,
  phone: customer.phone,
  alternatePhone: customer.alternatePhone ?? '',
  address: customer.address,
  city: customer.city,
  state: customer.state,
  pinCode: customer.pinCode,
  notes: customer.notes,
});
