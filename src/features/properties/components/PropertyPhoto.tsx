import { Building2 } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/utils/cn';

import { usePropertyImageUrl } from '../hooks/usePropertyImageUrl';
import type { PropertyImage } from '../types/property.types';

interface PropertyPhotoProps {
  image: PropertyImage | null | undefined;
  variant?: 'thumb' | 'full';
  /** Describe the photo; use an empty string when the title is shown next to it. */
  alt: string;
  className?: string;
}

/**
 * Property photo with a neutral placeholder while loading or when there is none. Demo photos
 * load from their URL; photos uploaded in this browser load from local storage.
 */
export const PropertyPhoto = ({ image, variant = 'thumb', alt, className }: PropertyPhotoProps) => {
  const storedUrl = usePropertyImageUrl(image && !image.src ? image.id : null, variant);
  const url = image?.src ?? storedUrl;
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);

  return (
    <div className={cn('relative overflow-hidden bg-surface-sunken/60', className)}>
      {!image && (
        <div className="absolute inset-0 flex items-center justify-center text-ink-subtle">
          <Building2 className="size-8" strokeWidth={1.25} aria-hidden />
        </div>
      )}
      {url && (
        <img
          src={url}
          alt={alt}
          decoding="async"
          loading="lazy"
          onLoad={() => {
            setLoadedUrl(url);
          }}
          className={cn(
            'absolute inset-0 size-full object-cover transition-opacity duration-300',
            loadedUrl === url ? 'opacity-100' : 'opacity-0',
          )}
        />
      )}
    </div>
  );
};
