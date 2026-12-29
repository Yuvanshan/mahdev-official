import { getDivisionSiteForHost, getDivisionSiteHref } from '../../config/divisionSites';
import { galleryPath } from '../../config/itemSeo';

/** In-site pages of the SWS site. Division hosts use clean public routes. */
export type SwsPage = 'home' | 'explore' | 'services' | 'gallery' | 'blog' | 'reviews' | 'about' | 'faq' | 'contact' | 'rentals';

export const PAGE_LABELS: Record<SwsPage, string> = {
  home: 'Home',
  explore: 'Explore Events',
  services: 'Services',
  gallery: 'Gallery',
  blog: 'Blog',
  reviews: 'Reviews',
  about: 'About SWS',
  faq: 'FAQ',
  contact: 'Contact',
  rentals: 'Rentals',
};

/** Top-level nav order. */
export const NAV_PAGES: SwsPage[] = ['home', 'services', 'gallery', 'rentals', 'blog', 'about', 'faq', 'contact'];

/** Clean URLs on the SWS host; retain only legacy hash compatibility. */
export const pageHref = (page: SwsPage) => {
  const route = page === 'explore' ? 'explore-events' : page;
  if (typeof window !== 'undefined' && getDivisionSiteForHost(window.location.hostname) === 'sws') {
    return page === 'home' ? '/' : `/${route}`;
  }
  return page === 'home' ? '/sws' : `/sws/${route}`;
};

/** Legal routes belong to the SWS site even when its pages are opened from the group domain. */
export const swsSiteHref = (path: string) => {
  const route = path.startsWith('/') ? path : `/${path}`;
  return typeof window !== 'undefined' && getDivisionSiteForHost(window.location.hostname) === 'sws'
    ? route
    : `${getDivisionSiteHref('sws')}${route}`;
};

/** Reads the page from the current hash; anything else is the home page. */
export function pageFromHash(hash: string): SwsPage {
  const cleanPathMatch = typeof window !== 'undefined'
    ? /^\/(services|gallery|blog|reviews|rentals|about|faq|contact)\/?$/.exec(window.location.pathname)
    : null;
  if (cleanPathMatch) return cleanPathMatch[1] as SwsPage;
  const match = /^#sws\/([a-z]+)$/.exec(hash);
  const hashPage = match?.[1];
  if (hashPage === 'projects') return 'gallery';
  const page = hashPage as SwsPage | undefined;
  return page && page in PAGE_LABELS ? page : 'home';
}

/** Also supports shareable SWS gallery category paths while keeping legacy hash routes. */
export function pageFromLocation(pathname: string, hash: string): SwsPage {
  if (/^\/(?:sws\/)?explore-events\/?$/i.test(pathname)) return 'explore';
  if (/^\/(?:sws\/)?projects(?:\/|$)/i.test(pathname)) return 'gallery';
  const cleanPage = /^\/(?:sws\/)?(services|gallery|blog|reviews|rentals|about|faq|contact)(?:\/[^/]+)?\/?$/i.exec(pathname);
  if (cleanPage) return cleanPage[1] as SwsPage;
  const hashMatch = /^#sws\/([a-z]+)$/.exec(hash);
  const hashPage = hashMatch?.[1] as SwsPage | undefined;
  if (hashPage && hashPage in PAGE_LABELS) return hashPage;
  if (/^\/(?:sws\/)?gallery(?:\/|$)/i.test(pathname)) return 'gallery';
  return pageFromHash(hash);
}

export function swsGalleryCategoryFromPath(pathname: string): string {
  if (swsGalleryItemIdFromPath(pathname)) return '';
  const match = /^\/(?:sws\/)?gallery\/([^/]+)\/?$/i.exec(pathname);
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
  const galleryPath = pageHref('gallery');
  return slug ? `${galleryPath}/${encodeURIComponent(slug)}` : galleryPath;
}

export function swsGalleryItemHref(item: { id: string; title: string }): string {
  const galleryItemPath = galleryPath(item.title, item.id).replace(/^\/gallery/, '');
  return `${pageHref('gallery')}${galleryItemPath}`;
}

export function swsGalleryItemIdFromPath(pathname: string): string {
  const projectMatch = /^\/(?:sws\/)?projects\/([^/]+)\/?$/i.exec(pathname);
  const galleryMatch = /^\/(?:sws\/)?gallery\/([^/]+)\/?$/i.exec(pathname);
  const match = projectMatch || galleryMatch;
  if (!match) return '';
  try {
    const slug = decodeURIComponent(match[1]);
    if (projectMatch) return slug;
    return slug.match(/(?:^|-)(gal-[a-z0-9]+-[a-z0-9]+)$/i)?.[1] || '';
  } catch {
    return projectMatch ? match[1] : '';
  }
}

export interface PageNav {
  page: SwsPage;
}
