import { getDivisionSiteForHost, type DivisionSiteId } from '../config/divisionSites';

/** Scope browser-only commerce state to the active division, while accounts remain global. */
export function getCurrentSiteScope(): DivisionSiteId | 'mahdev' {
  if (typeof window === 'undefined') return 'mahdev';
  const hostDivision = getDivisionSiteForHost(window.location.hostname);
  if (hostDivision) return hostDivision;
  const routeDivision = new URLSearchParams(window.location.search).get('division')?.toLowerCase();
  if (routeDivision && ['sws', 'u1', 'it', 'travels', 'mart'].includes(routeDivision)) {
    return routeDivision as DivisionSiteId;
  }
  return (window.location.pathname.match(/^\/(sws|u1|it|travels|mart)(?:\/|$)/)?.[1] as DivisionSiteId | undefined) || 'mahdev';
}

export function getSiteStorageKey(baseKey: string, scope: DivisionSiteId | 'mahdev'): string {
  return `${baseKey}:${scope}`;
}

/** Exact paths and prefixes of the main Mahdev portfolio site; SKU gallery links (?sku=) stay on the shared theme. */
const MAIN_SITE_PATHS = ['/', '/home', '/about', '/about-us', '/company', '/contact', '/projects', '/portfolio', '/work'];
const MAIN_SITE_PREFIXES = ['/project/', '/projects/', '/work/', '/portfolio/'];

/** True when `path` belongs to the main site, so App can set data-main-site and the dark purple / electric blue / off-white palette applies. */
export function isMainSiteRoute(path: string): boolean {
  return MAIN_SITE_PATHS.includes(path) || MAIN_SITE_PREFIXES.some((prefix) => path.startsWith(prefix));
}
