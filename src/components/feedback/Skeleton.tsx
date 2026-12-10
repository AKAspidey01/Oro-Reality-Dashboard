import { cn } from '@/utils/cn';

interface SkeletonProps {
  className?: string;
}

/** Placeholder block matching the shape of content that is still loading. */
export const Skeleton = ({ className }: SkeletonProps) => (
  <div aria-hidden className={cn('animate-pulse rounded-md bg-surface-sunken/70', className)} />
);
