import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './hooks';

interface ScrollZoomImageProps {
  webp: string;
  fallback: string;
  alt?: string;
  /** Scale reached at the end of the scroll track (1 = no zoom). */
  maxScale: number;
  /** The tall wrapper whose scroll progress (0 to 1) drives the zoom. */
  trackRef: React.RefObject<HTMLElement | null>;
}

/** Image that zooms in when the page scrolls down and zooms back out when it scrolls up. */
export const ScrollZoomImage: React.FC<ScrollZoomImageProps> = ({ webp, fallback, alt = '', maxScale, trackRef }) => {
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = imgRef.current;
    const track = trackRef.current;
    // Reduced motion keeps the still image.
    if (!img || !track || prefersReducedMotion()) return;

    let frame = 0;
    let current = 1;
    // Chase the scroll position instead of jumping to it, so choppy scroll wheels still look smooth.
    const tick = () => {
      frame = 0;
      const scrollable = track.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const progress = Math.min(1, Math.max(0, -track.getBoundingClientRect().top / scrollable));
      const target = 1 + progress * (maxScale - 1);
      current += (target - current) * 0.15;
      if (Math.abs(target - current) < 0.0005) current = target;
      img.style.transform = `scale(${current})`;
      if (current !== target) frame = requestAnimationFrame(tick);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(tick); };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [maxScale, trackRef]);

  return (
    <picture>
      <source srcSet={webp} type="image/webp" />
      <img ref={imgRef} src={fallback} alt={alt} decoding="async" fetchPriority="high" />
    </picture>
  );
};
