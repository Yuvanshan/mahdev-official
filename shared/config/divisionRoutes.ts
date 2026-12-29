import { SWS_LANDING_PAGES } from '../data/swsLandingPages.js';

/**
 * Alternative URLs for each division page (e.g. /sws-event-management -> /sws).
 * The app canonicalises these in the browser, vercel.json answers them with a
 * 301 redirect, and the sitemap lists only the canonical URL. Keep vercel.json's
 * "redirects" in sync when adding an alias (a test checks this).
 */
export const DIVISION_ROUTE_ALIASES: Record<string, string> = {
  '/sws-event-management': '/sws',
  '/sws-events': '/sws',
  '/sws-event': '/sws',
  '/event-management': '/sws',
  '/events-management': '/sws',
  '/events': '/sws',
  '/decorations': '/sws',
  '/decor': '/sws',
  '/u1-studio': '/u1',
  '/u1-cinema': '/u1',
  '/studio': '/u1',
  '/photography': '/u1',
  '/cinema': '/u1',
  '/it-solutions': '/it',
  '/mahdev-it': '/it',
  '/solutions': '/it',
  '/software': '/it',
  '/it-services': '/it',
  '/mahdev-travels': '/travels',
  '/tourism': '/travels',
  '/tours': '/travels',
  '/travel': '/travels',
  '/online-mart': '/mart',
  '/mahdev-mart': '/mart',
  '/shop': '/mart',
  '/store': '/mart',
};

export function canonicalizeDivisionRoute(path: string): string {
  const normalizedPath = `/${(path || '').replace(/^\/+|\/+$/g, '').toLowerCase()}`;
  const divisionRoute = normalizedPath.match(/^\/(?:divisions|division)\/(sws|u1|it|travels|mart)(\/.*)?$/);
  if (divisionRoute) return `/${divisionRoute[1]}${divisionRoute[2] || ''}`;

  // Any other SWS spelling (/sws-event, /sws_events, /swsevents, /SWS-Event-Management)
  // goes to /sws; mirrors the pattern redirect in vercel.json.
  if (/^\/sws(?:(?:[-_]|%20| )?[a-z0-9]+)+$/.test(normalizedPath)) return '/sws';

  const alias = Object.entries(DIVISION_ROUTE_ALIASES).find(
    ([route]) => normalizedPath === route || normalizedPath.startsWith(`${route}/`)
  );
  return alias
    ? `${alias[1]}${normalizedPath.slice(alias[0].length)}`
    : normalizedPath || '/';
}

// Pages that exist on the standalone SWS host. Everything else (group pages such as
// /milestones or /u1, and unknown URLs) answers with the SWS 404 page, never group content.
const SWS_HOST_PATH = new RegExp(
  '^/(?:sws(?:/.*)?|services(?:/[^/]+)?|gallery(?:/[^/]+)?|media(?:/[^/]+)?|projects(?:/.+)?|blog|reviews|rentals|about|faq|contact' +
  '|explore-events|privacy-policy|terms-and-conditions|login|register|forgot-password|auth/.+|account(?:/.*)?' +
  '|confirm-order/.+|book/(?:service|gallery|rental|product|sws)/.+|book/cart|checkout|cart|orders?(?:/.*)?|track-order(?:/.*)?|bookings' +
  '|admin-yuvan1709(?:/.*)?)?/?$',
  'i'
);

export function isSwsHostRoute(path: string): boolean {
  const clean = `/${(path || '').split(/[?#]/)[0].replace(/^\/+|\/+$/g, '')}`.toLowerCase();
  return SWS_HOST_PATH.test(clean) || SWS_LANDING_PAGES.some((page) => clean === `/${page.slug}`);
}
