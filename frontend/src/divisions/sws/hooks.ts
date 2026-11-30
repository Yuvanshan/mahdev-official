import { useEffect, useRef, useState } from 'react';
import { pageFromHash, type SwsPage } from './nav';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The current SWS page, kept in the URL hash so the browser Back button works. Scrolls to the top on change. */
export function useSwsPage(): SwsPage {
  const [page, setPage] = useState<SwsPage>(() => pageFromHash(window.location.hash));
  useEffect(() => {
    const onHash = () => {
      setPage(pageFromHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return page;
}

/**
 * Scroll reveal in the style of AOS (120px offset, replays when scrolled out and back).
 * Toggles `is-in`; the transition itself lives in CSS. Shown at once if motion is reduced.
 */
export function useAos<T extends HTMLElement>(offset = 120) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-in');
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => el.classList.toggle('is-in', entry.isIntersecting),
      { rootMargin: `0px 0px -${offset}px 0px` },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [offset]);
  return ref;
}

/** Locks page scroll and closes on Escape while `open` (mobile drawer). */
export function useDrawerLock(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);
}
