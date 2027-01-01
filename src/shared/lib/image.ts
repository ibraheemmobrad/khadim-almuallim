// Sharp enough for the full width of an A4 page, and small enough for hundreds of images.
const PAGE_WIDTH_SIDE_PX = 1600;
const JPEG_QUALITY = 0.85;

export interface PreparedImage {
  blob: Blob;
  width: number;
  height: number;
}

export class ImageUnreadableError extends Error {
  constructor(options?: ErrorOptions) {
    super('The browser cannot read this image', options);
    this.name = 'ImageUnreadableError';
  }
}

/** Shrinks a picture for storage. Redrawing it also removes hidden data such as the photo's location. */
export async function imagePrepare(
  file: Blob,
  maxSidePx = PAGE_WIDTH_SIDE_PX,
): Promise<PreparedImage> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch (cause) {
    throw new ImageUnreadableError({ cause });
  }
  const scale = Math.min(1, maxSidePx / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  // PNG keeps transparent drawings; everything else is a photo.
  const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, mimeType, JPEG_QUALITY);
  });
  if (!blob) throw new ImageUnreadableError();
  return { blob, width: canvas.width, height: canvas.height };
}
