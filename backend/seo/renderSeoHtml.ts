/**
 * Writes a route's own <title>, description, canonical URL, Open Graph tags,
 * JSON-LD and crawlable <h1> into the site's HTML shell. Used by the build-time
 * prerender step (scripts/prerender-seo.ts) for fixed pages and by the page
 * shell (api /page-shell) for service, product, project and gallery pages, so
 * crawlers never see the home page's head on those URLs.
 */

import type { RouteSeo } from './publicRoutes.js';
import { SOCIAL_PROFILES } from '../../shared/config/company.js';
import { withServiceArea } from '../../shared/config/itemSeo.js';
import { DIVISION_SITE_BRANDING, DIVISION_SITE_IDS, getCanonicalPublicUrl, getDivisionSiteForHost } from '../../shared/config/divisionSites.js';
import { SWS_BUSINESS } from '../../shared/data/swsLocalSeo.js';
import { SWS_LANDING_PAGES } from '../../shared/data/swsLandingPages.js';
import { CANONICAL_SITE_ORIGIN } from '../../shared/config/site.js';

// Official profiles as plain links, so crawlers that do not run JavaScript still find them.
const SOCIAL_LINKS_HTML = SOCIAL_PROFILES
  .map(({ label, url }) => `<a href="${escapeHtml(url)}" rel="me noopener">${escapeHtml(label)}</a>`)
  .join(' · ');

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Replace one tag; throw if the shell stops matching, so a broken template is caught.
// A function replacement keeps "$" in content (e.g. prices) from being read as a pattern.
function replaceTag(html: string, pattern: RegExp, replacement: string | ((match: string, ...groups: string[]) => string), label: string): string {
  if (!pattern.test(html)) throw new Error(`[seo] Could not find ${label} in the HTML shell.`);
  return html.replace(pattern, typeof replacement === 'string' ? () => replacement : replacement);
}

// The app shell has no canonical or og:url (see prerender-seo.ts), so add them when missing.
function upsertTag(html: string, pattern: RegExp, tag: string): string {
  if (pattern.test(html)) return html.replace(pattern, () => tag);
  return replaceTag(html, /<meta name="description" content="[^"]*" \/>/, (match) => `${match}\n    ${tag}`, 'meta description');
}

/** Absolute URL for a site path ("/assets/x.jpg") or an already absolute image URL. */
const absoluteUrl = (value: string, origin: string) => (/^https?:\/\//i.test(value) ? value : `${origin}${value}`);

export function renderSeoHtml(baseHtml: string, route: RouteSeo, origin: string): string {
  const hostDivision = getDivisionSiteForHost(new URL(origin).hostname);
  const divisionId = hostDivision || DIVISION_SITE_IDS.find((id) => route.path === `/${id}` || route.path.startsWith(`/${id}/`));
  const divisionRoutePrefix = divisionId ? `/${divisionId}` : '';
  const canonicalPath = divisionRoutePrefix && (route.path === divisionRoutePrefix || route.path.startsWith(`${divisionRoutePrefix}/`))
    ? route.path.slice(divisionRoutePrefix.length) || '/'
    : route.path;
  const canonicalOrigin = divisionId ? DIVISION_SITE_BRANDING[divisionId].domain : origin;
  const swsSiteNav = [
    ['Home', '/'],
    ['Services', '/services'],
    ['Event Rentals', '/rentals'],
    ['Gallery', '/gallery'],
    ['Reviews', '/reviews'],
    ['About SWS', '/about'],
    ['FAQ', '/faq'],
    ['Contact', '/contact'],
    ['Privacy Policy', '/privacy-policy'],
    ['Terms and Conditions', '/terms-and-conditions'],
  ].map(([label, path]) => `<a href="${escapeHtml(`${canonicalOrigin}${path === '/' ? '' : path}`)}">${label}</a>`).join(' · ');
  const swsSocialLinks = SWS_BUSINESS.sameAs.map((url) => {
    const host = new URL(url).hostname;
    const label = host.includes('maps') ? 'Google Maps'
      : host.includes('facebook') ? 'Facebook'
        : host.includes('instagram') ? 'Instagram'
          : host.includes('youtube') ? 'YouTube'
            : host.includes('tiktok') ? 'TikTok'
              : 'SWS Event Management';
    return `<a href="${escapeHtml(url)}" rel="me noopener">${label}</a>`;
  }).join(' · ');
  const url = escapeHtml(getCanonicalPublicUrl(canonicalPath, canonicalOrigin));
  const canonicalPageUrl = getCanonicalPublicUrl(canonicalPath, canonicalOrigin);
  const title = escapeHtml(route.title);
  const description = escapeHtml(route.preserveDescription ? route.description : withServiceArea(route.description));
  let html = baseHtml;
  if (divisionId) {
    const divisionFavicon = escapeHtml(DIVISION_SITE_BRANDING[divisionId].faviconPath);
    html = html.replace(/(rel="(?:icon|shortcut icon|apple-touch-icon)"[^>]*href=")[^"]+("[^>]*\/>)/g, `$1${divisionFavicon}$2`);
    html = replaceTag(
      html,
      /<meta name="author" content="[^"]*" \/>/,
      `<meta name="author" content="${escapeHtml(DIVISION_SITE_BRANDING[divisionId].name)}" />`,
      'author'
    );
    html = html.replace(
      /(<link rel="alternate" hreflang="(?:en-LK|x-default)" href=")[^"]+(" \/>)/g,
      `$1${url}$2`,
    );
    if (divisionId === 'sws') {
      html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '');
    }
  }
  html = replaceTag(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`, '<title>');
  html = replaceTag(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`, 'meta description');
  html = upsertTag(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
  html = replaceTag(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`, 'og:title');
  if (route.siteName || divisionId) {
    html = replaceTag(
      html,
      /<meta property="og:site_name" content="[^"]*" \/>/,
      `<meta property="og:site_name" content="${escapeHtml(route.siteName || (divisionId ? DIVISION_SITE_BRANDING[divisionId].name : ''))}" />`,
      'og:site_name'
    );
  }
  html = replaceTag(html, /<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${title}" />`, 'og:image:alt');
  html = replaceTag(html, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${description}" />`, 'og:description');
  html = upsertTag(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
  if (divisionId) {
    const websiteSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${canonicalOrigin}/#website`,
      url: `${canonicalOrigin}/`,
      name: DIVISION_SITE_BRANDING[divisionId].name,
      alternateName: divisionId === 'sws'
        ? ['SWS Events']
        : [DIVISION_SITE_BRANDING[divisionId].legalName],
      publisher: {
        '@id': `${divisionId === 'sws' ? canonicalOrigin : CANONICAL_SITE_ORIGIN}/#organization`,
      },
      inLanguage: 'en-LK',
    };
    const graph = divisionId === 'sws'
      ? [
          websiteSchema,
          {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            '@id': `${canonicalOrigin}/#organization`,
            name: SWS_BUSINESS.name,
            alternateName: ['SWS Events'],
            url: canonicalOrigin,
            logo: `${canonicalOrigin}/assets/images/sws_logo.jpeg`,
            description: DIVISION_SITE_BRANDING.sws.description,
            telephone: SWS_BUSINESS.phoneInternational,
            sameAs: [...SWS_BUSINESS.sameAs],
            parentOrganization: { '@id': `${CANONICAL_SITE_ORIGIN}/#organization` },
            department: [
              { '@id': `${SWS_BUSINESS.url}#trincomalee` },
              { '@id': `${SWS_BUSINESS.url}#colombo` },
            ],
          },
        ]
      : [websiteSchema];
    const websiteScript = `    <script id="mahdev-json-ld" type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    }).replace(/</g, '\\u003c')}</script>`;
    html = replaceTag(html, /<\/head>/, `${websiteScript}\n  </head>`, '</head>');
  }
  html = replaceTag(html, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${title}" />`, 'twitter:title');
  html = replaceTag(html, /<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${description}" />`, 'twitter:description');
  if (route.ogImage) {
    const image = escapeHtml(absoluteUrl(route.ogImage, canonicalOrigin));
    html = replaceTag(html, /<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${image}" />`, 'og:image');
    html = replaceTag(html, /<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${image}" />`, 'twitter:image');
  } else if (divisionId === 'sws') {
    const image = `${canonicalOrigin}/assets/og/og-sws.jpg`;
    html = replaceTag(html, /<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${escapeHtml(image)}" />`, 'og:image');
    html = replaceTag(html, /<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${escapeHtml(image)}" />`, 'twitter:image');
  }
  // Route-specific crawlable copy inside the (visually hidden) fallback block.
  const subheadings = (route.subheadings ?? []).map((heading) => `\n        <h2>${escapeHtml(heading)}</h2>`).join('');
  const articleImage = route.articleContent?.length && route.ogImage
    ? `\n        <img src="${escapeHtml(absoluteUrl(route.ogImage, canonicalOrigin))}" alt="${escapeHtml(route.heading)}" />`
    : '';
  const articleContent = (route.articleContent ?? []).map(({ heading: sectionHeading, text, imageUrl }) =>
    `${sectionHeading ? `\n        <h2>${escapeHtml(sectionHeading)}</h2>` : ''}${text ? `\n        <p>${escapeHtml(text)}</p>` : ''}${imageUrl ? `\n        <img src="${escapeHtml(absoluteUrl(imageUrl, canonicalOrigin))}" alt="${escapeHtml(sectionHeading || route.heading)}" />` : ''}`
  ).join('');
  const swsLandingNav = route.path === '/sws'
    ? `<nav aria-label="SWS event service pages">${SWS_LANDING_PAGES.map(({ slug, heading }) => `<a href="${escapeHtml(getCanonicalPublicUrl(`/${slug}`, canonicalOrigin))}">${escapeHtml(heading)}</a>`).join(' · ')}</nav>`
    : '';
  const siteNavigation = divisionId === 'sws'
    ? `<nav aria-label="SWS Event Management">${swsSiteNav}</nav>\n        ${swsLandingNav}\n        <p>Follow SWS Event Management: ${swsSocialLinks}</p>\n        <p>SWS Event Management — A division of MAHDEV (Pvt) Ltd.</p>`
    : `<nav aria-label="Mahdev sites"><a href="/">Mahdev home</a> · <a href="/sws">SWS Event Management</a> · <a href="/u1">U1 Studio</a> · <a href="/it">Mahdev IT</a> · <a href="/travels">Mahdev Travels</a> · <a href="/mart">Mahdev Mart</a> · <a href="/services">Services</a> · <a href="/portfolio">Portfolio</a> · <a href="/about">About</a> · <a href="/contact">Contact</a> · <a href="/faq">FAQs</a></nav>\n        <p>Follow Mahdev: ${SOCIAL_LINKS_HTML}</p>`;
  html = replaceTag(
    html,
    /(<main id="seo-fallback"[^>]*>)[\s\S]*?(<\/main>)/,
    (_match, open, close) => `${open}\n        <h1>${escapeHtml(route.heading)}</h1>\n        <p>${escapeHtml(route.intro)}</p>${subheadings}${articleImage}${articleContent}\n        ${siteNavigation}\n      ${close}`,
    'seo-fallback block'
  );
  if (route.structuredData?.length) {
    // JSON-LD is data, not script code: escape "<" so content can never close the tag.
    const pageStructuredData = divisionId === 'sws'
      ? route.structuredData.map((schema) => schema['@type'] === 'BreadcrumbList'
        ? {
            ...schema,
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: SWS_BUSINESS.name, item: `${canonicalOrigin}/` },
              ...(canonicalPath === '/'
                ? []
                : [{ '@type': 'ListItem', position: 2, name: route.heading, item: canonicalPageUrl }]),
            ],
          }
        : schema)
      : route.structuredData;
    const pageData = JSON.stringify(pageStructuredData).replace(/</g, '\\u003c');
    const pageScript = `    <script id="mahdev-page-json-ld" data-canonical="${url}" type="application/ld+json">${pageData}</script>`;
    html = replaceTag(html, /<\/head>/, `${pageScript}\n  </head>`, '</head>');
  }
  return html;
}
