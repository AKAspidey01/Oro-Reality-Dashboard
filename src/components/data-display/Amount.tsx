import { cn } from '@/utils/cn';
import { formatCompactCurrency, formatCurrency, splitCurrency } from '@/utils/format';

type AmountSize = 'sm' | 'md' | 'lg' | 'xl';

interface AmountProps {
  value: number;
  size?: AmountSize;
  /** ₹1.25 Cr instead of ₹1,25,00,000. */
  compact?: boolean;
  className?: string;
}

const SIZES: Record<AmountSize, { figure: string; symbol: string }> = {
  sm: { figure: 'text-base font-semibold', symbol: 'text-sm' },
  md: { figure: 'text-lg font-bold', symbol: 'text-md' },
  lg: { figure: 'text-2xl font-bold', symbol: 'text-lg' },
  xl: { figure: 'text-4xl font-bold', symbol: 'text-2xl' },
};

/**
 * Money, set as the product's signature figure: tabular numerals in Indian grouping with the
 * ₹ symbol lighter and smaller so the number leads. Screen readers hear the full amount.
 */
export const Amount = ({ value, size = 'md', compact = false, className }: AmountProps) => {
  const { symbol, value: figure } = compact
    ? { symbol: '₹', value: formatCompactCurrency(value).replace('₹', '') }
    : splitCurrency(value);

  return (
    <span
      className={cn(
        'inline-flex items-baseline gap-[0.08em] whitespace-nowrap text-ink figures',
        SIZES[size].figure,
        className,
      )}
    >
      <span className="sr-only">{formatCurrency(value)}</span>
      <span aria-hidden className={cn('font-medium text-ink-muted', SIZES[size].symbol)}>
        {symbol}
      </span>
      <span aria-hidden>{figure}</span>
    </span>
  );
};
