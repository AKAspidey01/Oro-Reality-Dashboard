import { X } from 'lucide-react';
import { useId } from 'react';
import type { ReactNode } from 'react';

import { IconButton } from '@/components/common/IconButton';

import { DialogBase } from './DialogBase';

type ModalSize = 'sm' | 'md' | 'lg';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  /** Action buttons, aligned to the end. */
  footer?: ReactNode;
  size?: ModalSize;
}

const WIDTHS: Record<ModalSize, string> = {
  sm: '26rem',
  md: '34rem',
  lg: '46rem',
};

/** Blocking dialog for focused tasks and confirmations. */
export const Modal = ({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}: ModalProps) => {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <DialogBase
      open={open}
      onClose={onClose}
      placement="center"
      width={WIDTHS[size]}
      labelledBy={titleId}
      describedBy={description ? descriptionId : undefined}
    >
      <div className="flex max-h-[inherit] flex-col rounded-xl bg-surface shadow-overlay">
        <header className="flex items-start justify-between gap-4 px-6 pt-6">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-bold text-ink">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-base text-ink-muted">
                {description}
              </p>
            )}
          </div>
          <IconButton icon={X} label="Close" size="sm" onClick={onClose} className="-mt-1 -mr-2" />
        </header>
        {children && <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-5">{children}</div>}
        {footer ? (
          <footer className="flex flex-wrap items-center justify-end gap-2 px-6 pt-6 pb-6">
            {footer}
          </footer>
        ) : (
          <div className="pb-6" />
        )}
      </div>
    </DialogBase>
  );
};
