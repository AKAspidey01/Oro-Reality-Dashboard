import { Spinner } from '@/components/common/Spinner';
import { cn } from '@/utils/cn';

interface PageLoaderProps {
  label?: string;
  /** Fill the whole viewport (initial app load) instead of the content area. */
  fullScreen?: boolean;
}

/** Accessible loading indicator for route-level and page-level pending states. */
export const PageLoader = ({ label = 'Loading', fullScreen = false }: PageLoaderProps) => (
  <div
    role="status"
    aria-live="polite"
    className={cn(
      'flex items-center justify-center gap-2.5 text-sm font-medium text-ink-muted',
      fullScreen ? 'min-h-dvh' : 'min-h-64',
    )}
  >
    <Spinner className="size-5 text-accent" />
    <span>{label}…</span>
  </div>
);

/** Full-viewport loader for the first route load. */
export const FullPageLoader = () => <PageLoader fullScreen />;
