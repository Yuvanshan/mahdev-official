import React, { useMemo, useState } from 'react';
import type { SWSGalleryItem } from '../../data/swsData';
import { getSwsImageAlt } from '../../data/swsLocalSeo';
import { preferSavedAlt } from '../../config/imageAlt';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { ServiceDetailsModal, wrapIndex } from '../../components/services/ServiceDetailsModal';
import { getStartingPriceDetails } from '../../components/common/StartingPriceTag';
import { DivisionFilterBar, DivisionFilterEmptyState, useDivisionFilteredItems } from '../../components/common/DivisionFilter';
import { shareMediaAsset } from '../../utils/mediaShare';
import { ChipRow, ListingCard, ListingLayout, buildCategories } from './Listing';

const SKELETON_COUNT = 6;

/** Photo gallery grid; each frame opens in the shared viewer (swipe, WhatsApp, share). */
export const GalleryPage: React.FC<{ items: SWSGalleryItem[] }> = ({ items }) => {
  const { isDivisionGalleryLoaded, divisionLoadErrors, loadDivisionData } = useFirestoreDataContext();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [shareToast, setShareToast] = useState<string | null>(null);

  const filtered = useDivisionFilteredItems('sws-gallery', items, (item) => ({
    title: item.title,
    category: item.category,
    price: item.price,
    text: [item.location, item.year, item.description, ...item.tags].join(' '),
  }));

  // Tag chips narrow the already-filtered frames (gallery tag filtering).
  const [tag, setTag] = useState('');
  const tags = useMemo(() => Array.from(new Set(items.flatMap((i) => i.tags).filter(Boolean))).slice(0, 12), [items]);
  const categories = useMemo(() => buildCategories(items.map((i) => ({ category: i.category, image: i.imageUrl }))), [items]);
  const visible = useMemo(() => (tag ? filtered.filter((i) => i.tags.includes(tag)) : filtered), [filtered, tag]);

  const loading = items.length === 0 && !isDivisionGalleryLoaded('sws');
  const active = openIndex !== null ? visible[openIndex] : null;

  return (
    <>
      <ListingLayout title="Gallery" crumb="Gallery" categories={categories}>
        <DivisionFilterBar placeholder="Search SWS services, gallery & rentals..." background="subtle" />
        <ChipRow label="Gallery tags" chips={tags} value={tag} onChange={setTag} />
        {loading && divisionLoadErrors.sws && (
          <div role="alert" className="sws-note">
            <span>{divisionLoadErrors.sws}</span>
            <button type="button" className="sws-btn" onClick={() => void loadDivisionData('sws', true)}>Retry loading</button>
          </div>
        )}
        {loading && !divisionLoadErrors.sws && (
          <div className="sws-lgrid" aria-busy="true">
            {Array.from({ length: SKELETON_COUNT }, (_, i) => <div key={i} className="sws-skeleton" />)}
          </div>
        )}
        {!loading && visible.length === 0 && <DivisionFilterEmptyState label="gallery items" />}
        <div className="sws-lgrid">
          {visible.map((item, index) => (
            <ListingCard
              key={item.id}
              title={item.title}
              src={item.imageUrl}
              fallbackSources={item.images}
              alt={preferSavedAlt(item.imageAlt, getSwsImageAlt(item.title, item.category))}
              onOpen={() => setOpenIndex(index)}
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
        itemNavigation={openIndex !== null && visible.length > 1 ? {
          onPrevious: () => setOpenIndex((i) => wrapIndex(i ?? 0, -1, visible.length)),
          onNext: () => setOpenIndex((i) => wrapIndex(i ?? 0, 1, visible.length)),
          positionLabel: `${openIndex + 1} of ${visible.length}`,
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
