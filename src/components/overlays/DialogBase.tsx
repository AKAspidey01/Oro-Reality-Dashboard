import { useEffect, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';

import { cn } from '@/utils/cn';

import styles from './DialogBase.module.scss';

export type DialogPlacement = 'center' | 'left' | 'right';

interface DialogBaseProps {
  open: boolean;
  onClose: () => void;
  placement: DialogPlacement;
  /** Width of the dialog surface (CSS length). */
  width?: string;
  labelledBy?: string;
  describedBy?: string;
  children: ReactNode;
}

/**
 * Controlled wrapper around the native modal <dialog>: focus trapping, Esc to close, inert
 * background and top-layer stacking come from the browser.
 */
export const DialogBase = ({
  open,
  onClose,
  placement,
  width,
  labelledBy,
  describedBy,
  children,
}: DialogBaseProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className={cn(styles.dialog, styles[placement])}
      style={width ? ({ '--dialog-width': width } as CSSProperties) : undefined}
      onCancel={(event) => {
        // Esc: let React state drive closing so the parent stays the source of truth.
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // A click on the dialog element itself (not its content) is a click on the backdrop.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
};
