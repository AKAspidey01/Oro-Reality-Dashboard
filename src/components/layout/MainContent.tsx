import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

interface MainContentProps {
  children: ReactNode;
  className?: string;
}

export const MainContent = ({ children, className }: MainContentProps) => (
  <main id="main-content" className={cn('min-w-0', className)}>
    <section className="main-section">
      <div className="inner-main-section w-full px-4 pt-2 pb-12 sm:px-6 lg:px-8">
        {children}
      </div>
    </section>
  </main>
);
