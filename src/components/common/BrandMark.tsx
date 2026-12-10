import { BRAND } from '@/constants/brand';
import { cn } from '@/utils/cn';

interface BrandMarkProps {
  className?: string;
  /** Hide the wordmark and keep only the symbol. */
  compact?: boolean;
}

/** Symbol: a roofline over a doorway, drawn as a single stroke. */
export const BrandMark = ({ className, compact = false }: BrandMarkProps) => (
  <span className={cn('inline-flex items-center gap-2.5', className)}>
    <span className="inline-flex size-9 items-center justify-center rounded-[0.7rem] bg-ink text-ink-inverse">
      <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden>
        <path
          d="M4 11.5 12 5l8 6.5M6.5 9.5V19h4v-4.5h3V19h4V9.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
    {compact ? (
      <span className="sr-only">{BRAND.name}</span>
    ) : (
      <span className="text-md font-bold tracking-[-0.01em] text-ink">{BRAND.name}</span>
    )}
  </span>
);
