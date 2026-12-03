import React, { useMemo, useState } from 'react';
import type { SWSGalleryItem, SWSRentalItem, SWSService } from '../../data/swsData';
import { getSwsImageAlt } from '../../data/swsLocalSeo';
import { preferSavedAlt } from '../../config/imageAlt';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { ServiceDetailsModal, wrapIndex } from '../../components/services/ServiceDetailsModal';
import { getStartingPriceDetails, TRANSPORT_NOTE } from '../../components/common/StartingPriceTag';
import { DivisionFilterBar, DivisionFilterEmptyState, DivisionFilterProvider, useDivisionFilteredItems } from '../../components/common/DivisionFilter';
import { shareMediaAsset } from '../../utils/mediaShare';
import { useOnlineBookingEnabled } from '../../hooks/useOnlineBookingEnabled';
import { ListingCard, ListingLayout, ListingSkeleton, buildCategories } from './Listing';

interface ExplorePageProps {
  services: SWSService[];
  gallery: SWSGalleryItem[];
  rentals: SWSRentalItem[];
  onOpenService: (service: SWSService) => void;
  onBookRental: (item?: SWSRentalItem) => void;
  onRequestRentalQuote: (item?: SWSRentalItem) => void;
}

type ExploreItem =
  | {
      kind: 'service';
      id: string;
      title: string;
      category: string;
      imageUrl: string;
      fallbackSources: string[];
      imageAlt: string;
      price?: number | null;
      searchText: string;
      meta: string;
      source: SWSService;
    }
  | {
      kind: 'gallery';
      id: string;
      title: string;
      category: string;
      imageUrl: string;
      fallbackSources: string[];
      imageAlt: string;
      price?: number | null;
      searchText: string;
      meta: string;
      source: SWSGalleryItem;
    }
  | {
      kind: 'rental';
      id: string;
      title: string;
      category: string;
      imageUrl: string;
      fallbackSources: string[];
      imageAlt: string;
      price?: number | null;
      searchText: string;
      meta: string;
      source: SWSRentalItem;
    };

const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1).replace(/[-_]/g, ' ');

const InterleavedExplorePage: React.FC<ExplorePageProps> = ({
  services,
  gallery,
  rentals,
  onOpenService,
  onBookRental,
  onRequestRentalQuote,
}) => {
  const {
    categories: rawCategories,
    isDivisionServicesLoaded,
    isDivisionGalleryLoaded,
    isDivisionLoaded,
    divisionLoadErrors,
    loadDivisionData,
  } = useFirestoreDataContext();
  const onlineBookingEnabled = useOnlineBookingEnabled();
  const [active, setActive] = useState<ExploreItem | null>(null);
  const [shareToast, setShareToast] = useState<string | null>(null);

  const serviceCategoryLabels = useMemo(() => {
    const labels = new Map<string, string>();
    (rawCategories || []).forEach((category) => {
      if (!category.name) return;
      [category.id, category.slug, category.name.toLowerCase()].forEach((key) => labels.set(key, category.name));
    });
    return labels;
  }, [rawCategories]);

  const allItems = useMemo(() => {
    const serviceItems: ExploreItem[] = services.map((service) => {
      const rawCategory = (service.category || 'General').trim();
      const category = serviceCategoryLabels.get(rawCategory)
        || serviceCategoryLabels.get(rawCategory.toLowerCase())
        || rawCategory;
      return {
        kind: 'service',
        id: service.id,
        title: service.name,
        category,
        imageUrl: service.imageUrl,
        fallbackSources: service.gallery,
        imageAlt: preferSavedAlt(service.imageAlt, getSwsImageAlt(service.name, service.tagline)),
        price: service.price,
        searchText: [service.description, service.tagline, ...service.features].join(' '),
        meta: service.startingPrice,
        source: service,
      };
    });
    const galleryItems: ExploreItem[] = gallery.map((item) => ({
      kind: 'gallery',
      id: item.id,
      title: item.title,
      category: item.category,
      imageUrl: item.imageUrl,
      fallbackSources: item.images || [],
      imageAlt: preferSavedAlt(item.imageAlt, getSwsImageAlt(item.title, item.category)),
      price: item.price,
      searchText: [item.location, item.year, item.description, ...item.tags].join(' '),
      meta: [item.location, item.year].filter(Boolean).join(' · '),
      source: item,
    }));
    const rentalItems: ExploreItem[] = rentals.map((item) => ({
      kind: 'rental',
      id: item.id,
      title: item.name,
      category: titleCase(String(item.category || 'Equipment')),
      imageUrl: item.imageUrl,
      fallbackSources: item.gallery || [],
      imageAlt: preferSavedAlt(item.imageAlt, getSwsImageAlt(item.name, item.categoryLabel)),
      price: item.price,
      searchText: [item.tagline, item.description, item.categoryLabel, ...item.features].join(' '),
      meta: `${item.dailyRate} · ${item.availableStock === null ? 'Check availability' : `${item.availableStock} in stock`}`,
      source: item,
    }));

    const interleaved: ExploreItem[] = [];
    const longestList = Math.max(serviceItems.length, galleryItems.length, rentalItems.length);
    for (let index = 0; index < longestList; index += 1) {
      if (serviceItems[index]) interleaved.push(serviceItems[index]);
      if (galleryItems[index]) interleaved.push(galleryItems[index]);
      if (rentalItems[index]) interleaved.push(rentalItems[index]);
    }
    return interleaved;
  }, [gallery, rentals, serviceCategoryLabels, services]);

  const filteredItems = useDivisionFilteredItems('sws-explore-events', allItems, (item) => ({
    title: item.title,
    category: item.category,
    price: item.price,
    text: `${item.kind} ${item.searchText}`,
  }));
  const categories = useMemo(
    () => buildCategories(allItems.map((item) => ({ category: item.category, image: item.imageUrl }))),
    [allItems],
  );
  const activeGalleries = filteredItems.filter(
    (item): item is Extract<ExploreItem, { kind: 'gallery' }> => item.kind === 'gallery',
  );
  const selectedGalleryIndex = active?.kind === 'gallery'
    ? activeGalleries.findIndex((item) => item.id === active.id)
    : -1;
  const loading = allItems.length === 0
    && !divisionLoadErrors.sws
    && !(isDivisionServicesLoaded('sws') && isDivisionGalleryLoaded('sws') && isDivisionLoaded('sws'));
  const activeGallery = active?.kind === 'gallery' ? active.source : null;
  const activeRental = active?.kind === 'rental' ? active.source : null;

  return (
    <>
      <ListingLayout
        title="Explore Events"
        crumb="Explore Events"
        categories={categories}
        className="sws-listing--explore"
      >
        <p className="sws-explore-summary">
          Browse SWS services, event gallery work and rentals together. Search and filter the full collection in one place.
        </p>
        <DivisionFilterBar
          placeholder="Search SWS services, gallery & rentals..."
          background="subtle"
        />
        {loading ? (
          <ListingSkeleton variant="rental" />
        ) : allItems.length === 0 && divisionLoadErrors.sws ? (
          <div role="alert" className="sws-note">
            <span>{divisionLoadErrors.sws}</span>
            <button type="button" className="sws-btn" onClick={() => void loadDivisionData('sws', true)}>Retry loading</button>
          </div>
        ) : allItems.length === 0 ? (
          <p className="sws-empty" role="status">No SWS events are listed right now.</p>
        ) : filteredItems.length === 0 ? (
          <DivisionFilterEmptyState label="events" />
        ) : (
          <div className="sws-lgrid">
            {filteredItems.map((item) => (
              <article className="sws-explore-item" key={`${item.kind}-${item.id}`}>
                <ListingCard
                  title={item.title}
                  src={item.imageUrl}
                  fallbackSources={item.fallbackSources}
                  alt={item.imageAlt}
                  onOpen={() => {
                    if (item.kind === 'service') {
                      onOpenService(item.source);
                    } else {
                      setActive(item);
                    }
                  }}
                  watermark={item.kind !== 'service'}
                  badge={item.kind === 'service' ? 'Service' : item.kind === 'gallery' ? 'Gallery' : 'Rental'}
                />
                <div className="sws-explore-item__meta">
                  <span>{item.category}</span>
                  {item.meta && <strong>{item.meta}</strong>}
                </div>
              </article>
            ))}
          </div>
        )}
      </ListingLayout>

      <ServiceDetailsModal
        service={activeGallery ? {
          title: activeGallery.title,
          images: activeGallery.images?.length ? activeGallery.images : [activeGallery.imageUrl],
          subtitle: [activeGallery.category, activeGallery.location, activeGallery.year].filter(Boolean).join(' · '),
          description: activeGallery.description,
          divisionName: 'SWS Event Management',
          ...getStartingPriceDetails(activeGallery.price),
        } : activeRental ? {
          title: activeRental.name,
          images: activeRental.gallery?.length ? activeRental.gallery : [activeRental.imageUrl],
          subtitle: activeRental.tagline,
          description: activeRental.description,
          divisionName: 'SWS Event Management',
          features: activeRental.features,
          sections: activeRental.specs.length
            ? [{ label: 'Specifications', items: activeRental.specs.map((spec) => `${spec.label}: ${spec.value}`) }]
            : undefined,
          priceLabel: activeRental.dailyRate,
          priceNote: TRANSPORT_NOTE,
        } : null}
        onClose={() => setActive(null)}
        watermarkLabel="SWS EVENT MANAGEMENT"
        bookOnline={activeGallery
          ? { kind: 'gallery', id: activeGallery.id, price: activeGallery.price, divisionId: 'sws' }
          : activeRental
            ? { kind: 'product', id: activeRental.id, price: activeRental.price, divisionId: 'sws' }
            : undefined}
        primaryAction={activeRental && !onlineBookingEnabled
          ? { label: 'Book Rental', onClick: () => onBookRental(activeRental) }
          : undefined}
        actions={activeGallery ? [{
          label: shareToast || 'Share photo',
          keepOpen: true,
          onClick: async (imageIndex) => {
            const result = await shareMediaAsset({
              id: activeGallery.id,
              title: activeGallery.title,
              url: activeGallery.images?.[imageIndex] || activeGallery.imageUrl,
              category: activeGallery.category,
              division: 'sws',
              description: activeGallery.description,
            });
            setShareToast(result.message);
            window.setTimeout(() => setShareToast(null), 2500);
          },
        }] : activeRental ? [{
          label: 'Request Quote',
          onClick: () => onRequestRentalQuote(activeRental),
        }] : []}
        itemNavigation={selectedGalleryIndex >= 0 && activeGalleries.length > 1 ? {
          onPrevious: () => setActive(activeGalleries[wrapIndex(selectedGalleryIndex, -1, activeGalleries.length)]),
          onNext: () => setActive(activeGalleries[wrapIndex(selectedGalleryIndex, 1, activeGalleries.length)]),
          positionLabel: `${selectedGalleryIndex + 1} of ${activeGalleries.length}`,
        } : undefined}
        whatsappInquiry={activeGallery ? {
          sku: `SWS-${activeGallery.id.toUpperCase()}`,
          itemId: activeGallery.id,
          category: activeGallery.category,
          location: activeGallery.location,
          type: 'gallery',
        } : undefined}
      />
    </>
  );
};

export const ExplorePage: React.FC<ExplorePageProps> = (props) => (
  <DivisionFilterProvider>
    <InterleavedExplorePage {...props} />
  </DivisionFilterProvider>
);
