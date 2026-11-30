import { useEffect, type RefObject } from 'react';

// Measured from the reference's scroll-slider: title drifts at -0.1x, image shrinks up to 10% off-centre.
const TITLE_SPEED = -0.1;
const IMAGE_SCALE = 0.1;

interface SliderRefs {
  container: RefObject<HTMLElement | null>;
  sticky: RefObject<HTMLElement | null>;
  track: RefObject<HTMLElement | null>;
}

/**
 * Sticky horizontal scroll: vertical scroll drives the track sideways.
 * Desktop only and skipped for reduced motion (CSS then shows a plain scrolling row).
 */
export function useScrollSlider({ container, sticky, track }: SliderRefs, enabled: boolean) {
  useEffect(() => {
    const box = container.current;
    const pin = sticky.current;
    const row = track.current;
    if (!enabled || !box || !pin || !row) return;
    const desktop = window.matchMedia('(min-width: 992px)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!desktop.matches || calm.matches) return;

    const slides = Array.from(row.children) as HTMLElement[];
    let scrollWidth = 0;
    let stickyTop = 0;
    let frame = 0;

    // Size the scroll runway: one pixel of scroll per pixel of horizontal travel.
    const measure = () => {
      row.style.paddingLeft = `${window.innerWidth / 2 - slides[0].offsetWidth / 2}px`;
      scrollWidth = row.scrollWidth;
      box.style.height = `${scrollWidth}px`;
      stickyTop = Math.max(0, (window.innerHeight - pin.offsetHeight) / 2);
      pin.style.top = `${stickyTop}px`;
    };

    const update = () => {
      frame = 0;
      const rect = box.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const progress = Math.min(Math.max(stickyTop - rect.top, 0), box.offsetHeight - pin.offsetHeight);
      const lastWidth = slides[slides.length - 1].offsetWidth;
      const end = lastWidth + (window.innerWidth - lastWidth) / 2;
      const shift = (progress / (scrollWidth - 512)) * (scrollWidth - end);
      row.style.transform = `translateX(${-shift}px)`;
      slides.forEach((slide) => {
        const offset = shift - slide.offsetLeft - slide.offsetWidth / 2 + window.innerWidth / 2;
        const ratio = (offset / (window.innerWidth / 2)) ** 2;
        const image = slide.querySelector<HTMLElement>('[data-slide-image]');
        const title = slide.querySelector<HTMLElement>('[data-slide-title]');
        if (image) image.style.transform = `scale(${1 - Math.min(1, ratio * IMAGE_SCALE)})`;
        if (title) title.style.transform = `translateX(${offset * TITLE_SPEED}px)`;
      });
    };

    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const onResize = () => { measure(); schedule(); };
    measure();
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize);
    // Images load after first measure and change the row width.
    const images = Array.from(row.querySelectorAll('img'));
    images.forEach((img) => img.addEventListener('load', onResize));
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
      images.forEach((img) => img.removeEventListener('load', onResize));
      if (frame) cancelAnimationFrame(frame);
      box.style.height = '';
      row.style.cssText = '';
      pin.style.top = '';
      slides.forEach((slide) => slide.querySelectorAll<HTMLElement>('[data-slide-image],[data-slide-title]').forEach((el) => { el.style.transform = ''; }));
    };
  }, [container, sticky, track, enabled]);
}
