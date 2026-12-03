import { useEffect, useRef, useState } from 'react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { pageFromLocation, type SwsPage } from './nav';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Reads legacy hash routes and shareable gallery category paths. */
export function useSwsPage(): SwsPage {
  const [page, setPage] = useState<SwsPage>(() => pageFromLocation(window.location.pathname, window.location.hash));
  const pageRef = useRef(page);
  useEffect(() => {
    const onHash = () => {
      const nextPage = pageFromLocation(window.location.pathname, window.location.hash);
      if (nextPage !== pageRef.current) window.scrollTo({ top: 0, behavior: 'instant' });
      pageRef.current = nextPage;
      setPage(nextPage);
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('popstate', onHash);
    window.addEventListener('mahdev:routechange', onHash);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('popstate', onHash);
      window.removeEventListener('mahdev:routechange', onHash);
    };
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
    const onHistoryNavigation = () => onClose();
    window.addEventListener('keydown', onKey);
    window.addEventListener('popstate', onHistoryNavigation);
    window.addEventListener('hashchange', onHistoryNavigation);
    window.addEventListener('mahdev:routechange', onHistoryNavigation);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('popstate', onHistoryNavigation);
      window.removeEventListener('hashchange', onHistoryNavigation);
      window.removeEventListener('mahdev:routechange', onHistoryNavigation);
    };
  }, [open, onClose]);
  useBodyScrollLock(open);
}
