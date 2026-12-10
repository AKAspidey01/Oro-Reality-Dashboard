import { useEffect } from 'react';

import { BRAND } from '@/constants/brand';

/** Sets the browser tab title as "<page> – <brand>". */
export const useDocumentTitle = (title: string): void => {
  useEffect(() => {
    document.title = `${title} – ${BRAND.name}`;
  }, [title]);
};
