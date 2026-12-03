import { useMemo } from 'react';
import { servicePagePath } from '../../config/itemSeo';
import type { RentalCategory, SWSGalleryItem, SWSRentalItem, SWSService } from '../../data/swsData';
import { SWS_SERVICE_HIGHLIGHTS } from '../../data/swsLocalSeo';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { isSameDivision } from '../../services/firestore/divisions';
import { getDefaultGallery } from '../../services/firestore/gallery';
import { formatCurrency } from '../../utils/currency';
import { getImageSourceCandidates } from '../../utils/imageSources';
import { newestListedFirst } from '../../utils/listingOrder';
import { getServiceStartingPrice } from '../../components/common/StartingPriceTag';

// Admin-saved records carry loosely-typed extras; read them through one narrow helper instead of `any`.
type Loose = Record<string, unknown>;
const loose = (value: unknown): Loose => (value && typeof value === 'object' ? value : {}) as Loose;
const text = (value: unknown, fallback = ''): string => (typeof value === 'string' && value ? value : fallback);

const galleryCategory = (value: string): SWSGalleryItem['category'] => {
  const category = value.toLowerCase();
  if (/wedding|marriage|bridal/.test(category)) return 'Wedding';
  if (/birthday|kids|children/.test(category)) return 'Birthday';
  if (/cradle|naming/.test(category)) return 'Cradle Ceremony';
  if (/puberty|big girl|manjal|ponnurukku|saree ceremony/.test(category)) return 'Puberty Ceremony';
  if (/engagement|registration/.test(category)) return 'Engagement';
  if (/homecoming/.test(category)) return 'Homecoming';
  if (/baby shower|gender reveal/.test(category)) return 'Baby Shower';
  if (/corporate|conference|business/.test(category)) return 'Corporate';
  return 'Other Events';
};

const swsCopy = (value: string): string => value.trim()
  .replace(/\benterence\b/gi, (word) => word[0] === word[0].toUpperCase() ? 'Entrance' : 'entrance')
  .replace(/\bcolots\b/gi, (word) => word[0] === word[0].toUpperCase() ? 'Colours' : 'colours')
  .replace(/\bamd(?=\s+welcome board)/gi, 'and')
  .replace(/\bbalck\b/gi, (word) => word[0] === word[0].toUpperCase() ? 'Black' : 'black')
  .replace(/^whit fench$/i, 'White Fence')
  .replace(/^mini arch white\s*\/\s*color$/i, 'Mini Arch (white / colour)')
  .replace(/^mini round arch$/i, 'Mini Round Arch')
  .replace(/^wedding couch rent$/i, 'Wedding Couch Rental')
  .trim();

const FALLBACK_SERVICE_FEATURES = ['Professional Consultation', 'Dedicated Stage Crew'];

const FALLBACK_SERVICE_GALLERY: Array<{
  category: SWSGalleryItem['category'];
  serviceCategory: SWSService['category'];
  name: string;
  highlightIndex: number;
}> = [
  { category: 'Wedding', serviceCategory: 'decor', name: 'Wedding Decoration', highlightIndex: 0 },
  { category: 'Birthday', serviceCategory: 'decor', name: 'Birthday Decoration', highlightIndex: 1 },
  { category: 'Cradle Ceremony', serviceCategory: 'decor', name: 'Cradle Ceremony Decoration', highlightIndex: 2 },
  { category: 'Puberty Ceremony', serviceCategory: 'decor', name: 'Puberty Ceremony Decoration', highlightIndex: 3 },
  { category: 'Engagement', serviceCategory: 'decor', name: 'Engagement Decoration', highlightIndex: 4 },
  { category: 'Baby Shower', serviceCategory: 'decor', name: 'Baby Shower Decoration', highlightIndex: 5 },
  { category: 'Corporate', serviceCategory: 'production', name: 'Corporate Event Decoration', highlightIndex: 6 },
];

function getGalleryBackedServices(gallery: SWSGalleryItem[]): SWSService[] {
  return FALLBACK_SERVICE_GALLERY.flatMap(({ category, serviceCategory, name, highlightIndex }) => {
    const example = gallery.find((item) => item.category === category && item.imageUrl);
    if (!example) return [];
    const highlight = SWS_SERVICE_HIGHLIGHTS[highlightIndex];
    return [{
      id: `sws-gallery-service-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      name,
      category: serviceCategory,
      tagline: highlight.heading,
      description: highlight.body,
      detailedDescription: highlight.body,
      startingPrice: '',
      price: null,
      imageAlt: example.imageAlt,
      imageUrl: example.imageUrl,
      gallery: example.images?.length ? example.images : [example.imageUrl],
      features: [],
    }];
  });
}

/** Live SWS services from the admin portal; fallback cards use only published SWS gallery work. */
export function useSwsServices(): SWSService[] {
  const { services: raw } = useFirestoreDataContext();
  const gallery = useSwsGallery();
  return useMemo<SWSService[]>(() => {
    const live = newestListedFirst(
      (raw || [])
        .filter((s) => isSameDivision(s.division, 'sws') || isSameDivision(loose(s).divisionId as string, 'sws'))
        .sort((a, b) => Number(loose(a).order ?? loose(a).sortOrder ?? 0) - Number(loose(b).order ?? loose(b).sortOrder ?? 0)),
    );
    if (live.length === 0) return getGalleryBackedServices(gallery);
    return live.map((s) => {
      const extra = loose(s);
      const price = getServiceStartingPrice(extra);
      const images = getImageSourceCandidates(s.images, s.imageUrl, extra.image, extra.galleryImages, extra.media);
      const specs = (extra.specs as SWSService['specs']) || [];
      return {
        id: s.id,
        imageAlt: swsCopy(text(extra.imageAlt)) || undefined,
        pagePath: servicePagePath(s),
        name: swsCopy(s.name),
        category: swsCopy(text(s.category || extra.categoryId, 'General')) as SWSService['category'],
        tagline: swsCopy(text(extra.tagline) || s.description?.slice(0, 60) || ''),
        description: swsCopy(s.description || ''),
        detailedDescription: swsCopy(text(extra.detailedDescription) || s.description || ''),
        startingPrice: price !== null ? formatCurrency(price, 'LKR') : '',
        price,
        priceNote: swsCopy(text(extra.priceNote, 'Customized to event scale')),
        imageUrl: images[0] || '',
        gallery: images.slice(0, 5),
        features: (s.features || FALLBACK_SERVICE_FEATURES).map(swsCopy),
        specs: specs.map(({ label, value }) => ({ label: swsCopy(label), value: swsCopy(value) })),
        badge: swsCopy(s.badge || 'Featured Service'),
      };
    });
  }, [gallery, raw]);
}

export interface SwsHero {
  imageUrl: string;
  videoUrl: string;
  imageOnly: boolean;
}

/**
 * Hero media chosen in the admin portal (Divisions > SWS). Reads `division.heroMedia` ({ type, url, poster }) when present,
 * else the heroImageUrl / heroVideoUrl / heroMediaType fields the other division heroes use. Empty strings mean "use the bundled photo".
 */
export function useSwsHero(): SwsHero {
  const { divisions } = useFirestoreDataContext();
  return useMemo<SwsHero>(() => {
    const record = (divisions || []).find((d) =>
      isSameDivision(d.id, 'sws') || isSameDivision(d.slug, 'sws') || isSameDivision(text(loose(d).divisionKey), 'sws'));
    if (!record) return { imageUrl: '', videoUrl: '', imageOnly: false };
    const extra = loose(record);
    const media = loose(extra.heroMedia);
    if (text(media.url)) {
      return media.type === 'video'
        ? { videoUrl: text(media.url), imageUrl: text(media.poster), imageOnly: false }
        : { videoUrl: '', imageUrl: text(media.url), imageOnly: true };
    }
    const nested = loose(extra.hero);
    const isImageOnly = extra.heroMediaType === 'image';
    return {
      videoUrl: isImageOnly ? '' : text(extra.heroVideoUrl) || text(extra.videoUrl) || text(nested.videoUrl),
      imageUrl: text(extra.heroImageUrl) || text(extra.defaultImageUrl) || text(nested.imageUrl) || text(extra.imageUrl),
      imageOnly: isImageOnly,
    };
  }, [divisions]);
}

/** Specifications arrive as a list, an object or a string; flatten to display lines. */
function specLines(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((s) => (typeof s === 'string' ? s : `${text(loose(s).label || loose(s).name || loose(s).key)}: ${text(loose(s).value)}`));
  }
  if (raw && typeof raw === 'object') return Object.entries(raw as Loose).map(([k, v]) => `${k}: ${String(v)}`);
  if (typeof raw === 'string' && raw.trim()) return [raw.trim()];
  return [];
}

/** SWS rental products; unassigned `rentals` products count as SWS, other divisions' never do. */
export function useSwsRentals(): SWSRentalItem[] {
  const { products: raw } = useFirestoreDataContext();
  return useMemo<SWSRentalItem[]>(() => {
    return (raw || [])
      .filter((p) => {
        const extra = loose(p);
        return (
          isSameDivision(p.division, 'sws') ||
          isSameDivision(extra.divisionId as string, 'sws') ||
          (extra.category === 'rentals' && !p.division && !extra.divisionId)
        );
      })
      .map((p) => {
        const extra = loose(p);
        const images = getImageSourceCandidates(p.imageUrl, p.images, p.galleryImages, extra.image, extra.media);
        return {
          id: p.id,
          imageAlt: swsCopy(text(extra.imageAlt)) || undefined,
          name: swsCopy(p.name),
          category: swsCopy(text(extra.rentalCategory, 'seating')) as RentalCategory,
          categoryLabel: swsCopy(text(extra.categoryLabel, 'Equipment & Rentals')),
          tagline: swsCopy(p.shortDescription || p.description?.slice(0, 60) || ''),
          description: swsCopy(p.description || ''),
          dailyRate: typeof p.price === 'number'
            ? `${formatCurrency(p.price, 'LKR')}/day`
            : 'Price on request',
          unit: 'Day',
          price: typeof p.price === 'number' ? p.price : null,
          availableStock: typeof p.stock === 'number' ? p.stock : null,
          minOrderQuantity: 1,
          imageUrl: images[0] || '',
          gallery: images,
          features: specLines(extra.specifications).map(swsCopy),
          specs: [],
          badge: swsCopy(text(extra.badge)) || undefined,
          popular: !!extra.isFeatured,
        };
      });
  }, [raw]);
}

/** SWS gallery frames (live, else the built-in defaults). */
export function useSwsGallery(): SWSGalleryItem[] {
  const { gallery: raw } = useFirestoreDataContext();
  return useMemo<SWSGalleryItem[]>(() => {
    const live = (raw || []).filter((i) => isSameDivision(i.division, 'sws') || isSameDivision(loose(i).divisionId as string, 'sws'));
    const source = live.length > 0 ? live : getDefaultGallery().filter((i) => isSameDivision(i.division, 'sws'));
    return source.map((item) => {
      const extra = loose(item);
      const category = text(extra.category || extra.tag, 'Weddings');
      const year = text(extra.year);
      const single = text(extra.imageUrl || extra.mediaUrl || extra.url || extra.image);
      const images = Array.isArray(extra.images) && extra.images.length > 0
        ? (extra.images as string[]).filter(Boolean).slice(0, 3)
        : single ? [single] : [];
      return {
        id: item.id,
        listedAt: text(extra.listedAt) || undefined,
        imageAlt: swsCopy(text(extra.imageAlt)) || undefined,
        title: swsCopy(item.title),
        category: galleryCategory(swsCopy(category)),
        imageUrl: images[0] || single,
        images,
        location: swsCopy(text(extra.location)),
        year,
        description: swsCopy(text(extra.description || extra.caption)),
        tags: Array.isArray(extra.tags)
          ? extra.tags.filter((tag): tag is string => typeof tag === 'string').map(swsCopy)
          : [swsCopy(category)],
        price: item.price,
      };
    });
  }, [raw]);
}
