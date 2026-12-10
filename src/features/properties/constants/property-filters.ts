import type { SelectOption } from '@/components/forms/Select';

import type { PropertySort } from '../types/property.types';

export const PROPERTY_PAGE_SIZE = 12;

export const SORT_OPTIONS: readonly (SelectOption & { value: PropertySort })[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'updated', label: 'Recently updated' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'oldest', label: 'Oldest first' },
];

const LAKH = 100_000;
const CRORE = 10_000_000;

/** Price bounds in rupees, expressed the way buyers talk about prices in India. */
export const PRICE_STEPS: readonly SelectOption[] = [
  { value: String(10 * LAKH), label: '₹10 L' },
  { value: String(25 * LAKH), label: '₹25 L' },
  { value: String(50 * LAKH), label: '₹50 L' },
  { value: String(75 * LAKH), label: '₹75 L' },
  { value: String(1 * CRORE), label: '₹1 Cr' },
  { value: String(2 * CRORE), label: '₹2 Cr' },
  { value: String(5 * CRORE), label: '₹5 Cr' },
  { value: String(10 * CRORE), label: '₹10 Cr' },
];
