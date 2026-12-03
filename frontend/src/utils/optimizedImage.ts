// In production, Vercel Image Optimization serves Firebase Storage images in AVIF or WebP.
const FIREBASE_STORAGE_URL = /^https:\/\/firebasestorage\.googleapis\.com\//;
const LOCAL_PUBLIC_IMAGE = /^\/(?:uploads\/images|assets)\/.+\.(?:avif|gif|jpe?g|png|webp)(?:\?.*)?$/i;
const OPTIMIZED_IMAGE_QUALITY = 82;

// Must be one of the "sizes" in vercel.json, or Vercel rejects the request.
export type OptimizedImageWidth = 320 | 640 | 1080 | 1920;
const DEFAULT_OPTIMIZED_WIDTH: OptimizedImageWidth = 1080;

function canOptimize(src: string): boolean {
  return FIREBASE_STORAGE_URL.test(src) || LOCAL_PUBLIC_IMAGE.test(src);
}

export function optimizedImageUrl(src: string, width: OptimizedImageWidth = DEFAULT_OPTIMIZED_WIDTH): string {
  if (!import.meta.env.PROD || !canOptimize(src)) return src;
  return `/_vercel/image?url=${encodeURIComponent(src)}&w=${width}&q=${OPTIMIZED_IMAGE_QUALITY}`;
}

/** Responsive candidates let the browser select a suitable size for the viewport and pixel density. */
export function optimizedImageSrcSet(src: string): string | undefined {
  if (!import.meta.env.PROD || !canOptimize(src)) return undefined;
  return ([320, 640, 1080, 1920] as const)
    .map((width) => `${optimizedImageUrl(src, width)} ${width}w`)
    .join(', ');
}

/** Each optimised URL comes first and its original right after, so a failed optimisation falls back to the original image. */
export function withOptimizedSources(sources: string[], width: OptimizedImageWidth = DEFAULT_OPTIMIZED_WIDTH): string[] {
  return sources.flatMap((src) => {
    const optimized = optimizedImageUrl(src, width);
    return optimized === src ? [src] : [optimized, src];
  });
}
