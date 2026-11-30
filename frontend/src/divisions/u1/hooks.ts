import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { COUNT_UP_MS, EASE_OUT_EXPO, cubicBezier } from './motion';

export type U1Page = 'home' | 'services' | 'gallery' | 'about' | 'contact';

const PAGES: readonly U1Page[] = ['home', 'services', 'gallery', 'about', 'contact'];

/** Old anchors (/#portfolio etc.) still land on the right page. */
const HASH_ALIASES: Record<string, U1Page> = { portfolio: 'gallery' };

function pageFromHash(): U1Page {
  // Hashes are namespaced (#u1/gallery): App.tsx claims bare ones such as #gallery as site routes.
  const raw = window.location.hash.replace(/^#\/?(u1\/)?/, '').toLowerCase();
  if (PAGES.includes(raw as U1Page)) return raw as U1Page;
  return HASH_ALIASES[raw] ?? 'home';
}

export function pageHref(page: U1Page): string {
  return page === 'home' ? '#' : `#u1/${page}`;
}

/** Page state kept in the URL hash: no router, no App.tsx change, works on every host. */
export function useHashPage(): U1Page {
  const [page, setPage] = useState<U1Page>(() => (typeof window === 'undefined' ? 'home' : pageFromHash()));
  useEffect(() => {
    const onChange = () => {
      setPage(pageFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return page;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/** True once the element has entered the viewport (one-shot). margin is the reference's inset (px); shows at once with reduced motion. */
export function useInView<T extends HTMLElement>(margin = 40): [RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const reduced = usePrefersReducedMotion();
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || seen) return;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: `-${margin}px` },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced, seen, margin]);
  return [ref, seen];
}

/** Counts from 0 to target once `active`, with the reference's 1.4s expo ease-out. Returns the target at once with reduced motion. */
export function useCountUp(target: number | null, active: boolean): number {
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (target === null || !active) return;
    if (reduced) {
      setValue(target);
      return;
    }
    const ease = cubicBezier(...EASE_OUT_EXPO);
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / COUNT_UP_MS);
      setValue(target * ease(progress));
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [target, active, reduced]);
  return value;
}

export interface Carousel {
  index: number;
  /** Slide shown before the last move (the hero keeps it visible under the incoming one). */
  previous: number;
  /** 1 when the last move went forward, -1 when it went back (drives the slide direction). */
  direction: 1 | -1;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
}

/** Index state for a looping carousel. Autoplay runs while `playing` and never with reduced motion. */
export function useCarousel(count: number, intervalMs: number, playing: boolean): Carousel {
  const reduced = usePrefersReducedMotion();
  const [state, setState] = useState<{ index: number; previous: number; direction: 1 | -1 }>({ index: 0, previous: -1, direction: 1 });
  const next = useCallback(() => setState((s) => ({ index: (s.index + 1) % Math.max(count, 1), previous: s.index, direction: 1 })), [count]);
  const prev = useCallback(() => setState((s) => ({ index: (s.index - 1 + count) % Math.max(count, 1), previous: s.index, direction: -1 })), [count]);
  const goTo = useCallback((index: number) => setState((s) => (index === s.index ? s : { index, previous: s.index, direction: index >= s.index ? 1 : -1 })), []);

  useEffect(() => {
    if (count < 2 || !playing || reduced) return;
    const timer = window.setInterval(next, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, playing, reduced, intervalMs, next]);

  return { index: count > 0 ? state.index % count : 0, previous: state.previous, direction: state.direction, next, prev, goTo };
}

/** True after the page has scrolled past the threshold (sticky header style change). */
export function useScrolled(threshold = 20): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);
  return scrolled;
}

/** Calls onClose when Escape is pressed while active. */
export function useEscape(active: boolean, onClose: () => void): void {
  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, onClose]);
}
