import { useLayoutEffect } from 'react';

/**
 * Marks <html data-main-site> while the main Mahdev site is on screen, so the dark purple / electric blue /
 * off-white palette in index.css applies to the page and to portals (mobile menu, modals) but never to a division.
 */
export function MainSiteScope({ active }: { active: boolean }): null {
  useLayoutEffect(() => {
    if (!active) return undefined;
    const root = document.documentElement;
    root.setAttribute('data-main-site', '');
    return () => root.removeAttribute('data-main-site');
  }, [active]);
  return null;
}
