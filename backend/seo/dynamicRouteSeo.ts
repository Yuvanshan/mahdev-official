/**
 * Page head for the single service, product, project and gallery URLs listed in
 * the sitemap (/services/x, /products/x, /projects/x, /gallery/title-id, older /gallery?id=x). The page
 * shell writes it into the HTML so each URL reaches Google with its own title,
 * description and canonical URL instead of the home page's.
 */

import { initializeTursoDatabase, listTursoDocuments, type TursoDocument } from '../db/tursoDatabase.js';
import { gallerySeo, gallerySlugMatchesId, productSeo, projectSeo, serviceSeo, withServiceArea, type ItemSeo } from '../../shared/config/itemSeo.js';
import { CANONICAL_SITE_ORIGIN, SITE_NAME } from '../../shared/config/site.js';
import { BRANCH_CONTENT_LOCATIONS, getRecordImageAlt } from '../../shared/config/imageAlt.js';
import { SWS_BUSINESS } from '../../shared/data/swsLocalSeo.js';
import { getSwsGalleryCategory } from '../../shared/data/swsGalleryCategories.js';
import type { DivisionSiteId } from '../../shared/config/divisionSites.js';
import type { RouteSeo } from './publicRoutes.js';

// Records change rarely (admin edits); the page responses are also cached by the CDN.
const CACHE_MS = 10 * 60_000;
const MAX_ROWS = 1000;
const cache = new Map<string, { documents: TursoDocument[]; loadedAt: number }>();

// Collections are cached briefly per instance; the page shell response is also CDN-cached.
async function listCollection(collection: string): Promise<TursoDocument[]> {
  const cached = cache.get(collection);
  if (cached && Date.now() - cached.loadedAt < CACHE_MS) return cached.documents;
  await initializeTursoDatabase();
  const documents = await listTursoDocuments(collection, '', [], undefined, MAX_ROWS);
  cache.set(collection, { documents, loadedAt: Date.now() });
  return documents;
}

const lower = (value: unknown) => (typeof value === 'string' ? value.trim().toLowerCase() : '');

// Same visibility rules as the sitemap (backend/api/handlers/sitemap.ts).
const isListedService = ({ data }: TursoDocument) =>
  data.isPublished !== false && data.status !== 'inactive' && data.status !== 'draft' && data.isDeleted !== true;
const isListedProduct = (document: TursoDocument) => isListedService(document) && document.data.status !== 'archived';
const isListedProject = ({ data }: TursoDocument) =>
  data.isPublished === true || data.status === 'published' || data.status === 'active';
const isListedGalleryItem = ({ data }: TursoDocument) =>
  data.isPublished !== false && !['hidden', 'inactive', 'draft', 'archived'].includes(String(data.status));
const isPublishedArticle = ({ data }: TursoDocument) =>
  data.category === 'insights' && data.isPublished === true && data.isDeleted !== true;

function isoDate(value: unknown): string | undefined {
  if (typeof value !== 'string' && typeof value !== 'number') return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
}

function absoluteImage(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim() || value.startsWith('data:')) return undefined;
  try {
    const url = new URL(value, CANONICAL_SITE_ORIGIN);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/** Finds a listed record by slug, id or SKU (case-insensitive), as the app does. */
async function findRecord(
  collection: string,
  key: string,
  isListed: (document: TursoDocument) => boolean,
): Promise<TursoDocument | undefined> {
  const wanted = key.toLowerCase();
  return (await listCollection(collection)).find((document) =>
    isListed(document) &&
    (lower(document.data.slug) === wanted || document.id.toLowerCase() === wanted || lower(document.data.sku) === wanted)
  );
}

/**
 * ImageObject JSON-LD for an item's main photo: the same keyword alt text the page
 * shows (as the name) and the page description (as the caption), so Google Images
 * can describe and attribute the photo. Skipped for videos and inline data.
 */
function imageStructuredData(
  seo: ItemSeo,
  record: Record<string, unknown>,
  credit = SITE_NAME,
  origin = CANONICAL_SITE_ORIGIN,
): Array<Record<string, unknown>> {
  const image = seo.image?.trim();
  if (!image || image.startsWith('data:') || /\.(mp4|webm|mov)(\?|$)/i.test(image)) return [];
  const contentUrl = /^https?:\/\//i.test(image) ? image : `${origin}${image.startsWith('/') ? '' : '/'}${image}`;
  return [{
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    contentUrl,
    url: contentUrl,
    name: getRecordImageAlt(record, seo.heading),
    caption: seo.description,
    representativeOfPage: true,
    // Both branch cities, so the photo is tied to Trincomalee and Colombo searches.
    contentLocation: BRANCH_CONTENT_LOCATIONS,
    creditText: credit,
    creator: { '@type': 'Organization', name: credit },
    copyrightNotice: `© ${credit}`,
  }];
}

function toRouteSeo(
  seo: ItemSeo,
  intro: string,
  record: Record<string, unknown>,
  credit = SITE_NAME,
  origin = CANONICAL_SITE_ORIGIN,
): RouteSeo {
  return {
    path: seo.path,
    title: seo.title,
    description: seo.description,
    heading: seo.heading,
    intro,
    ogImage: seo.image,
    structuredData: imageStructuredData(seo, record, credit, origin),
  };
}

/** Head for a single item URL, or null when the URL is not an item page or the item is not listed. */
const normalizeDivision = (value: unknown) =>
  typeof value === 'string' ? value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') : '';

function isSwsGalleryRecord(record: TursoDocument): boolean {
  const divisions = [record.data.division, record.data.divisionId].map(normalizeDivision);
  return divisions.some((value) => ['sws', 'sws-event-management', 'sws-events', 'div-sws'].includes(value));
}

function swsGalleryRouteSeo(record: TursoDocument): RouteSeo | null {
  const title = typeof record.data.title === 'string' ? record.data.title.trim() : '';
  if (!title) return null;
  const category = typeof record.data.category === 'string'
    ? record.data.category.trim()
    : typeof record.data.tag === 'string' ? record.data.tag.trim() : '';
  const description = [
    typeof record.data.seoDescription === 'string' ? record.data.seoDescription.trim() : '',
    typeof record.data.description === 'string' ? record.data.description.trim() : '',
    typeof record.data.caption === 'string' ? record.data.caption.trim() : '',
  ].find(Boolean) || `${title}${category ? ` — ${category}` : ''} by ${SWS_BUSINESS.name}.`;
  const galleryItemSeo = gallerySeo(record.data, record.id);
  const swsSeo: ItemSeo = {
    path: galleryItemSeo.path,
    title: `${title} | ${SWS_BUSINESS.name}`,
    description: withServiceArea(description),
    heading: title,
    image: galleryItemSeo.image,
  };
  return {
    path: swsSeo.path,
    title: swsSeo.title,
    description: swsSeo.description,
    heading: swsSeo.heading,
    intro: swsSeo.description,
    ogImage: swsSeo.image,
    structuredData: imageStructuredData(
      swsSeo,
      record.data,
      SWS_BUSINESS.name,
      new URL(SWS_BUSINESS.url).origin,
    ),
  };
}

function swsCategoryRouteSeo(categoryValue: string, canonicalPath: string): RouteSeo | null {
  const category = getSwsGalleryCategory(categoryValue);
  if (!category) return null;
  const description = category.description;
  const seo: ItemSeo = {
    path: canonicalPath,
    title: category.title,
    description,
    heading: category.title.replace(/ \| SWS Event Management$/, ''),
    image: category.image,
  };
  return {
    path: canonicalPath,
    title: seo.title,
    description: seo.description,
    heading: seo.heading,
    intro: seo.description,
    ogImage: seo.image,
    preserveDescription: true,
    structuredData: imageStructuredData(
      seo,
      {},
      SWS_BUSINESS.name,
      new URL(SWS_BUSINESS.url).origin,
    ).concat([{
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SWS_BUSINESS.name, item: SWS_BUSINESS.url },
        { '@type': 'ListItem', position: 2, name: seo.heading, item: `${SWS_BUSINESS.url}${canonicalPath}` },
      ],
    }]),
  };
}

export async function resolveDynamicRouteSeo(
  path: string,
  search: URLSearchParams,
  hostDivision?: DivisionSiteId,
): Promise<RouteSeo | null> {
  const [first = '', second = '', ...rest] = path.replace(/^\/+|\/+$/g, '').split('/');
  const segment = first.toLowerCase();
  let key = '';
  try {
    key = decodeURIComponent(second).trim();
  } catch {
    return null;
  }

  if (
    hostDivision === 'sws' &&
    (segment === 'gallery' || (segment === 'sws' && key.toLowerCase() === 'gallery'))
  ) {
    const categoryValue = segment === 'gallery'
      ? key || search.get('category')?.trim() || ''
      : search.get('category')?.trim() || '';
    if (categoryValue) {
      const category = getSwsGalleryCategory(categoryValue);
      if (category) {
        const canonicalPath = segment === 'gallery' && key
          ? `/gallery/${category.slug}`
          : `/gallery?category=${encodeURIComponent(category.category.toLowerCase())}`;
        return swsCategoryRouteSeo(category.category, canonicalPath);
      }
    }
  }

  if (hostDivision === 'sws' && !rest.length && key && (segment === 'projects' || segment === 'project')) {
    const wanted = key.toLowerCase();
    const [gallery, mediaAssets] = await Promise.all([listCollection('gallery'), listCollection('media_assets')]);
    const record = [...gallery, ...mediaAssets].find((document) =>
      isListedGalleryItem(document) &&
      isSwsGalleryRecord(document) &&
      (document.id.toLowerCase() === wanted || lower(document.data.slug) === wanted)
    );
    if (!record) return null;
    const seo = swsGalleryRouteSeo(record);
    if (!seo) return null;
    return { ...seo, path: `/projects/${encodeURIComponent(record.id)}` };
  }

  if (
    hostDivision === 'sws' &&
    !rest.length &&
    key &&
    (segment === 'services' || segment === 'service') &&
    key !== 'category'
  ) {
    const record = await findRecord('services', key, (document) =>
      isListedService(document) && isSwsGalleryRecord(document)
    );
    if (!record) return null;
    const name = typeof record.data.name === 'string' ? record.data.name.trim() : 'Event service';
    const description = [
      typeof record.data.seoDescription === 'string' ? record.data.seoDescription.trim() : '',
      typeof record.data.description === 'string' ? record.data.description.trim() : '',
    ].find(Boolean) || `${name} by ${SWS_BUSINESS.name}.`;
    const seo: ItemSeo = {
      path: `/services/${encodeURIComponent(typeof record.data.slug === 'string' ? record.data.slug : record.id)}`,
      title: `${name} | SWS Event Management`,
      description: withServiceArea(description),
      heading: name,
      image: typeof record.data.imageUrl === 'string' ? record.data.imageUrl : undefined,
    };
    const serviceUrl = new URL(seo.path, SWS_BUSINESS.url).href;
    const swsOrigin = new URL(SWS_BUSINESS.url).origin;
    return {
      ...toRouteSeo(seo, seo.description, record.data, SWS_BUSINESS.name, swsOrigin),
      structuredData: [
        ...imageStructuredData(seo, record.data, SWS_BUSINESS.name, swsOrigin),
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name,
          description: seo.description,
          url: serviceUrl,
          provider: { '@id': `${swsOrigin}/#organization` },
          areaServed: [
            { '@type': 'City', name: 'Trincomalee' },
            { '@type': 'City', name: 'Colombo' },
            { '@type': 'Country', name: 'Sri Lanka' },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: SWS_BUSINESS.name, item: swsOrigin },
            { '@type': 'ListItem', position: 2, name: 'Services', item: `${swsOrigin}/services` },
            { '@type': 'ListItem', position: 3, name, item: serviceUrl },
          ],
        },
      ],
    };
  }

  if (!rest.length && key && (segment === 'services' || segment === 'service') && key !== 'category') {
    const record = await findRecord('services', key, isListedService);
    if (!record) return null;
    const seo = serviceSeo(record.data, record.id);
    return toRouteSeo(seo, `${seo.heading} by ${SITE_NAME}.`, record.data);
  }

  if (!rest.length && key && (segment === 'products' || segment === 'product')) {
    const record = await findRecord('products', key, isListedProduct);
    if (!record) return null;
    return toRouteSeo(productSeo(record.data, record.id), 'Available from Mahdev Online Mart with island-wide delivery.', record.data);
  }

  if (!rest.length && key && ['projects', 'project', 'work', 'portfolio'].includes(segment)) {
    const record = await findRecord('portfolio', key, isListedProject);
    if (!record) return null;
    return toRouteSeo(projectSeo(record.data, record.id), `A ${SITE_NAME} project.`, record.data);
  }

  // Dedicated SWS URLs use /gallery/<title>-<id> or the legacy /sws/gallery/<title>-<id>.
  // Corporate URLs retain /sws/gallery/<title>-<id> only when the route is explicitly
  // opened there. The clean URL remains the canonical gallery address.
  if (segment === 'sws' && second === 'gallery' && rest.length === 1) {
    const galleryKey = rest[0];
    const [gallery, mediaAssets] = await Promise.all([listCollection('gallery'), listCollection('media_assets')]);
    const record = [...gallery, ...mediaAssets].find(
      (document) => isListedGalleryItem(document) && gallerySlugMatchesId(galleryKey, document.id)
    );
    if (!record) return null;
    return toRouteSeo(gallerySeo(record.data, record.id), `From the ${SWS_BUSINESS.name} gallery.`, record.data);
  }

  if (!rest.length && key && (segment === 'blog' || segment === 'insights')) {
    const record = await findRecord('pages', key, isPublishedArticle);
    if (!record) return null;
    const data = record.data;
    const slug = typeof data.slug === 'string' ? data.slug.trim() : '';
    if (!slug || slug.includes('/')) return null;
    const path = `/blog/${encodeURIComponent(slug)}`;
    const description = typeof data.metaDescription === 'string' && data.metaDescription.trim()
      ? data.metaDescription.trim()
      : typeof data.heroSubheading === 'string' && data.heroSubheading.trim()
        ? data.heroSubheading.trim()
        : String(data.content || '').replace(/[#*_`>\[\]()]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);
    const heading = typeof data.heroHeading === 'string' && data.heroHeading.trim()
      ? data.heroHeading.trim()
      : String(data.title || 'Mahdev Blog');
    const image = absoluteImage(data.heroImageUrl);
    const sections = Array.isArray(data.sections)
      ? data.sections.filter((section): section is Record<string, unknown> => Boolean(section) && typeof section === 'object')
      : [];
    const articleSections = sections.map((section) => ({
      heading: typeof section.heading === 'string' ? section.heading : '',
      text: typeof section.body === 'string' ? section.body : '',
      imageUrl: absoluteImage(section.imageUrl),
    })).filter((section) => section.text || section.imageUrl);
    const articleContent = [
      ...(typeof data.content === 'string' && data.content.trim() ? [{ text: data.content.trim() }] : []),
      ...articleSections,
    ];
    const articleImages = [...new Set([image, ...articleSections.map((section) => section.imageUrl)].filter((url): url is string => Boolean(url)))];
    const datePublished = isoDate(data.publishedAt || data.createdAt);
    const dateModified = isoDate(data.updatedAt);
    return {
      path,
      title: `${String(data.title || heading)} | Mahdev Blog`,
      description,
      heading,
      intro: description,
      ...(image ? { ogImage: image } : {}),
      articleContent,
      structuredData: [{
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: String(data.title || heading),
        description,
        ...(articleImages.length ? { image: articleImages } : {}),
        ...(datePublished ? { datePublished } : {}),
        ...(dateModified ? { dateModified } : {}),
        mainEntityOfPage: { '@type': 'WebPage', '@id': `${CANONICAL_SITE_ORIGIN}${path}` },
        author: { '@type': 'Organization', name: SITE_NAME },
        publisher: { '@id': `${CANONICAL_SITE_ORIGIN}/#organization` },
        inLanguage: 'en-LK',
      }],
    };
  }

  // Clean URL /gallery/<title>-<id>, or the older /gallery?id=<id> (its canonical is the clean URL).
  const galleryKey = segment === 'gallery' || segment === 'media' ? (second && !rest.length ? key : search.get('id')?.trim()) : '';
  if (galleryKey) {
    const [gallery, mediaAssets] = await Promise.all([listCollection('gallery'), listCollection('media_assets')]);
    const record = [...gallery, ...mediaAssets].find(
      (document) => isListedGalleryItem(document) &&
        (hostDivision !== 'sws' || isSwsGalleryRecord(document)) &&
        gallerySlugMatchesId(galleryKey, document.id)
    );
    if (!record) return null;
    if (hostDivision === 'sws') return swsGalleryRouteSeo(record);
    return toRouteSeo(gallerySeo(record.data, record.id), `From the ${SITE_NAME} gallery.`, record.data);
  }

  return null;
}
