export interface ProcessedImage {
  blob: Blob;
  width: number;
  height: number;
}

/**
 * Downscales an image so its longest side is at most `maxDimension` and re-encodes it as
 * WebP. Keeps uploads small without visible quality loss; EXIF orientation is applied.
 */
export const resizeImage = async (
  file: Blob,
  maxDimension: number,
  quality = 0.82,
): Promise<ProcessedImage> => {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    bitmap.close();
    throw new Error('This browser cannot process images.');
  }
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/webp', quality);
  });
  if (!blob) throw new Error('The image could not be converted.');

  return { blob, width, height };
};
