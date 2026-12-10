import { useEffect, useRef, useState } from 'react';

import { PHOTO_LIMITS } from '../api/properties.api';
import type { PhotoDraft } from '../types/property-form.types';
import type { PropertyImage } from '../types/property.types';

const MAX_MB = PHOTO_LIMITS.maxFileBytes / (1024 * 1024);

const move = <T>(items: readonly T[], from: number, to: number): T[] => {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(to, 0, item);
  return next;
};

/**
 * Photo edits in the property form, applied only when the form is saved. New files are shown
 * from object URLs, which are released when removed or when the form unmounts.
 */
export const usePhotoDrafts = (
  initialImages: readonly PropertyImage[],
  initialCoverId: string | null,
) => {
  const [initial] = useState(() => ({
    keys: initialImages.map((image) => image.id),
    coverKey: initialCoverId ?? initialImages[0]?.id ?? null,
  }));
  const [photos, setPhotos] = useState<PhotoDraft[]>(() =>
    initialImages.map((image) => ({ key: image.id, kind: 'existing', image })),
  );
  const [chosenCover, setChosenCover] = useState<string | null>(initial.coverKey);
  const objectUrls = useRef(new Set<string>());

  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, []);

  /** Adds valid files; returns a message for each file that was rejected. */
  const add = (files: readonly File[]): string[] => {
    const rejected: string[] = [];
    const accepted: PhotoDraft[] = [];
    let room = PHOTO_LIMITS.maxPhotos - photos.length;
    for (const file of files) {
      if (!(PHOTO_LIMITS.acceptedTypes as readonly string[]).includes(file.type)) {
        rejected.push(`${file.name} isn’t a JPG, PNG or WebP image.`);
      } else if (file.size > PHOTO_LIMITS.maxFileBytes) {
        rejected.push(`${file.name} is larger than ${String(MAX_MB)} MB.`);
      } else if (room <= 0) {
        rejected.push(
          `${file.name} wasn’t added — a property can have up to ${String(PHOTO_LIMITS.maxPhotos)} photos.`,
        );
      } else {
        const previewUrl = URL.createObjectURL(file);
        objectUrls.current.add(previewUrl);
        accepted.push({ key: crypto.randomUUID(), kind: 'new', file, previewUrl });
        room -= 1;
      }
    }
    if (accepted.length > 0) setPhotos((current) => [...current, ...accepted]);
    return rejected;
  };

  const remove = (key: string) => {
    const target = photos.find((photo) => photo.key === key);
    if (target?.kind === 'new') {
      URL.revokeObjectURL(target.previewUrl);
      objectUrls.current.delete(target.previewUrl);
    }
    setPhotos((current) => current.filter((photo) => photo.key !== key));
  };

  const reorder = (from: number, to: number) => {
    setPhotos((current) => move(current, from, to));
  };

  // The cover falls back to the first photo when the chosen one was removed.
  const coverKey = photos.some((photo) => photo.key === chosenCover)
    ? chosenCover
    : (photos[0]?.key ?? null);

  const changed =
    photos.length !== initial.keys.length ||
    photos.some((photo, index) => photo.key !== initial.keys[index]) ||
    coverKey !== initial.coverKey;

  return { photos, coverKey, add, remove, reorder, setCover: setChosenCover, changed };
};
