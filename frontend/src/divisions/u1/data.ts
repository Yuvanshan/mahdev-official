import { useEffect, useMemo, useState } from 'react';
import { firestoreTestimonialsService } from '../../services/firestore/testimonials';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { useDivisionFilteredItems } from '../../components/common/DivisionFilter';
import { isSameDivision } from '../../services/firestore/divisions';
import { servicePagePath } from '../../config/itemSeo';
import { BRANCH_LOCATION_LABEL, branchLocationTag } from '../../config/imageAlt';
import { formatCurrency } from '../../utils/currency';
import { getImageSourceCandidates } from '../../utils/imageSources';
import { newestListedFirst } from '../../utils/listingOrder';
import { getServiceStartingPrice } from '../../components/common/StartingPriceTag';
import type { U1PortfolioItem, U1Service } from '../../data/u1Data';

/** Loading, empty, error and ready are separate states so the UI handles each one. */
export type DataState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string; retry: () => void }
  | { status: 'empty' }
  | { status: 'ready'; items: T[] };

export const U1_CATEGORY_LABELS: Record<U1Service['category'], string> = {
  media: 'Cinema & Coverage',
  portrait: 'Portraits & Studio',
  commercial: 'Commercial & Product',
  print: 'Albums & Frames',
};

type Loose = Record<string, unknown>;
const text = (value: unknown, fallback = ''): string => (typeof value === 'string' && value ? value : fallback);

/** Matches every spelling of the U1 division id used in the database. */
const isU1 = (value?: string) => {
  const lower = (value || '').toLowerCase().trim();
  return lower === 'u1' || lower === 'u1-studio' || lower === 'div-u1' || lower === 'studio';
};

export function useU1Services(): DataState<U1Service> {
  const { services: rawServices, isInitialLoading, isDivisionServicesLoaded, divisionLoadErrors, loadDivisionData } =
    useFirestoreDataContext();

  const all = useMemo<U1Service[]>(() => {
    if (!rawServices?.length) return [];
    const mine = newestListedFirst(
      rawServices
        .filter((s) => isSameDivision(s.division, 'u1') || isSameDivision((s as unknown as Loose).divisionId as string, 'u1'))
        .sort((a, b) => {
          const order = (item: unknown) => {
            const loose = item as Loose & { order?: number };
            return loose.order ?? (loose.sortOrder as number | undefined) ?? 0;
          };
          return order(a) - order(b);
        }),
    );
    return mine.map((s) => {
      const raw = s as typeof s & Loose;
      const images = getImageSourceCandidates(s.images, s.imageUrl, raw.image, raw.galleryImages, raw.media, raw.thumbnailUrl, raw.url);
      const price = getServiceStartingPrice(s as unknown as Record<string, never>);
      const category = text(raw.category);
      return {
        id: s.id,
        imageAlt: text(raw.imageAlt) || undefined,
        pagePath: servicePagePath(s),
        name: s.name,
        category: (category && category !== 'all' ? category : 'media') as U1Service['category'],
        tagline: text(raw.tagline) || s.description?.slice(0, 60) || '',
        description: s.description || '',
        detailedDescription: text(raw.detailedDescription) || s.description || '',
        startingPrice: price !== null ? formatCurrency(price, 'LKR') : '',
        price,
        deliverables: (raw.deliverables as string[] | undefined) || s.features || ['High-Res Digital Master Gallery'],
        imageUrl: images[0] || '',
        gallery: images,
        badge: s.badge || undefined,
      };
    });
  }, [rawServices]);

  // Search and category come from the URL (?search=, ?category=) through the existing filter provider.
  const filtered = useDivisionFilteredItems('u1-services', all, (service) => ({
    title: service.name,
    category: U1_CATEGORY_LABELS[service.category] || service.category,
    price: service.price,
    text: [service.tagline, service.description].join(' '),
  }));

  if (all.length === 0) {
    if (divisionLoadErrors.u1) {
      return { status: 'error', message: divisionLoadErrors.u1, retry: () => void loadDivisionData('u1', true) };
    }
    return isInitialLoading || !isDivisionServicesLoaded('u1') ? { status: 'loading' } : { status: 'empty' };
  }
  return filtered.length === 0 ? { status: 'empty' } : { status: 'ready', items: filtered };
}

export function useU1Gallery(): DataState<U1PortfolioItem> {
  const {
    portfolio: rawPortfolio,
    gallery: rawGallery,
    mediaAssets,
    isInitialLoading,
    isDivisionGalleryLoaded,
    divisionLoadErrors,
    loadDivisionData,
    loadMediaAssets,
  } = useFirestoreDataContext();

  useEffect(() => {
    loadMediaAssets().catch((error) => console.error('[U1 gallery] Could not load media assets:', error));
  }, [loadMediaAssets]);

  const all = useMemo<U1PortfolioItem[]>(() => {
    const items: U1PortfolioItem[] = [];

    rawPortfolio?.filter((p) => isU1(p.division) || isU1((p as unknown as Loose).divisionId as string)).forEach((p) => {
      const category = text((p as unknown as Loose).category);
      items.push({
        id: p.id,
        title: p.title,
        category: (category && category !== 'All' ? category : 'Portraits') as U1PortfolioItem['category'],
        imageUrl: p.imageUrl || p.images?.[0] || '',
        images: (p.images || [p.imageUrl]).filter(Boolean).slice(0, 3),
        location: branchLocationTag(p.location),
        year: '2026',
        description: p.description || p.summary || '',
        client: p.client || 'Creative Client',
        tags: p.tags || ['Studio', 'Cinema'],
      });
    });

    rawGallery?.filter((g) => isU1(g.division) || isU1((g as unknown as Loose).divisionId as string)).forEach((g) => {
      const loose = g as typeof g & Loose;
      const url = g.url || text(loose.imageUrl) || g.images?.[0] || '';
      if (items.some((i) => i.id === g.id || (url && i.imageUrl === url))) return;
      items.push({
        id: g.id,
        title: g.title,
        category: (g.category || 'Portraits') as U1PortfolioItem['category'],
        imageUrl: url,
        images: ((loose.images as string[] | undefined) || [url]).filter(Boolean).slice(0, 3),
        location: BRANCH_LOCATION_LABEL,
        year: '2026',
        description: g.caption || text(loose.description),
        client: 'U1 Gallery Collection',
        tags: g.tags || [],
        price: g.price,
        listedAt: g.listedAt,
      });
    });

    // Media assets: U1's own, or untagged media matched by U1-related tags.
    const u1Tags = ['u1', 'u1-studio', 'studio', 'photo', 'photography', 'cinema', 'frame', 'frames', '12x18', 'print', 'album', 'portrait', 'wedding'];
    mediaAssets
      ?.filter((m) => {
        if (isU1(m.division) || isU1(m.divisionId)) return true;
        if (m.division || m.divisionId) return false;
        return (m.tags || []).some((t) => u1Tags.includes(t.toLowerCase()));
      })
      .forEach((m) => {
        if (items.some((i) => i.id === m.id || (m.url && i.imageUrl === m.url))) return;
        const tags = (m.tags || []).map((t) => t.toLowerCase());
        const has = (...needles: string[]) => tags.some((t) => needles.some((n) => t.includes(n)));
        let category = 'Portraits';
        if (has('frame', 'album', 'print', '12x18', '18')) category = 'Prints & Framing';
        else if (has('wedding')) category = 'Weddings';
        else if (has('commercial', 'product')) category = 'Commercial & Product';
        else if (has('event', 'cinema', 'video')) category = 'Events & Cinema';
        else if (has('pre-shoot', 'preshoot')) category = 'Pre-Shoots';
        else if (m.category === 'services') category = 'Studio Showcase';
        items.push({
          id: m.id,
          title: m.title,
          category: category as U1PortfolioItem['category'],
          imageUrl: m.url,
          images: [m.url],
          location: m.dimensions ? `Master Format • ${m.dimensions}` : 'U1 Media Asset',
          year: '2026',
          description: text((m as unknown as Loose).description) || (m.tags?.length ? `Tags: ${m.tags.join(', ')}` : 'Fine Art Studio Production'),
          client: 'U1 Studio Master Asset',
          tags: m.tags || [],
        });
      });

    // Only items with a picture can be shown in a visual gallery.
    return newestListedFirst(items).filter((item) => Boolean(item.imageUrl));
  }, [rawPortfolio, rawGallery, mediaAssets]);

  const filtered = useDivisionFilteredItems('u1-portfolio', all, (item) => ({
    title: item.title,
    category: item.category,
    price: item.price,
    text: [item.client, item.location, item.year, item.description, ...(item.tags || [])].join(' '),
  }));

  if (all.length === 0) {
    if (divisionLoadErrors.u1) {
      return { status: 'error', message: divisionLoadErrors.u1, retry: () => void loadDivisionData('u1', true) };
    }
    return isInitialLoading || !isDivisionGalleryLoaded('u1') ? { status: 'loading' } : { status: 'empty' };
  }
  return filtered.length === 0 ? { status: 'empty' } : { status: 'ready', items: filtered };
}

export interface U1Review {
  id: string;
  name: string;
  text: string;
  rating: number;
  date: string;
  avatarUrl: string;
}

/** Published testimonials saved for U1 in the admin. Empty when there are none, so the section is skipped. */
export function useU1Reviews(): U1Review[] {
  const [reviews, setReviews] = useState<U1Review[]>([]);
  useEffect(() => {
    let ignore = false; // the response that arrives after unmount is dropped
    firestoreTestimonialsService
      .getTestimonials('u1')
      .then((list) => {
        if (ignore) return;
        setReviews(
          list
            .filter((t) => isSameDivision(t.division || t.divisionId, 'u1') && t.isPublished !== false && !t.isHidden && t.status !== 'archived')
            .map((t) => ({
              id: t.id,
              name: t.customerName || t.authorName || t.author || 'Verified client',
              text: (t.message || t.quote || t.text || '').trim(),
              rating: Math.min(5, Math.max(1, Number(t.rating) || 5)),
              date: t.date || '',
              avatarUrl: t.imageUrl || t.avatarUrl || t.photoUrl || t.authorPhotoUrl || '',
            }))
            .filter((r) => r.text.length > 0),
        );
      })
      .catch((error) => console.warn('[U1 reviews] Could not load testimonials:', error));
    return () => {
      ignore = true;
    };
  }, []);
  return reviews;
}
