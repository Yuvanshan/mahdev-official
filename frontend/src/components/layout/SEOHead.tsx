import React, { useEffect, useState } from 'react';
import { SEOMetaData } from '../../types';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { db } from '../../lib/firebase';
import { doc, getDoc } from '../../lib/tursoFirestore';
import {
  CANONICAL_SITE_ORIGIN,
  HOME_DESCRIPTION,
  HOME_TITLE,
  ORGANIZATION_LEGAL_NAME,
  SITE_ALTERNATE_NAMES,
  SITE_NAME,
} from '../../config/site';
import { ADMIN_PORTAL_PATH } from '../../config/adminRoutes';
import { getPageTitle } from '../../config/pageTitles';
import { withServiceArea } from '../../config/itemSeo';
import { DIVISION_SITE_BRANDING, getDivisionSiteForHost } from '../../config/divisionSites';
import { getDivisionFavicon, setFavicon } from '../../utils/divisionFavicon';
import { getSwsGalleryCategory } from '../../../../shared/data/swsGalleryCategories';
import { SWS_BUSINESS } from '../../../../shared/data/swsLocalSeo';

const SEO_CACHE_KEY = 'mahdev_cached_seo_configs';
const SEO_ORIGIN = CANONICAL_SITE_ORIGIN;
const IS_PRODUCTION_DEPLOYMENT = import.meta.env.VITE_SITE_DEPLOYMENT_ENV === 'production';

type SeoConfig = {
  route: string;
  title: string;
  description: string;
  keywords?: string | string[];
  ogImage: string;
  canonicalUrl: string;
  allowIndexing?: boolean;
};

function readCachedSeoConfigs(): SeoConfig[] | null {
  try {
    const cached = localStorage.getItem(SEO_CACHE_KEY);
    if (!cached) return null;
    const parsed: unknown = JSON.parse(cached);
    return Array.isArray(parsed) ? parsed as SeoConfig[] : null;
  } catch {
    return null;
  }
}

export const SEOHead: React.FC<SEOMetaData> = ({
  title,
  description,
  canonicalUrl,
  ogTitle,
  ogDescription,
  ogType = 'website',
  ogImage,
  structuredData,
  keywords = [],
  noIndex = false,
}) => {
  const { siteSettings, companySettings } = useFirestoreDataContext();
  const [seoVersion, setSeoVersion] = useState(0);
  const [seoConfigs, setSeoConfigs] = useState<SeoConfig[]>(() => readCachedSeoConfigs() || []);
  const [locationVersion, setLocationVersion] = useState(0);

  useEffect(() => {
    const handleNavigation = () => setLocationVersion((version) => version + 1);
    window.addEventListener('popstate', handleNavigation);
    window.addEventListener('hashchange', handleNavigation);
    return () => {
      window.removeEventListener('popstate', handleNavigation);
      window.removeEventListener('hashchange', handleNavigation);
    };
  }, []);

  useEffect(() => {
    const handleUpdate = () => setSeoVersion((v) => v + 1);
    window.addEventListener('mahdev_seo_updated', handleUpdate);

    let bc: BroadcastChannel | null = null;
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        bc = new BroadcastChannel('mahdev_realtime_settings_channel');
        bc.addEventListener('message', (e) => {
          if (e.data?.type === 'seo') handleUpdate();
        });
      } catch {}
    }

    return () => {
      window.removeEventListener('mahdev_seo_updated', handleUpdate);
      if (bc) bc.close();
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (seoVersion === 0) {
      const cachedConfigs = readCachedSeoConfigs();
      if (cachedConfigs) {
        setSeoConfigs(cachedConfigs);
        return () => {
          active = false;
        };
      }
    }
    getDoc(doc(db, 'settings', 'seo'))
      .then((snapshot) => {
        if (!active) return;
        const snapshotData = snapshot.data() ?? {};
        const configs = snapshot.exists() ? snapshotData.configs ?? [] : [];
        if (!Array.isArray(configs)) return;
        setSeoConfigs(configs);
        try {
          localStorage.setItem(SEO_CACHE_KEY, JSON.stringify(configs));
        } catch (error) {
          console.warn('[SEOHead] Could not persist SEO settings cache:', error);
        }
      })
      .catch((error) => {
        console.error('[SEOHead] Could not load SEO overrides from the database:', error);
      });
    return () => {
      active = false;
    };
  }, [seoVersion]);

  useEffect(() => {
    // 1. Dynamic Favicon synchronization from Firestore
    const favicon = getDivisionFavicon(window.location)
      || siteSettings?.faviconUrl || companySettings?.faviconUrl || '/favicon.png';
    if (favicon.trim()) setFavicon(favicon);

    // 2. Dynamic Title
    let sanitizedTitle = title;
    if (
      sanitizedTitle.toLowerCase().includes('corporate eco') ||
      sanitizedTitle.toLowerCase().includes('corporate ecosystem')
    ) {
      sanitizedTitle = HOME_TITLE;
    }

    // Titles that already name Mahdev (e.g. "SWS Event Management – ... | Mahdev (Pvt) Ltd",
    // "Mahdev Travels – ...") are used as-is, so the brand is never repeated.
    // Fixed pages use the shared title ("About Us - Mahdev (Pvt) Ltd") whatever the view passes.
    // A single item shown on a fixed page's URL (canonical "/gallery?id=…") is its own page:
    // it keeps its own title and is not overridden by the fixed page's SEO settings.
    const hostDivision = getDivisionSiteForHost(window.location.hostname);
    const currentPath = window.location.pathname || '/';
    // A division host owns every URL on it, so /u1 on the SWS host is still SWS.
    const pathDivision = (hostDivision || currentPath.match(/^\/(sws|u1|it|travels|mart)(?:\/|$)/)?.[1]) as keyof typeof DIVISION_SITE_BRANDING | undefined;
    const isItemUrl = Boolean(canonicalUrl && new URL(canonicalUrl, window.location.origin).search);
    const routeTitle = isItemUrl || pathDivision ? null : getPageTitle(currentPath);
    const dynamicFullTitle = routeTitle
      ?? (pathDivision === 'sws'
        ? (sanitizedTitle.toLowerCase().includes('sws event management') ? sanitizedTitle : `${sanitizedTitle} | SWS Event Management`)
        : /mahdev/i.test(sanitizedTitle) ? sanitizedTitle : `${sanitizedTitle} - ${SITE_NAME}`);
    document.title = dynamicFullTitle;

    // Check if there is an admin-configured SEO override in CMS
    let effectiveTitle = dynamicFullTitle;
    let effectiveDesc = description || siteSettings?.metaDescription || companySettings?.description || HOME_DESCRIPTION;
    let effectiveOgTitle = ogTitle || dynamicFullTitle;
    let effectiveOgDesc = ogDescription || effectiveDesc;
    let effectiveCanonical = canonicalUrl;
    let preserveDescription = false;
    // 1200x630 share images (Facebook/WhatsApp/X): division pages use their own,
    // others the admin-configured image or the default. Must be absolute URLs.
    const activeSiteOrigin = pathDivision ? DIVISION_SITE_BRANDING[pathDivision].domain : SEO_ORIGIN;
    const divisionShareImage = pathDivision === 'sws'
      ? '/assets/og/og-sws.jpg'
      : pathDivision === 'u1' ? '/assets/og/og-u1.jpg' : '';
    const shareImage = divisionShareImage || siteSettings?.ogImageUrl || '/assets/og/og-default.jpg';
    let effectiveOgImage = shareImage.startsWith('/') ? `${activeSiteOrigin}${shareImage}` : shareImage;
    let effectiveKeywords = keywords;
    const matched = isItemUrl ? undefined : seoConfigs.find(
      (config) => config.route === currentPath ||
        (config.canonicalUrl && canonicalUrl && config.canonicalUrl.includes(currentPath))
    );

    if (matched && pathDivision !== 'sws') {
      if (matched.title) effectiveTitle = matched.title;
      if (matched.description) effectiveDesc = matched.description;
      if (matched.ogImage) effectiveOgImage = matched.ogImage;
      if (matched.canonicalUrl) effectiveCanonical = matched.canonicalUrl;
      // Admin "allow indexing" toggles are ignored on purpose: every public page stays indexable.
      if (matched.keywords) {
        effectiveKeywords = Array.isArray(matched.keywords)
          ? matched.keywords
          : matched.keywords.split(',').map((keyword) => keyword.trim()).filter(Boolean);
      }
      if (!ogTitle && matched.title) effectiveOgTitle = matched.title;
      if (!ogDescription && matched.description) effectiveOgDesc = matched.description;
    }

    if (pathDivision === 'sws' && /^\/(?:sws\/)?gallery(?:\/|$)/i.test(currentPath)) {
      const pathCategory = currentPath.match(/^\/(?:sws\/)?gallery\/([^/]+)\/?$/i)?.[1] || '';
      const queryCategory = new URLSearchParams(window.location.search).get('category') || '';
      const category = getSwsGalleryCategory(pathCategory || queryCategory);
      if (category) {
        preserveDescription = true;
        effectiveTitle = category.title;
        effectiveDesc = category.description;
        effectiveOgTitle = category.title;
        effectiveOgDesc = category.description;
        effectiveOgImage = `${activeSiteOrigin}${category.image}`;
        const canonicalPath = pathCategory
          ? `/gallery/${category.slug}`
          : `/gallery?category=${encodeURIComponent(category.category.toLowerCase())}`;
        effectiveCanonical = `${activeSiteOrigin}${canonicalPath}`;
      }
    }

    if (currentPath === '/' && !pathDivision) {
      effectiveTitle =
        routeTitle || HOME_TITLE;
      const requiredDescriptionTerms = ['mahdev', 'trincomalee', 'colombo'];
      if (!requiredDescriptionTerms.every((term) => effectiveDesc.toLowerCase().includes(term))) {
        effectiveDesc =
          HOME_DESCRIPTION;
      }
      effectiveOgTitle = effectiveTitle;
      effectiveOgDesc = effectiveDesc;
    }

    if (ogImage) {
      effectiveOgImage = ogImage.startsWith('/') ? `${activeSiteOrigin}${ogImage}` : ogImage;
    }

    // Every description names the Trincomalee and Colombo branches, as the prerendered HTML does.
    if (preserveDescription) {
      effectiveOgDesc = effectiveDesc;
    } else {
      effectiveDesc = withServiceArea(effectiveDesc);
      effectiveOgDesc = effectiveOgDesc ? withServiceArea(effectiveOgDesc) : effectiveDesc;
    }

    // Path plus any query the view declares (gallery items are /gallery?id=…).
    const canonicalTarget = effectiveCanonical ? new URL(effectiveCanonical, window.location.origin) : null;
    let canonicalPath = canonicalTarget ? `${canonicalTarget.pathname}${canonicalTarget.search}` : currentPath;
    if (pathDivision) {
      const divisionPrefix = `/${pathDivision}`;
      if (canonicalPath === divisionPrefix || canonicalPath.startsWith(`${divisionPrefix}/`)) {
        canonicalPath = canonicalPath.slice(divisionPrefix.length) || '/';
      }
    }
    effectiveCanonical = `${activeSiteOrigin}${canonicalPath === '/' ? '' : canonicalPath}`;
    document.title = effectiveTitle;

    const privateRoutePrefixes = [
      ADMIN_PORTAL_PATH,
      '/admin',
      '/admin-login',
      '/adminlogin',
      '/adminportal',
      '/admin-portal',
      '/account',
      '/checkout',
      '/cart',
      '/order',
      '/orders',
      '/track-order',
      '/login',
      '/register',
      '/forgot-password',
      '/auth',
      // Personal pages: design confirmation links, the bookings list, and "Book online" forms.
      '/confirm-order',
      '/bookings',
      '/book/service',
      '/book/gallery',
      '/book/product',
    ];
    const isPrivateRoute = privateRoutePrefixes.some(
      (prefix) => currentPath === prefix || currentPath.startsWith(`${prefix}/`)
    );
    const canIndexPage = IS_PRODUCTION_DEPLOYMENT && !noIndex && !isPrivateRoute;

    // Helper to safely update or create meta tags
    const setMetaTag = (attr: string, key: string, content: string) => {
      let element = document.querySelector(`meta[${attr}="${key}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, key);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };
    const ensureMetaTag = (attr: string, key: string, content: string) => {
      const alreadyPresent = Array.from(document.querySelectorAll(`meta[${attr}="${key}"]`))
        .some((element) => element.getAttribute('content') === content);
      if (alreadyPresent) return;
      const element = document.createElement('meta');
      element.setAttribute(attr, key);
      element.setAttribute('content', content);
      document.head.appendChild(element);
    };

    // Only production deployments may be indexed; Vercel preview and local builds remain noindex.
    setMetaTag(
      'name',
      'robots',
      canIndexPage
        ? 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
        : 'noindex, nofollow'
    );
    setMetaTag(
      'name',
      'googlebot',
      canIndexPage
        ? 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
        : 'noindex, nofollow'
    );

    setMetaTag('name', 'description', effectiveDesc);
    // shortcut: meta keywords are ignored by Google and Bing and flagged by SEO checkers, so none is published; the admin keywords field is now unused.
    document.querySelector('meta[name="keywords"]')?.remove();
    const googleVerification = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION;
    const bingVerification = import.meta.env.VITE_BING_SITE_VERIFICATION;
    if (googleVerification) ensureMetaTag('name', 'google-site-verification', googleVerification);
    if (bingVerification) setMetaTag('name', 'msvalidate.01', bingVerification);
    setMetaTag('property', 'og:title', effectiveOgTitle);
    setMetaTag('property', 'og:description', effectiveOgDesc);
    setMetaTag('property', 'og:image', effectiveOgImage);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:url', effectiveCanonical);
    // Fixed (not admin-editable) so Google sees one consistent site name.
    const socialSiteName = pathDivision ? DIVISION_SITE_BRANDING[pathDivision].name : SITE_NAME;
    setMetaTag('property', 'og:site_name', socialSiteName);
    setMetaTag('property', 'og:locale', 'en_LK');
    setMetaTag('property', 'og:image:alt', effectiveOgTitle);
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', effectiveOgTitle);
    setMetaTag('name', 'twitter:description', effectiveOgDesc);
    setMetaTag('name', 'twitter:image', effectiveOgImage);

    // Canonical link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', effectiveCanonical);

    for (const language of ['en-LK', 'x-default']) {
      let alternateLink = document.querySelector(`link[rel="alternate"][hreflang="${language}"]`);
      if (!alternateLink) {
        alternateLink = document.createElement('link');
        alternateLink.setAttribute('rel', 'alternate');
        alternateLink.setAttribute('hreflang', language);
        document.head.appendChild(alternateLink);
      }
      alternateLink.setAttribute('href', effectiveCanonical);
    }

    // Structured Data (JSON-LD)
    const structuredDataId = 'mahdev-json-ld';
    let scriptTag = document.getElementById(structuredDataId) as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = structuredDataId;
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }

    const organizationSchema = pathDivision === 'sws'
      ? {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          '@id': `${activeSiteOrigin}/#organization`,
          name: SWS_BUSINESS.name,
          alternateName: ['SWS Events'],
          url: activeSiteOrigin,
          logo: `${activeSiteOrigin}/assets/images/sws_logo.jpeg`,
          description: DIVISION_SITE_BRANDING.sws.description,
          telephone: SWS_BUSINESS.phoneInternational,
          sameAs: [...SWS_BUSINESS.sameAs],
          parentOrganization: { '@id': `${SEO_ORIGIN}/#organization` },
          department: [
            { '@id': `${SWS_BUSINESS.url}#trincomalee` },
            { '@id': `${SWS_BUSINESS.url}#colombo` },
          ],
        }
      : {
      '@context': 'https://schema.org',
      // Same type as the static Organization data in index.html (same @id).
      '@type': 'Organization',
      '@id': `${SEO_ORIGIN}/#organization`,
      // Must match the static Organization data in index.html (same @id).
      name: ORGANIZATION_LEGAL_NAME,
      alternateName: [SITE_NAME, ...SITE_ALTERNATE_NAMES.filter((name) => name !== ORGANIZATION_LEGAL_NAME)],
      url: SEO_ORIGIN,
      // Schema needs an absolute http(s) logo URL (not a relative path or inline data).
      logo: [siteSettings?.logoUrl, companySettings?.logoUrl]
        .map((url) => (typeof url === 'string' && url.startsWith('/') ? `${SEO_ORIGIN}${url}` : url))
        .find((url) => typeof url === 'string' && /^https?:\/\//.test(url)) || `${SEO_ORIGIN}/logo.png`,
      description: siteSettings?.metaDescription || companySettings?.description || 'Mahdev Pvt Ltd – Creating. Capturing. Innovating. Multi-division enterprise group.',
      email: companySettings?.email || 'info.mahdev.lk@gmail.com',
      telephone: [companySettings?.primaryPhone || '075 092 8078', companySettings?.secondaryPhone || '076 898 8970'].filter(Boolean),
      sameAs: [
        companySettings?.socials?.linkedin,
        companySettings?.socials?.facebook,
        companySettings?.socials?.instagram,
        companySettings?.socials?.youtube,
        companySettings?.socials?.tiktok,
        companySettings?.socials?.whatsapp,
      ].filter(Boolean),
      address: [
        {
          '@type': 'PostalAddress',
          streetAddress: companySettings?.offices?.colombo?.address || '41/22, Pickerings Road, Kotahena, Colombo 13',
          addressLocality: companySettings?.offices?.colombo?.city || 'Colombo',
          addressRegion: 'Western Province',
          addressCountry: 'LK',
        },
        {
          '@type': 'PostalAddress',
          streetAddress: companySettings?.offices?.trincomalee?.address || 'No 95/15, Iluppaikkulam, Kanniya Road, Trincomalee 31006',
          addressLocality: companySettings?.offices?.trincomalee?.city || 'Trincomalee',
          addressRegion: 'Eastern Province',
          addressCountry: 'LK',
        },
      ],
    };

    const websiteSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${activeSiteOrigin}/#website`,
      url: `${activeSiteOrigin}/`,
      name: pathDivision ? DIVISION_SITE_BRANDING[pathDivision].name : SITE_NAME,
      alternateName: pathDivision ? [DIVISION_SITE_BRANDING[pathDivision].legalName] : SITE_ALTERNATE_NAMES,
      publisher: {
        '@id': `${pathDivision === 'sws' ? activeSiteOrigin : SEO_ORIGIN}/#organization`,
      },
      inLanguage: 'en-LK',
    };

    scriptTag.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [organizationSchema, websiteSchema],
    });

    const pageSchemaId = 'mahdev-page-json-ld';
    const pageSchema = document.getElementById(pageSchemaId) as HTMLScriptElement | null;
    if (structuredData) {
      const pageSchemaScript = pageSchema || document.createElement('script');
      pageSchemaScript.id = pageSchemaId;
      pageSchemaScript.type = 'application/ld+json';
      pageSchemaScript.textContent = JSON.stringify(structuredData);
      pageSchemaScript.setAttribute('data-canonical', effectiveCanonical);
      if (!pageSchema) document.head.appendChild(pageSchemaScript);
    } else if (pageSchema?.getAttribute('data-canonical') !== effectiveCanonical) {
      pageSchema?.remove();
    }
  }, [title, description, canonicalUrl, ogTitle, ogDescription, ogType, ogImage, structuredData, keywords, noIndex, siteSettings, companySettings, seoConfigs, locationVersion]);

  return null;
};
