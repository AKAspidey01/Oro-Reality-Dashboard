import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2 } from 'lucide-react';
import { useId, useState } from 'react';
import type { DragEvent } from 'react';

import { Badge } from '@/components/common/Badge';
import { IconButton } from '@/components/common/IconButton';
import { Spinner } from '@/components/common/Spinner';
import { ConfirmDialog } from '@/components/overlays/ConfirmDialog';
import { Drawer } from '@/components/overlays/Drawer';
import { cn } from '@/utils/cn';

import { PHOTO_LIMITS } from '../api/properties.api';
import { usePropertyPhotos } from '../hooks/useProperties';
import type { Property } from '../types/property.types';
import { PropertyPhoto } from './PropertyPhoto';

interface PhotoManagerProps {
  property: Property;
  open: boolean;
  onClose: () => void;
}

const move = <T,>(items: readonly T[], from: number, to: number): T[] => {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(to, 0, item);
  return next;
};

/** Upload, order, choose the cover and remove photos. Every change saves immediately. */
export const PhotoManager = ({ property, open, onClose }: PhotoManagerProps) => {
  const inputId = useId();
  const photos = usePropertyPhotos(property.id);
  const [dragging, setDragging] = useState(false);
  const [pendingRemoval, setPendingRemoval] = useState<string | null>(null);

  const remaining = PHOTO_LIMITS.maxPhotos - property.images.length;
  const busy =
    photos.add.isPending ||
    photos.reorder.isPending ||
    photos.setFeatured.isPending ||
    photos.remove.isPending;

  const upload = (fileList: FileList | null) => {
    const files = Array.from(fileList ?? []);
    if (files.length > 0) photos.add.mutate(files);
  };

  const reorder = (from: number, to: number) => {
    photos.reorder.mutate(move(property.images, from, to).map((image) => image.id));
  };

  const dropHandlers = {
    onDragOver: (event: DragEvent) => {
      event.preventDefault();
      setDragging(true);
    },
    onDragLeave: () => {
      setDragging(false);
    },
    onDrop: (event: DragEvent) => {
      event.preventDefault();
      setDragging(false);
      upload(event.dataTransfer.files);
    },
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Photos"
      description={`${String(property.images.length)} of ${String(PHOTO_LIMITS.maxPhotos)} photos. The cover photo leads the listing.`}
      width="44rem"
    >
      <div className="flex flex-col gap-5 px-6 py-5">
        {remaining > 0 && (
          <label
            htmlFor={inputId}
            {...dropHandlers}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors',
              dragging
                ? 'border-accent bg-accent-soft'
                : 'border-line-strong bg-surface-muted hover:border-accent/50',
              photos.add.isPending && 'pointer-events-none opacity-70',
            )}
          >
            {photos.add.isPending ? (
              <>
                <Spinner className="size-6 text-accent" />
                <span className="text-base font-semibold text-ink">Preparing photos…</span>
              </>
            ) : (
              <>
                <ImagePlus className="size-7 text-ink-muted" strokeWidth={1.5} aria-hidden />
                <span className="text-base font-semibold text-ink">
                  Drop photos here or <span className="text-accent">browse</span>
                </span>
                <span className="text-sm text-ink-muted">
                  JPG, PNG or WebP up to 15 MB. {remaining} more allowed.
                </span>
              </>
            )}
            <input
              id={inputId}
              type="file"
              accept={PHOTO_LIMITS.acceptedTypes.join(',')}
              multiple
              className="sr-only"
              disabled={photos.add.isPending}
              onChange={(event) => {
                upload(event.target.files);
                event.target.value = '';
              }}
            />
          </label>
        )}

        {property.images.length > 0 && (
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-busy={busy}>
            {property.images.map((image, index) => {
              const isCover = image.id === property.featuredImageId;
              return (
                <li key={image.id} className="flex flex-col gap-1.5">
                  <div className="relative">
                    <PropertyPhoto
                      image={image}
                      alt={`Photo ${String(index + 1)}`}
                      className={cn('aspect-[4/3] rounded-lg', isCover && 'ring-2 ring-accent')}
                    />
                    {isCover && (
                      <span className="absolute top-2 left-2 rounded-full bg-surface/90 shadow-pill">
                        <Badge tone="accent">Cover</Badge>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex">
                      <IconButton
                        icon={ArrowLeft}
                        label={`Move photo ${String(index + 1)} earlier`}
                        size="sm"
                        disabled={index === 0 || busy}
                        onClick={() => {
                          reorder(index, index - 1);
                        }}
                      />
                      <IconButton
                        icon={ArrowRight}
                        label={`Move photo ${String(index + 1)} later`}
                        size="sm"
                        disabled={index === property.images.length - 1 || busy}
                        onClick={() => {
                          reorder(index, index + 1);
                        }}
                      />
                    </div>
                    <div className="flex">
                      <IconButton
                        icon={Star}
                        label={
                          isCover
                            ? 'This is the cover photo'
                            : `Make photo ${String(index + 1)} the cover`
                        }
                        size="sm"
                        disabled={isCover || busy}
                        className={isCover ? 'text-accent disabled:opacity-100' : undefined}
                        onClick={() => {
                          photos.setFeatured.mutate(image.id);
                        }}
                      />
                      <IconButton
                        icon={Trash2}
                        label={`Remove photo ${String(index + 1)}`}
                        size="sm"
                        disabled={busy}
                        className="hover:text-danger"
                        onClick={() => {
                          setPendingRemoval(image.id);
                        }}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <ConfirmDialog
        open={pendingRemoval !== null}
        onClose={() => {
          setPendingRemoval(null);
        }}
        onConfirm={() => {
          if (!pendingRemoval) return;
          photos.remove.mutate(pendingRemoval, {
            onSettled: () => {
              setPendingRemoval(null);
            },
          });
        }}
        loading={photos.remove.isPending}
        title="Remove this photo?"
        description={
          property.publicationStatus === 'PUBLISHED' && property.images.length === 1
            ? 'This is the only photo. The listing stays published but will have no photos.'
            : 'The photo is deleted permanently.'
        }
        confirmLabel="Remove photo"
        tone="danger"
      />
    </Drawer>
  );
};
