import { useEffect, useState } from 'react';

import { propertiesApi } from '../api/properties.api';

/**
 * Resolves a stored photo to a temporary object URL, released when no longer shown.
 * With the backend, photos become plain URLs and this hook goes away.
 */
export const usePropertyImageUrl = (
  imageId: string | null,
  variant: 'thumb' | 'full',
): string | null => {
  const [resolved, setResolved] = useState<{ key: string; url: string } | null>(null);
  const key = imageId ? `${imageId}:${variant}` : null;

  useEffect(() => {
    if (!imageId) return;
    let objectUrl: string | null = null;
    let active = true;

    void propertiesApi.getImageBlob(imageId, variant).then((blob) => {
      if (!active || !blob) return;
      objectUrl = URL.createObjectURL(blob);
      setResolved({ key: `${imageId}:${variant}`, url: objectUrl });
    });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [imageId, variant]);

  // Ignore a URL that belongs to a previously shown photo.
  if (resolved?.key !== key) return null;
  return resolved.url;
};
