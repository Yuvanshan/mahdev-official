import { useEffect } from 'react';

// One shared lock for every drawer, menu and modal. "Save the old value, restore it on close" breaks when two
// overlays overlap (the first to close restores the wrong value and the page stays stuck); a counter
// keeps the page locked until the last overlay has closed, in any order.
let activeLocks = 0;
let originalOverflow = '';

/** Locks page scroll and returns the release function. Safe to call from non-React code; releasing twice is a no-op. */
export function lockBodyScroll(): () => void {
  const { body } = document;
  if (activeLocks === 0) {
    originalOverflow = body.style.overflow;
    body.style.overflow = 'hidden';
  }
  activeLocks += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeLocks -= 1;
    if (activeLocks === 0) body.style.overflow = originalOverflow;
  };
}

/** Locks page scroll while `active` is true. Use this for every overlay; never set body.style.overflow directly. */
export function useBodyScrollLock(active: boolean): void {
  useEffect(() => (active ? lockBodyScroll() : undefined), [active]);
}
