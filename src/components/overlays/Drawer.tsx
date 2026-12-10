import { X } from 'lucide-react';
import { useId } from 'react';
import type { ReactNode } from 'react';

import { IconButton } from '@/components/common/IconButton';
import { cn } from '@/utils/cn';

import { DialogBase } from './DialogBase';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Visually hide the title (it is still announced) when the content has its own header. */
  hideTitle?: boolean;
  description?: string;
  side?: 'left' | 'right';
  width?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/** Side panel for detail views, filters and forms that keep the page in context. */
export const Drawer = ({
  open,
  onClose,
  title,
  hideTitle = false,
  description,
  side = 'right',
  width,
  children,
  footer,
}: DrawerProps) => {
  const titleId = useId();

  return (
    <DialogBase open={open} onClose={onClose} placement={side} width={width} labelledBy={titleId}>
      <div
        className={cn(
          'flex h-full flex-col bg-surface shadow-overlay',
          side === 'right' ? 'rounded-l-xl' : 'rounded-r-xl',
        )}
      >
        <header
          className={cn(
            'flex items-start justify-between gap-4 px-6 pt-5',
            hideTitle && 'absolute top-0 right-0 z-10',
          )}
        >
          <div className={cn('min-w-0', hideTitle && 'sr-only')}>
            <h2 id={titleId} className="text-lg font-bold text-ink">
              {title}
            </h2>
            {description && <p className="mt-1 text-base text-ink-muted">{description}</p>}
          </div>
          <IconButton icon={X} label="Close" size="sm" onClick={onClose} className="-mr-2" />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && (
          <footer className="flex items-center justify-end gap-2 border-t border-line px-6 py-4">
            {footer}
          </footer>
        )}
      </div>
    </DialogBase>
  );
};
