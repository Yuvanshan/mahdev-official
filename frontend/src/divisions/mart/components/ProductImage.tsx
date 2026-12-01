import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { OptimizedImage } from '../../../components/ui/OptimizedImage';

interface ProductImageProps {
  src?: string;
  alt: string;
  eager?: boolean;
}

/** Product photo with a quiet placeholder when the URL is missing or fails to load. */
export const ProductImage: React.FC<ProductImageProps> = ({ src, alt, eager = false }) => {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <div className="mx-img-fallback" role="img" aria-label={alt}><ImageOff size={32} aria-hidden="true" /></div>;
  }
  return (
    <OptimizedImage
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
};
