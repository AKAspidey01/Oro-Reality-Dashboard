import type { SelectOption } from '@/components/forms/Select';

import type { CustomerPurchaseFilter, CustomerSort } from '../api/customers.api';

export const CUSTOMER_PAGE_SIZE = 10;

export const CUSTOMER_SORT_OPTIONS: readonly (SelectOption & { value: CustomerSort })[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'name', label: 'Name A–Z' },
  { value: 'total-spent', label: 'Highest spend' },
  { value: 'last-purchase', label: 'Latest purchase' },
];

export const CUSTOMER_PURCHASE_OPTIONS: readonly (SelectOption & {
  value: CustomerPurchaseFilter;
})[] = [
  { value: 'ALL', label: 'All customers' },
  { value: 'PURCHASED', label: 'Purchased' },
  { value: 'IN_PROGRESS', label: 'Sale in progress' },
  { value: 'NO_PURCHASE', label: 'No purchase yet' },
];

/** States and union territories of India — suggestions for the address form. */
export const INDIAN_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;
