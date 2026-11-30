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
export const pageHref = (page: SwsPage) => `#sws/${page}`;

/** Reads the page from the current hash; anything else is the home page. */
export function pageFromHash(hash: string): SwsPage {
  const match = /^#sws\/([a-z]+)$/.exec(hash);
  const page = match?.[1] as SwsPage | undefined;
  return page && NAV_PAGES.includes(page) ? page : 'home';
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
