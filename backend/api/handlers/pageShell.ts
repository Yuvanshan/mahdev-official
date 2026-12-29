import type { IncomingMessage, ServerResponse } from 'node:http';
import { initializeTursoDatabase } from '../../db/tursoDatabase.js';
import { handleTursoAction } from '../tursoRoutes.js';
import { APP_ROUTE_SEGMENTS, PRERENDERED_ROUTES, PRIVATE_ROUTE_SEGMENTS, RETIRED_ADMIN_SEGMENTS } from '../../seo/publicRoutes.js';
import { resolveDynamicRouteSeo } from '../../seo/dynamicRouteSeo.js';
import { renderSeoHtml } from '../../seo/renderSeoHtml.js';
import { getDivisionSiteForHost } from '../../../shared/config/divisionSites.js';
import { SWS_LANDING_PAGES } from '../../../shared/data/swsLandingPages.js';
import { isSwsHostRoute } from '../../../shared/config/divisionRoutes.js';
import type { RouteSeo } from '../../seo/publicRoutes.js';

/**
 * GET /api/page-shell?route=/some/route (or the original page URL via a rewrite)
 *
 * Serves the single-page-app shell for routes that are not prerendered, with
 * the correct HTTP status: 404 for unknown URLs and retired admin paths, so
 * search engines stop indexing "soft 404s". Responses are CDN-cached.
 * Fails open: if anything goes wrong the shell is served with 200, so a
 * problem here can never take the website down.
 */

const PAGES_CACHE_MS = 60_000;
let shellCache: { html: string; origin: string } | null = null;
let publishedSlugs: { slugs: Set<string>; loadedAt: number } | null = null;

async function getShell(origin: string): Promise<string> {
  if (shellCache && shellCache.origin === origin) return shellCache.html;
  for (const file of ['/app-shell.html', '/index.html']) {
    const response = await fetch(`${origin}${file}`);
    if (response.ok) {
      const html = await response.text();
      shellCache = { html, origin };
      return html;
    }
  }
  throw new Error('App shell is unavailable.');
}

// Published CMS page slugs ("about-x", "blog/y"), cached briefly per instance.
async function getPublishedSlugs(): Promise<Set<string>> {
  if (publishedSlugs && Date.now() - publishedSlugs.loadedAt < PAGES_CACHE_MS) return publishedSlugs.slugs;
  await initializeTursoDatabase();
  const result = await handleTursoAction({ action: 'list', collection: 'pages', parentPath: '' }, { role: 'public' });
  const slugs = new Set<string>();
  for (const document of (result.body.documents as Array<{ data: Record<string, unknown> }> | undefined) || []) {
    const { slug, isPublished, category } = document.data;
    if (isPublished && typeof slug === 'string' && slug) {
      slugs.add((category === 'insights' ? `blog/${slug}` : slug).toLowerCase());
    }
  }
  publishedSlugs = { slugs, loadedAt: Date.now() };
  return slugs;
}

// /services/{slug}, /products/{slug}, /projects/{slug}... (one item per address).
const ITEM_PAGE_PATTERN = /^\/?(services|service|products|product|projects|project|work|portfolio)\/[^/]+\/?$/i;
const GALLERY_ITEM_PATTERN = /^\/?(gallery|media)\/?$/i;
const BLOG_ARTICLE_PATTERN = /^\/?(blog|insights)\/[^/]+\/?$/i;
const SWS_CLEAN_SEO_SEGMENTS = new Set([
  'services', 'gallery', 'rentals', 'blog', 'about', 'contact', 'explore-events',
  'privacy-policy', 'terms-and-conditions',
]);
// /book/service/{id}, /book/gallery/{id}, /book/rental/{id}: personal booking forms.
const ONLINE_BOOKING_PATTERN = /^\/?book\/(?:(service|gallery|rental|product)\/|cart\/?$)/i;

// Head and crawlable copy for 404s on the SWS host, so they never show group (Mahdev) content.
const SWS_NOT_FOUND_SEO: RouteSeo = {
  path: '/sws',
  title: 'Page not found | SWS Event Management',
  description: 'This page could not be found. Visit SWS Event Management for wedding, birthday and event decoration in Trincomalee and Colombo.',
  heading: 'Page not found',
  intro: 'The page you are looking for does not exist. Go back to the SWS Event Management home page, or browse our services and gallery.',
};

async function resolveStatus(path: string, hostDivision?: 'sws' | 'u1' | 'it' | 'travels' | 'mart'): Promise<200 | 404> {
  const normalised = path.replace(/^\/+|\/+$/g, '').toLowerCase();
  // "%" also ends the segment so legacy "/services%{slug}" category links resolve as /services.
  const firstSegment = normalised.split('/')[0].split('%')[0] || '';
  if (RETIRED_ADMIN_SEGMENTS.has(firstSegment) || firstSegment === '__denied') return 404;
  if (hostDivision === 'sws' && !isSwsHostRoute(path)) return 404;
  if (normalised === 'sws' || normalised.startsWith('sws/')) {
    const swsSubPath = normalised.replace(/^sws\/?/, '');
    const knownLanding = SWS_LANDING_PAGES.some((page) => page.slug === swsSubPath);
    const knownSection = /^(?:services|gallery(?:\/[^/]+)?|rentals|blog|about|contact|explore-events|privacy-policy|terms-and-conditions)?$/.test(swsSubPath);
    if (normalised !== 'sws' && !knownLanding && !knownSection) return 404;
  }
  if (hostDivision === 'sws') {
    const landingSlug = normalised.replace(/^sws\//, '');
    if (!normalised.includes('/') && SWS_LANDING_PAGES.some((page) => page.slug === landingSlug)) return 200;
  }
  if (APP_ROUTE_SEGMENTS.has(firstSegment)) return 200;
  return (await getPublishedSlugs()).has(normalised) ? 200 : 404;
}

/** Serves the website's HTML 404 page (used for unknown API addresses opened in a browser). */
export function sendNotFoundPage(req: IncomingMessage, res: ServerResponse): Promise<void> {
  return serveShell(req, res, 404);
}

export default function pageShellHandler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  return serveShell(req, res);
}

async function serveShell(req: IncomingMessage, res: ServerResponse, forcedStatus?: 404): Promise<void> {
  const url = new URL(req.url || '/', 'http://localhost');
  // Vercel passes the original page URL to rewritten requests; a direct call
  // uses ?route=. ("path" is avoided: Vercel injects it for api/[...path].ts.)
  const requestedPath = url.pathname.startsWith('/api/') ? url.searchParams.get('route') || '/' : url.pathname;
  const host = (Array.isArray(req.headers['x-forwarded-host']) ? req.headers['x-forwarded-host'][0] : req.headers['x-forwarded-host'])
    || req.headers.host || 'localhost';
  const origin = `${host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https'}://${host}`;
  const hostDivision = getDivisionSiteForHost(new URL(origin).hostname);
  const path = requestedPath === '/' && hostDivision ? `/${hostDivision}` : requestedPath;
  let seoPath = path;
  if (hostDivision === 'sws' && /^\/[^/]+\/?$/.test(seoPath)) {
    const cleanSlug = seoPath.replace(/^\/+|\/+$/g, '').toLowerCase();
    const hasGalleryId = cleanSlug === 'gallery' && Boolean(url.searchParams.get('id')?.trim());
    if (SWS_LANDING_PAGES.some((page) => page.slug === cleanSlug) || (SWS_CLEAN_SEO_SEGMENTS.has(cleanSlug) && !hasGalleryId)) {
      seoPath = `/sws/${cleanSlug}`;
    }
  }
  if (hostDivision === 'sws' && seoPath === '/explore-events') {
    seoPath = '/sws/explore-events';
  }

  let status: 200 | 404 = forcedStatus ?? 200;
  try {
    if (!forcedStatus) status = await resolveStatus(seoPath, hostDivision);
  } catch (error) {
    console.error('[PageShell] Could not resolve route status; serving 200:', error);
  }

  let html: string;
  try {
    html = await getShell(origin);
  } catch (error) {
    console.error('[PageShell] App shell unavailable:', error);
    res.statusCode = 503;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('The website is temporarily unavailable. Please refresh in a moment.');
    return;
  }

  let isItemPage = false;
  if (status === 404 && hostDivision === 'sws') {
    try {
      html = renderSeoHtml(html, SWS_NOT_FOUND_SEO, origin);
    } catch (error) {
      console.error('[PageShell] Could not brand the SWS 404 page:', error);
    }
  }
  if (status === 200) {
    // Single service/product/project/gallery URLs get their own title, description and canonical.
    try {
      const seo = await resolveDynamicRouteSeo(seoPath, url.searchParams, hostDivision);
      if (seo) {
        html = renderSeoHtml(html, seo, origin);
        isItemPage = !seo.path.toLowerCase().startsWith('/blog/');
      } else {
        const prerenderedRoute = PRERENDERED_ROUTES.find((route) => route.path === seoPath);
        if (prerenderedRoute) {
          html = renderSeoHtml(html, prerenderedRoute, origin);
        } else if (ITEM_PAGE_PATTERN.test(seoPath) && !/^\/?services?\/category\/?$/i.test(seoPath)) {
          // An item address whose item does not exist is a real 404, not the home page
          // with a 200 (which search engines treat as a "soft 404").
          status = 404;
        } else if (GALLERY_ITEM_PATTERN.test(seoPath) && url.searchParams.get('id')?.trim()) {
          status = 404;
        } else if (BLOG_ARTICLE_PATTERN.test(seoPath)) {
          status = 404;
        } else if (GALLERY_ITEM_PATTERN.test(seoPath)) {
          const servicesRoute = PRERENDERED_ROUTES.find((route) => route.path === '/services');
          if (servicesRoute) html = renderSeoHtml(html, servicesRoute, origin);
        }
      }
    } catch (error) {
      console.error('[PageShell] Could not add page SEO; serving the plain shell:', error);
    }
  }

  // Private pages: account, sign-in, checkout... and each item's "Book online" form.
  const isPrivatePage = status === 200 && (
    PRIVATE_ROUTE_SEGMENTS.has(path.replace(/^\/+/, '').split('/')[0].toLowerCase()) ||
    ONLINE_BOOKING_PATTERN.test(path)
  );
  if (status === 404 || isPrivatePage) {
    // Tell crawlers not to index the not-found page or private (account, sign-in, checkout) pages.
    const robots = status === 404 ? 'noindex, follow' : 'noindex, nofollow';
    html = html
      .replace(/<meta name="robots" content="[^"]*" \/>/, `<meta name="robots" content="${robots}" />`)
      .replace(/<meta name="googlebot" content="[^"]*" \/>/, `<meta name="googlebot" content="${robots}" />`);
    res.setHeader('X-Robots-Tag', robots);
  }
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  // Item pages change only when an admin edits them, so the CDN keeps them for an hour
  // (crawlers walking hundreds of them are then served from the edge, not the function).
  const cdnCache = isItemPage
    ? 'public, s-maxage=3600, stale-while-revalidate=86400'
    : 'public, s-maxage=300, stale-while-revalidate=86400';
  res.setHeader('CDN-Cache-Control', cdnCache);
  res.setHeader('Vercel-CDN-Cache-Control', cdnCache);
  res.end(html);
}
