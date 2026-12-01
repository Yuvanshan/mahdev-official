import { DIVISION_SITE_BRANDING, DIVISION_SITE_IDS, getDivisionSiteHref } from '../../config/divisionSites';
import { CANONICAL_SITE_ORIGIN } from '../../config/site';

/** In-site pages of the SWS site. Switched by an `#sws/<page>` hash: division hosts have no /sws/<page> URLs. */
export type SwsPage = 'home' | 'services' | 'gallery' | 'rentals' | 'about' | 'contact';

export const PAGE_LABELS: Record<SwsPage, string> = {
  home: 'Home',
  services: 'Services',
  gallery: 'Gallery',
  rentals: 'Rentals',
  about: 'About',
  contact: 'Contact us',
};

/** Top-level nav order. */
export const NAV_PAGES: SwsPage[] = ['home', 'services', 'gallery', 'rentals', 'about', 'contact'];

/** Namespaced hash: bare hashes (#services, #gallery ...) belong to App.tsx. */
export const pageHref = (page: SwsPage) => {
  const base = typeof window !== 'undefined' && /^\/sws\/gallery(?:\/|$)/i.test(window.location.pathname)
    ? '/sws'
    : '';
  return `${base}#sws/${page}`;
};

/** Reads the page from the current hash; anything else is the home page. */
export function pageFromHash(hash: string): SwsPage {
  const match = /^#sws\/([a-z]+)$/.exec(hash);
  const page = match?.[1] as SwsPage | undefined;
  return page && NAV_PAGES.includes(page) ? page : 'home';
}

/** Also supports shareable SWS gallery category paths while keeping legacy hash routes. */
export function pageFromLocation(pathname: string, hash: string): SwsPage {
  const hashMatch = /^#sws\/([a-z]+)$/.exec(hash);
  const hashPage = hashMatch?.[1] as SwsPage | undefined;
  if (hashPage && NAV_PAGES.includes(hashPage)) return hashPage;
  if (/^\/sws\/gallery(?:\/|$)/i.test(pathname)) return 'gallery';
  return pageFromHash(hash);
}

export function swsGalleryCategoryFromPath(pathname: string): string {
  const match = /^\/sws\/gallery\/([^/]+)\/?$/i.exec(pathname);
  if (!match) return '';
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export function swsGalleryCategoryHref(category?: string): string {
  const slug = (category || '')
    .trim()
    .toLowerCase()
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, '-');
  return slug ? `/sws/gallery/${encodeURIComponent(slug)}` : '/sws/gallery';
}

export interface SiteLink {
  label: string;
  href: string;
}

/** The main Mahdev site plus the other division sites (everything except SWS itself). */
export const SISTER_SITES: SiteLink[] = [
  { label: 'Mahdev Group', href: CANONICAL_SITE_ORIGIN },
  ...DIVISION_SITE_IDS.filter((id) => id !== 'sws').map((id) => ({
    label: DIVISION_SITE_BRANDING[id].shortName,
    href: getDivisionSiteHref(id),
  })),
];

export interface PageNav {
  page: SwsPage;
}
