import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2 } from 'lucide-react';
import { useId, useState } from 'react';
import type { DragEvent } from 'react';

import { Badge } from '@/components/common/Badge';
import { IconButton } from '@/components/common/IconButton';
import { Panel } from '@/components/common/Panel';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { cn } from '@/utils/cn';

import { PHOTO_LIMITS } from '../api/properties.api';
import type { PhotoDraft } from '../types/property-form.types';
import { PropertyPhoto } from './PropertyPhoto';

interface PropertyPhotosFieldProps {
  photos: readonly PhotoDraft[];
  coverKey: string | null;
  onAdd: (files: readonly File[]) => string[];
  onRemove: (key: string) => void;
  onReorder: (from: number, to: number) => void;
  onSetCover: (key: string) => void;
  /** Shown when the form can't be saved because of the photos (e.g. publishing without any). */
  error?: string;
}

const PhotoPreview = ({ photo, index }: { photo: PhotoDraft; index: number }) =>
  photo.kind === 'existing' ? (
    <PropertyPhoto
      image={photo.image}
      alt={`Photo ${String(index + 1)}`}
      className="aspect-[4/3] rounded-lg"
    />
  ) : (
    <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-surface-sunken/60">
      <img
        src={photo.previewUrl}
        alt={`New photo ${String(index + 1)}: ${photo.file.name}`}
        className="absolute inset-0 size-full object-cover"
      />
    </div>
  );

/** Photo picker for the property form. Changes apply when the property is saved. */
export const PropertyPhotosField = ({
  photos,
  coverKey,
  onAdd,
  onRemove,
  onReorder,
  onSetCover,
  error,
}: PropertyPhotosFieldProps) => {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState<string[]>([]);
  const remaining = PHOTO_LIMITS.maxPhotos - photos.length;

  const addFiles = (fileList: FileList | null) => {
    const files = Array.from(fileList ?? []);
    if (files.length > 0) setRejected(onAdd(files));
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
      addFiles(event.dataTransfer.files);
    },
  };

  return (
    <Panel
      title="Photos"
      description={`${String(photos.length)} of ${String(PHOTO_LIMITS.maxPhotos)}. The cover photo leads the listing. Changes are saved with the property.`}
    >
      <div className="flex flex-col gap-4">
        {error && <InlineAlert tone="danger">{error}</InlineAlert>}
        {rejected.length > 0 && (
          <InlineAlert tone="warning" title="Some files weren’t added">
            <ul className="list-disc pl-4">
              {rejected.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </InlineAlert>
        )}

        {remaining > 0 && (
          <label
            htmlFor={inputId}
            {...dropHandlers}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-7 text-center transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
              dragging
                ? 'border-accent bg-accent-soft'
                : 'border-line-strong bg-surface-muted hover:border-accent/50',
              error && 'border-danger/60',
            )}
          >
            <ImagePlus className="size-7 text-ink-muted" strokeWidth={1.5} aria-hidden />
            <span className="text-base font-semibold text-ink">
              Drop photos here or <span className="text-accent">browse</span>
            </span>
            <span className="text-sm text-ink-muted">
              JPG, PNG or WebP up to 15 MB each. {remaining} more allowed.
            </span>
            <input
              id={inputId}
              type="file"
              accept={PHOTO_LIMITS.acceptedTypes.join(',')}
              multiple
              className="sr-only"
              onChange={(event) => {
                addFiles(event.target.files);
                event.target.value = '';
              }}
            />
          </label>
        )}

        {photos.length > 0 && (
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo, index) => {
              const isCover = photo.key === coverKey;
              const label = `photo ${String(index + 1)}`;
              return (
                <li key={photo.key} className="flex flex-col gap-1.5">
                  <div
                    className={cn(
                      'relative rounded-lg',
                      isCover && 'ring-2 ring-accent ring-offset-2 ring-offset-surface',
                    )}
                  >
                    <PhotoPreview photo={photo} index={index} />
                    <div className="absolute top-2 left-2 flex gap-1">
                      {isCover && (
                        <span className="rounded-full bg-surface/90 shadow-pill">
                          <Badge tone="accent">Cover</Badge>
                        </span>
                      )}
                      {photo.kind === 'new' && (
                        <span className="rounded-full bg-surface/90 shadow-pill">
                          <Badge tone="neutral">New</Badge>
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex">
                      <IconButton
                        icon={ArrowLeft}
                        label={`Move ${label} earlier`}
                        size="sm"
                        disabled={index === 0}
                        onClick={() => {
                          onReorder(index, index - 1);
                        }}
                      />
                      <IconButton
                        icon={ArrowRight}
                        label={`Move ${label} later`}
                        size="sm"
                        disabled={index === photos.length - 1}
                        onClick={() => {
                          onReorder(index, index + 1);
                        }}
                      />
                    </div>
                    <div className="flex">
                      <IconButton
                        icon={Star}
                        label={isCover ? 'This is the cover photo' : `Make ${label} the cover`}
                        size="sm"
                        disabled={isCover}
                        className={isCover ? 'text-accent disabled:opacity-100' : undefined}
                        onClick={() => {
                          onSetCover(photo.key);
                        }}
                      />
                      <IconButton
                        icon={Trash2}
                        label={`Remove ${label}`}
                        size="sm"
                        className="hover:text-danger"
                        onClick={() => {
                          onRemove(photo.key);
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
    </Panel>
  );
};
