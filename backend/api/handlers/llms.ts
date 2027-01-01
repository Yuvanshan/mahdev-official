import type { IncomingMessage, ServerResponse } from 'node:http';
import { getDivisionSiteUrl, getDivisionSiteForHost } from '../../../shared/config/divisionSites.js';
import { SWS_BUSINESS, SWS_FAQS, SWS_SERVICE_AREA_SUMMARY, SWS_SERVICE_HIGHLIGHTS } from '../../../shared/data/swsLocalSeo.js';
import { SWS_LANDING_PAGES } from '../../../shared/data/swsLandingPages.js';
import { SWS_GALLERY_CATEGORIES } from '../../../shared/data/swsGalleryCategories.js';
import { getRequestSiteOrigin } from '../../seo/requestOrigin.js';

function swsLlms(origin: string): string {
  const pages = [
    ['Home', '/'],
    ['Services', '/services'],
    ['Gallery and project examples', '/gallery'],
    ['Blog', '/blog'],
    ['Reviews', '/reviews'],
    ['About SWS', '/about'],
    ['FAQ', '/faq'],
    ['Event Rentals', '/rentals'],
    ['Contact', '/contact'],
    ['Privacy Policy', '/privacy-policy'],
    ['Terms and Conditions', '/terms-and-conditions'],
  ] as const;
  const lines = [
    '# SWS Event Management',
    '',
    '> SWS Event Management is an event decoration and planning division of MAHDEV (Pvt) Ltd.',
    '',
    '## Business facts',
    '',
    `- Website: ${origin}`,
    `- Phone / WhatsApp: ${SWS_BUSINESS.phoneDisplay}`,
    `- WhatsApp: ${SWS_BUSINESS.whatsappUrl}`,
    `- Trincomalee address: ${SWS_BUSINESS.trincomalee.full}`,
    `- Colombo address: ${SWS_BUSINESS.colombo.full}`,
    `- Service area: ${SWS_SERVICE_AREA_SUMMARY}`,
    '',
    '## Public pages',
    '',
    ...pages.map(([label, path]) => `- [${label}](${origin}${path === '/' ? '' : path})`),
    ...SWS_LANDING_PAGES.map((page) => `- [${page.heading}](${origin}/${page.slug}): ${page.description}`),
    '',
    '## Gallery categories',
    '',
    ...SWS_GALLERY_CATEGORIES.map(({ category }) =>
      `- [${category}](${origin}/gallery?category=${encodeURIComponent(category.toLowerCase())})`),
    '',
    '## Services',
    '',
    ...SWS_SERVICE_HIGHLIGHTS.map(({ heading, body }) => `- **${heading}:** ${body}`),
    '',
    '## Frequently asked questions',
    '',
    ...SWS_FAQS.flatMap(({ question, answer }) => [`### ${question}`, '', answer, '']),
    '## Business relationship',
    '',
    'SWS Event Management is not a separate registered company; it operates as a division of MAHDEV (Pvt) Ltd.',
    '',
  ];
  return lines.join('\n');
}

function corporateLlms(origin: string): string {
  return [
    '# MAHDEV (Pvt) Ltd',
    '',
    '> Sri Lankan parent company operating specialist business divisions.',
    '',
    '## Public websites',
    '',
    `- [MAHDEV (Pvt) Ltd](${origin}/)`,
    `- [SWS Event Management](${getDivisionSiteUrl('sws')}): Event decoration and planning; a division of MAHDEV (Pvt) Ltd.`,
    `- [U1 Studio](${getDivisionSiteUrl('u1')})`,
    `- [Mahdev IT Solutions](${getDivisionSiteUrl('it')})`,
    `- [Mahdev Travels](${getDivisionSiteUrl('travels')})`,
    `- [Mahdev Online Mart](${getDivisionSiteUrl('mart')})`,
    '',
  ].join('\n');
}

export default function llmsHandler(req: IncomingMessage, res: ServerResponse): void {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET, HEAD');
    res.end('Method not allowed');
    return;
  }

  const origin = getRequestSiteOrigin(req);
  const isSws = getDivisionSiteForHost(new URL(origin).hostname) === 'sws';
  const body = isSws ? swsLlms(origin) : corporateLlms(origin);
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  res.end(req.method === 'HEAD' ? undefined : body);
}
