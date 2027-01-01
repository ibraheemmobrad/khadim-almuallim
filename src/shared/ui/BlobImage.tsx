import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';

interface BlobImageProps extends Omit<ComponentPropsWithoutRef<'img'>, 'src'> {
  blob: Blob;
  alt: string;
}

/** Shows an image stored on the device and frees its memory afterwards. */
export function BlobImage({ blob, alt, ...imageProps }: BlobImageProps) {
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const url = URL.createObjectURL(blob);
    if (imageRef.current) imageRef.current.src = url;
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [blob]);

  return <img ref={imageRef} alt={alt} {...imageProps} />;
}
