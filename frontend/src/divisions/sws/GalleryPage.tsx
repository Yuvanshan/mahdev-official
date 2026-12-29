import React, { useEffect, useMemo, useState } from 'react';
import type { SWSGalleryItem } from '../../data/swsData';
import { getSwsImageAlt } from '../../data/swsLocalSeo';
import { preferSavedAlt } from '../../config/imageAlt';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { ServiceDetailsModal, wrapIndex } from '../../components/services/ServiceDetailsModal';
import { getStartingPriceDetails } from '../../components/common/StartingPriceTag';
import { DivisionFilterBar, DivisionFilterEmptyState, useDivisionFilter, useDivisionFilteredItems } from '../../components/common/DivisionFilter';
import { getSwsGalleryCategory } from '../../../../shared/data/swsGalleryCategories';
import { shareMediaAsset } from '../../utils/mediaShare';
import { isSameDivision } from '../../services/firestore/divisions';
import { galleryCategory } from './serviceMatch';
import { ListingCard, ListingLayout, ListingSkeleton, buildCategories, categoryKey } from './Listing';

/** Photo gallery grid; each frame opens in the shared viewer (swipe, WhatsApp, share). */
export const GalleryPage: React.FC<{
  items: SWSGalleryItem[];
  syncCategoryToUrl?: boolean;
  initialItemId?: string;
}> = ({ items, syncCategoryToUrl = true, initialItemId }) => {
  const { categories: dbCategories, isDivisionGalleryLoaded, divisionLoadErrors, loadDivisionData } = useFirestoreDataContext();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [shareToast, setShareToast] = useState<string | null>(null);

  useEffect(() => {
    if (openIndex === null) return;
    const closeOnHistoryNavigation = () => setOpenIndex(null);
    window.addEventListener('popstate', closeOnHistoryNavigation);
    window.addEventListener('hashchange', closeOnHistoryNavigation);
    return () => {
      window.removeEventListener('popstate', closeOnHistoryNavigation);
      window.removeEventListener('hashchange', closeOnHistoryNavigation);
    };
  }, [openIndex]);

  const filtered = useDivisionFilteredItems('sws-gallery', items, (item) => ({
    title: item.title,
    category: item.category,
    price: item.price,
    text: [item.location, item.year, item.description, ...item.tags].join(' '),
  }));

  // Every SWS category in the database, including ones with no photo yet.
  const categories = useMemo(() => buildCategories([
    ...items.map((i) => ({ category: i.category, image: i.imageUrl })),
    ...(dbCategories || [])
      .filter((c) => isSameDivision(c.division, 'sws') || isSameDivision((c as { divisionId?: string }).divisionId, 'sws'))
      .map((c) => ({ category: galleryCategory(c.name || '') })),
  ].filter((c) => c.category !== 'Other Events' || items.some((i) => i.category === c.category))), [items, dbCategories]);

  // H1 matches the crawlable heading: "SWS Event Gallery", or the category's own heading.
  const activeCategory = useDivisionFilter()?.filter.category;
  const heading = (activeCategory && activeCategory !== 'all' && (getSwsGalleryCategory(activeCategory)?.title.replace(/ \| SWS Event Management$/, '') || categories.find((c) => categoryKey(c.label) === activeCategory)?.label)) || 'SWS Event Gallery';


  const loading = items.length === 0 && !isDivisionGalleryLoaded('sws');
  const active = openIndex !== null ? filtered[openIndex] : null;

  useEffect(() => {
    if (!initialItemId) return;
    const index = filtered.findIndex((item) => item.id === initialItemId);
    if (index >= 0) setOpenIndex(index);
  }, [filtered, initialItemId]);

  return (
    <>
      <ListingLayout
        title={heading}
        crumb="Gallery"
        categories={categories}
        syncGalleryCategoryUrl={syncCategoryToUrl}
      >
        <DivisionFilterBar
          placeholder="Search SWS services, gallery & rentals..."
          background="subtle"
        />
        {loading && divisionLoadErrors.sws && (
          <div role="alert" className="sws-note">
            <span>{divisionLoadErrors.sws}</span>
            <button type="button" className="sws-btn" onClick={() => void loadDivisionData('sws', true)}>Retry loading</button>
          </div>
        )}
        {loading && !divisionLoadErrors.sws && (
          <ListingSkeleton />
        )}
        {!loading && filtered.length === 0 && <DivisionFilterEmptyState label="gallery items" />}
        <div className="sws-lgrid">
          {filtered.map((item, index) => (
            <ListingCard
              key={item.id}
              title={item.title}
              src={item.imageUrl}
              fallbackSources={item.images}
              alt={preferSavedAlt(item.imageAlt, getSwsImageAlt(item.title, item.category))}
              onOpen={() => setOpenIndex(index)}
              loading={index < 2 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : undefined}
              watermark
            />
          ))}
        </div>
      </ListingLayout>

      <ServiceDetailsModal
        service={active ? {
          title: active.title,
          images: active.images?.length ? active.images : [active.imageUrl],
          subtitle: [active.category, active.location, active.year].filter(Boolean).join(' · '),
          description: active.description,
          divisionName: 'SWS Event Management',
          ...getStartingPriceDetails(active.price),
        } : null}
        watermarkLabel="SWS EVENT MANAGEMENT"
        onClose={() => setOpenIndex(null)}
        bookOnline={active ? { kind: 'gallery', id: active.id, price: active.price, divisionId: 'sws' } : undefined}
        itemNavigation={openIndex !== null && filtered.length > 1 ? {
          onPrevious: () => setOpenIndex((i) => wrapIndex(i ?? 0, -1, filtered.length)),
          onNext: () => setOpenIndex((i) => wrapIndex(i ?? 0, 1, filtered.length)),
          positionLabel: `${openIndex + 1} of ${filtered.length}`,
        } : undefined}
        whatsappInquiry={active ? {
          sku: `SWS-${active.id.toUpperCase()}`,
          itemId: active.id,
          category: active.category,
          location: active.location,
          type: 'gallery',
        } : undefined}
        actions={active ? [{
          label: shareToast || 'Share photo',
          keepOpen: true,
          onClick: async (imageIndex) => {
            const res = await shareMediaAsset({
              id: active.id,
              title: active.title,
              url: active.images?.[imageIndex] || active.imageUrl,
              category: active.category,
              division: 'sws',
              description: active.description,
            });
            setShareToast(res.message);
            setTimeout(() => setShareToast(null), 2500);
          },
        }] : []}
      />
    </>
  );
};
