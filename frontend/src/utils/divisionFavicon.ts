import { DIVISION_SITE_BRANDING, getDivisionSiteForHost, type DivisionSiteId } from '../config/divisionSites';

const DIVISION_PATH = /^\/(sws|u1|it|travels|mart)(?:\/|$)/;

export function getDivisionFavicon(location: Pick<Location, 'hostname' | 'pathname'>): string | undefined {
  const divisionId =
    getDivisionSiteForHost(location.hostname)
    || (location.pathname.match(DIVISION_PATH)?.[1] as DivisionSiteId | undefined);
  return divisionId ? DIVISION_SITE_BRANDING[divisionId].faviconPath : undefined;
}

/** The tab icon for a page: the division's own, else the site mark in public/favicon.png. */
export const getSiteFavicon = (location: Pick<Location, 'hostname' | 'pathname'>): string =>
  getDivisionFavicon(location) || '/favicon.png';

export function setFavicon(href: string): void {
  const links = Array.from(
    document.querySelectorAll<HTMLLinkElement>(
      'link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]'
    )
  );
  if (links.length === 0) {
    const link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
    links.push(link);
  }
  links.forEach((link) => { link.href = href; });
}
