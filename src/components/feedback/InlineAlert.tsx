import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

type AlertTone = 'info' | 'success' | 'warning' | 'danger';

interface InlineAlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  className?: string;
}

const TONES: Record<AlertTone, { container: string; icon: LucideIcon }> = {
  info: { container: 'bg-accent-soft text-accent', icon: Info },
  success: { container: 'bg-success-soft text-success', icon: CircleCheck },
  warning: { container: 'bg-warning-soft text-warning', icon: TriangleAlert },
  danger: { container: 'bg-danger-soft text-danger', icon: CircleAlert },
};

/** Contextual message inside a form or panel. Danger alerts are announced immediately. */
export const InlineAlert = ({ tone = 'info', title, children, className }: InlineAlertProps) => {
  const { container, icon: Icon } = TONES[tone];

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-lg px-4 py-3 text-sm', container, className)}
    >
      <Icon className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-hidden />
      <div className="min-w-0">
        {title && <p className="font-bold">{title}</p>}
        <div className="font-medium text-ink/80">{children}</div>
      </div>
    </div>
  );
};
