import React, { useEffect, useMemo, useState } from 'react';
import type { SWSGalleryItem, SWSRentalItem, SWSService } from '../../data/swsData';
import { getSwsImageAlt } from '../../data/swsLocalSeo';
import { preferSavedAlt } from '../../config/imageAlt';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { DivisionFilterBar, DivisionFilterEmptyState, useDivisionFilteredItems } from '../../components/common/DivisionFilter';
import { ListingCard, ListingLayout, ListingSkeleton, buildCategories } from './Listing';
import { ServiceResults } from './ServiceResults';
import { pageHref } from './nav';

interface ServicesPageProps {
  services: SWSService[];
  gallery: SWSGalleryItem[];
  rentals: SWSRentalItem[];
  onOpenService: (service: SWSService) => void;
}

/** All services, filtered by the category list and the shared search / price bar. */
export const ServicesPage: React.FC<ServicesPageProps> = ({ services, gallery, rentals, onOpenService }) => {
  // The open service lives in the URL, so menus on other pages can link to it and Back works.
  const readSelectedId = () => new URLSearchParams(window.location.search).get('service');
  const [selectedId, setSelectedId] = useState(readSelectedId);
  useEffect(() => {
    const sync = () => setSelectedId(readSelectedId());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);
  const selected = services.find((service) => service.id === selectedId);
  const select = (id: string | null) => {
    window.history.pushState(window.history.state, '', id ? `${pageHref('services')}?service=${encodeURIComponent(id)}` : pageHref('services'));
    setSelectedId(id);
    window.scrollTo(0, 0);
  };
  const { categories: rawCategories, isDivisionServicesLoaded, divisionLoadErrors } = useFirestoreDataContext();

  // Category ids/slugs from the admin portal resolve to their display names.
  const categoryLabels = useMemo(() => {
    const map = new Map<string, string>();
    (rawCategories || []).forEach((c) => {
      if (!c.name) return;
      [c.id, c.slug, c.name.toLowerCase()].forEach((key) => map.set(key, c.name));
    });
    return map;
  }, [rawCategories]);

  const labelOf = (service: SWSService) => {
    const raw = (service.category || 'General').trim();
    return categoryLabels.get(raw) || categoryLabels.get(raw.toLowerCase()) || raw;
  };

  const filtered = useDivisionFilteredItems('sws-services', services, (service) => ({
    title: service.name,
    category: labelOf(service),
    price: service.price,
    text: [service.description, ...service.features].join(' '),
  }), [categoryLabels]);

  const categories = useMemo(
    () => buildCategories(services.map((s) => ({ category: labelOf(s), image: s.imageUrl }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [services, categoryLabels],
  );
  const loading = services.length === 0 && !isDivisionServicesLoaded('sws') && !divisionLoadErrors.sws;

  if (selected) {
    return (
      <ServiceResults
        service={selected}
        category={labelOf(selected)}
        gallery={gallery}
        rentals={rentals}
        onBack={() => select(null)}
        onDetails={() => onOpenService(selected)}
      />
    );
  }

  return (
    <ListingLayout title="Our Services" crumb="Services" categories={categories}>
      <DivisionFilterBar
        placeholder="Search SWS services, gallery & rentals..."
        background="subtle"
      />
      {loading ? (
        <ListingSkeleton />
      ) : filtered.length > 0 ? (
        <div className="sws-lgrid">
          {filtered.map((service, index) => (
            <ListingCard
              key={service.id}
              title={service.name}
              src={service.imageUrl}
              fallbackSources={service.gallery}
              alt={preferSavedAlt(service.imageAlt, getSwsImageAlt(service.name, service.tagline))}
              onOpen={() => select(service.id)}
              loading={index < 2 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : undefined}
            />
          ))}
        </div>
      ) : (
        <DivisionFilterEmptyState label="services" />
      )}
    </ListingLayout>
  );
};
