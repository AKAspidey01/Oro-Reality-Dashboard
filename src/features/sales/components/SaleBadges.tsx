import { Badge } from '@/components/common/Badge';

import { PAYMENT_STATUS_META, SALE_STATUS_META } from '../constants/sale-meta';
import type { PaymentStatus, SaleStatus } from '../types/sale.types';

export const SaleStatusBadge = ({ status }: { status: SaleStatus }) => (
  <Badge tone={SALE_STATUS_META[status].tone} dot>
    {SALE_STATUS_META[status].label}
  </Badge>
);

export const PaymentBadge = ({ status }: { status: PaymentStatus }) => (
  <Badge tone={PAYMENT_STATUS_META[status].tone}>{PAYMENT_STATUS_META[status].label}</Badge>
);
