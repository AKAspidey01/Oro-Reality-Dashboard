// Public API of the Sales feature. Other modules import from '@/features/sales' only.
export { salesRoutes } from './routes';
export type { PaymentStatus, Sale, SaleStatus } from './types/sale.types';
export {
  PAYMENT_STATUSES,
  PAYMENT_STATUS_META,
  SALE_STATUSES,
  SALE_STATUS_META,
} from './constants/sale-meta';
