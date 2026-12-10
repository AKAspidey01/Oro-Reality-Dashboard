// Public API of the Customers feature. Other modules import from '@/features/customers' only.
export { customersRoutes } from './routes';
export type { Customer } from './types/customer.types';
export type { CustomerInput } from './api/customers.api';
/** Used by the sales workflow to create a customer inside the same transaction. */
export { insertCustomer } from './api/customers.api';
export { useCustomerOptions } from './hooks/useCustomers';
