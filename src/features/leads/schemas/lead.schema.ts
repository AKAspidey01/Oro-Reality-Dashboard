import { z } from 'zod';

import { PROPERTY_CATALOG } from '@/features/properties';
import type { PropertyType } from '@/features/properties';

import type { LeadInput } from '../api/leads.api';
import { MANUAL_LEAD_STATUSES } from '../constants/lead-meta';
import type { Lead, LeadStatus } from '../types/lead.types';

/** Indian mobile: optional +91 / 0 prefix, then 10 digits starting 6–9. */
const MOBILE_PATTERN = /^(?:\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}$/;
const AMOUNT_PATTERN = /^\d+$/;

const PROPERTY_TYPE_VALUES = new Set<string>(
  PROPERTY_CATALOG.flatMap((category) => category.types.map((type) => type.value)),
);
const isPropertyType = (value: string): value is PropertyType => PROPERTY_TYPE_VALUES.has(value);

/** Formats a valid Indian mobile as "+91 98480 12345". */
export const normalisePhone = (phone: string): string => {
  const digits = phone.replace(/\D/g, '').slice(-10);
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
};

const mobile = (message: string) => z.string().trim().regex(MOBILE_PATTERN, message);

const amount = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || AMOUNT_PATTERN.test(value),
    'Enter the amount in rupees, digits only.',
  );

const toAmount = (value: string): number | null => (value === '' ? null : Number(value));

export const leadFormSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Enter the person’s full name.')
      .max(80, 'Use at most 80 characters.'),
    phone: mobile('Enter a 10-digit Indian mobile number.'),
    sameAsPhone: z.boolean(),
    whatsapp: z.string().trim(),
    email: z
      .string()
      .trim()
      .refine(
        (value) => value === '' || z.email().safeParse(value).success,
        'Enter a valid email address.',
      ),
    propertyId: z.string(),
    interestedType: z
      .string()
      .refine((value) => value === '' || isPropertyType(value), 'Choose a property type.'),
    preferredLocation: z.string().trim().max(120, 'Use at most 120 characters.'),
    budgetMin: amount,
    budgetMax: amount,
    message: z.string().trim().max(2000, 'Use at most 2,000 characters.'),
    source: z.enum(['WEBSITE', 'MANUAL']),
    priority: z.enum(['HIGH', 'MEDIUM', 'LOW']),
    status: z.string(),
    followUpDate: z.string(),
    followUpTime: z.string(),
  })
  .superRefine((values, context) => {
    const issue = (path: string, message: string) => {
      context.addIssue({ code: 'custom', path: [path], message });
    };
    if (!values.sameAsPhone && values.whatsapp !== '' && !MOBILE_PATTERN.test(values.whatsapp)) {
      issue('whatsapp', 'Enter a 10-digit Indian mobile number.');
    }
    if (
      values.budgetMin !== '' &&
      values.budgetMax !== '' &&
      Number(values.budgetMin) > Number(values.budgetMax)
    ) {
      issue('budgetMax', 'Must be at least the minimum budget.');
    }
    if (!(MANUAL_LEAD_STATUSES as readonly string[]).includes(values.status)) {
      issue('status', 'Choose a status.');
    }
    if ((values.followUpDate === '') !== (values.followUpTime === '')) {
      issue(
        values.followUpDate === '' ? 'followUpDate' : 'followUpTime',
        'Enter both a date and a time.',
      );
    }
  })
  .transform((values): { input: LeadInput; status: LeadStatus; followUpAt: string | null } => {
    const whatsapp = values.sameAsPhone ? values.phone : values.whatsapp;
    return {
      input: {
        fullName: values.fullName,
        phone: normalisePhone(values.phone),
        whatsapp: whatsapp === '' ? null : normalisePhone(whatsapp),
        email: values.email === '' ? null : values.email,
        propertyId: values.propertyId || null,
        interestedType: values.interestedType || null,
        preferredLocation: values.preferredLocation,
        budgetMin: toAmount(values.budgetMin),
        budgetMax: toAmount(values.budgetMax),
        message: values.message,
        source: values.source,
        priority: values.priority,
      },
      status: values.status as LeadStatus,
      followUpAt:
        values.followUpDate && values.followUpTime
          ? new Date(`${values.followUpDate}T${values.followUpTime}`).toISOString()
          : null,
    };
  });

export type LeadFormValues = z.input<typeof leadFormSchema>;
export type LeadFormOutput = z.output<typeof leadFormSchema>;

export const EMPTY_LEAD_FORM: LeadFormValues = {
  fullName: '',
  phone: '',
  sameAsPhone: true,
  whatsapp: '',
  email: '',
  propertyId: '',
  interestedType: '',
  preferredLocation: '',
  budgetMin: '',
  budgetMax: '',
  message: '',
  source: 'MANUAL',
  priority: 'MEDIUM',
  status: 'NEW',
  followUpDate: '',
  followUpTime: '',
};

export const toLeadFormValues = (lead: Lead): LeadFormValues => ({
  fullName: lead.fullName,
  phone: lead.phone,
  sameAsPhone: lead.whatsapp !== null && lead.whatsapp === lead.phone,
  whatsapp: lead.whatsapp ?? '',
  email: lead.email ?? '',
  propertyId: lead.propertyId ?? '',
  interestedType: lead.interestedType ?? '',
  preferredLocation: lead.preferredLocation,
  budgetMin: lead.budgetMin === null ? '' : String(lead.budgetMin),
  budgetMax: lead.budgetMax === null ? '' : String(lead.budgetMax),
  message: lead.message,
  source: lead.source,
  priority: lead.priority,
  status: lead.status === 'CONVERTED' ? 'NEGOTIATION' : lead.status,
  followUpDate: '',
  followUpTime: '',
});
