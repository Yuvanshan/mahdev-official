import { CANONICAL_SITE_ORIGIN } from './site.js';

export const DIVISION_SITE_IDS = ['sws', 'u1', 'it', 'travels', 'mart'] as const;
export type DivisionSiteId = (typeof DIVISION_SITE_IDS)[number];

export interface DivisionSiteIdentity {
  id: DivisionSiteId;
  name: string;
  shortName: string;
  legalName: string;
  logoPath: string;
  faviconPath: string;
  domain: string;
  description: string;
  privacyPath: string;
  termsPath: string;
}

const configuredOrigin = (key: string, fallback: string) => {
  const viteValue = typeof import.meta !== 'undefined'
    ? (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env?.[key]
    : undefined;
  const runtimeValue = typeof process !== 'undefined' ? process.env[key] : undefined;
  const value = viteValue || runtimeValue;
  return (value || fallback).replace(/\/$/, '');
};

export const DIVISION_SITE_BRANDING: Record<DivisionSiteId, DivisionSiteIdentity> = {
  sws: {
    id: 'sws', name: 'SWS Event Management', shortName: 'SWS Events', legalName: 'SWS Event Management — A division of MAHDEV (Pvt) Ltd.',
    logoPath: '/assets/images/sws_logo.jpeg', faviconPath: '/assets/images/sws_favicon.png',
    domain: configuredOrigin('VITE_SWS_SITE_URL', 'https://sws-events.mahdev.lk'),
    description: 'Event planning, wedding decor, stage design and event production in Sri Lanka.', privacyPath: '/privacy-policy', termsPath: '/terms-and-conditions',
  },
  u1: {
    id: 'u1', name: 'U1 Studio', shortName: 'U1 Studio', legalName: 'U1 Studio by Mahdev Pvt Ltd',
    logoPath: '/assets/images/u1_logo.jpeg', faviconPath: '/assets/images/u1_logo.jpeg',
    domain: configuredOrigin('VITE_U1_SITE_URL', 'https://studio-u1.mahdev.lk'),
    description: 'Wedding photography, cinema and studio portraits in Sri Lanka.', privacyPath: '/privacy-policy', termsPath: '/terms-and-conditions',
  },
  it: {
    id: 'it', name: 'Mahdev IT Solutions', shortName: 'Mahdev IT', legalName: 'Mahdev IT Solutions by Mahdev Pvt Ltd',
    logoPath: '/assets/images/it_logo.svg', faviconPath: '/assets/images/it_logo.svg',
    domain: configuredOrigin('VITE_IT_SITE_URL', 'https://it.mahdev.lk'),
    description: 'Web, software, cloud and digital product services by Mahdev IT Solutions.', privacyPath: '/privacy-policy', termsPath: '/terms-and-conditions',
  },
  travels: {
    id: 'travels', name: 'Mahdev Travels', shortName: 'Mahdev Travels', legalName: 'Mahdev Travels by Mahdev Pvt Ltd',
    logoPath: '/assets/images/travels_logo.svg', faviconPath: '/assets/images/travels_logo.svg',
    domain: configuredOrigin('VITE_TRAVELS_SITE_URL', 'https://travels.mahdev.lk'),
    description: 'Mahdev Travels is preparing curated tours, travel planning and private transfers across Sri Lanka. Contact us for launch updates.', privacyPath: '/privacy-policy', termsPath: '/terms-and-conditions',
  },
  mart: {
    id: 'mart', name: 'Mahdev Online Mart', shortName: 'Mahdev Mart', legalName: 'Mahdev Online Mart by Mahdev Pvt Ltd',
    logoPath: '/assets/images/mart_logo.svg', faviconPath: '/assets/images/mart_logo.svg',
    domain: configuredOrigin('VITE_MART_SITE_URL', 'https://mart.mahdev.lk'),
    description: 'Event and home decor, lighting and creator technology with delivery across Sri Lanka.', privacyPath: '/privacy-policy', termsPath: '/terms-and-conditions',
  },
};

export function getDivisionSiteUrl(id: DivisionSiteId, path = '/') {
  const route = path.startsWith('/') ? path : `/${path}`;
  return `${DIVISION_SITE_BRANDING[id].domain}${route === '/' ? '' : route}`;
}

export function getDivisionSiteForHost(hostname: string): DivisionSiteId | undefined {
  const host = hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'sws-events.mahdev.lk') return 'sws';
  const configured = DIVISION_SITE_IDS.find((id) =>
    new URL(DIVISION_SITE_BRANDING[id].domain).hostname.toLowerCase().replace(/^www\./, '') === host
  );
  if (configured) return configured;
  if (/^sws[-a-z0-9]*\.vercel\.app$/.test(host)) return 'sws';
  if (/^u1[-a-z0-9]*\.vercel\.app$/.test(host)) return 'u1';
  if (/^(mahdev-)?it[-a-z0-9]*\.vercel\.app$/.test(host)) return 'it';
  if (/^(mahdev-)?travels?[-a-z0-9]*\.vercel\.app$/.test(host)) return 'travels';
  if (/^(mahdev-)?mart[-a-z0-9]*\.vercel\.app$/.test(host)) return 'mart';
  return undefined;
}

export function getDivisionSiteHref(id: string) {
  return id in DIVISION_SITE_BRANDING ? getDivisionSiteUrl(id as DivisionSiteId) : '/';
}

export function getCanonicalPublicUrl(path: string, origin = CANONICAL_SITE_ORIGIN) {
  return `${origin}${path === '/' ? '' : path}`;
}
