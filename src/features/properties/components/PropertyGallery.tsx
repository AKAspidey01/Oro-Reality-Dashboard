import { ImagePlus, Images } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { Panel } from '@/components/common/Panel';
import { EmptyState } from '@/components/feedback/EmptyState';
import { cn } from '@/utils/cn';

import type { Property } from '../types/property.types';
import { PropertyPhoto } from './PropertyPhoto';

interface PropertyGalleryProps {
  property: Property;
  onManagePhotos: () => void;
}

export const PropertyGallery = ({ property, onManagePhotos }: PropertyGalleryProps) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { images } = property;

  // Fall back to the cover when nothing is selected or the selected photo was removed.
  const currentId =
    images.find((image) => image.id === selectedId)?.id ??
    property.featuredImageId ??
    images[0]?.id ??
    null;
  const currentIndex = images.findIndex((image) => image.id === currentId);

  if (images.length === 0) {
    return (
      <Panel>
        <EmptyState
          icon={ImagePlus}
          title="Add photos of this property"
          description="Photos are required to publish. The first one becomes the cover image."
          action={
            <Button leadingIcon={ImagePlus} onClick={onManagePhotos}>
              Add photos
            </Button>
          }
        />
      </Panel>
    );
  }

  return (
    <section aria-label="Photos" className="rounded-xl bg-surface p-2 shadow-panel">
      <div className="relative">
        <PropertyPhoto
          image={images[currentIndex] ?? null}
          variant="full"
          alt={`${property.title}, photo ${String(currentIndex + 1)} of ${String(images.length)}`}
          className="aspect-[16/10] rounded-lg"
        />
        <Button
          variant="secondary"
          size="sm"
          leadingIcon={Images}
          onClick={onManagePhotos}
          className="absolute right-3 bottom-3"
        >
          Manage photos
        </Button>
      </div>
      {images.length > 1 && (
        <ul className="mt-2 flex gap-2 overflow-x-auto pb-0.5" aria-label="Choose a photo">
          {images.map((image, index) => (
            <li key={image.id} className="shrink-0">
              <button
                type="button"
                aria-label={`Show photo ${String(index + 1)}`}
                aria-current={image.id === currentId}
                onClick={() => {
                  setSelectedId(image.id);
                }}
                className={cn(
                  'block rounded-md focus-ring outline-offset-2 transition-opacity',
                  image.id === currentId ? 'ring-2 ring-accent' : 'opacity-75 hover:opacity-100',
                )}
              >
                <PropertyPhoto image={image} alt="" className="h-16 w-24 rounded-md" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
