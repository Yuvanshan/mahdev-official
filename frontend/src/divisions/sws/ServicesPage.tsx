import React, { useMemo } from 'react';
import type { SWSService } from '../../data/swsData';
import type { SWSGalleryItem } from '../../data/swsData';
import { getSwsImageAlt } from '../../data/swsLocalSeo';
import { preferSavedAlt } from '../../config/imageAlt';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { DivisionFilterBar, DivisionFilterEmptyState, useDivisionFilteredItems } from '../../components/common/DivisionFilter';
import { ListingCard, ListingLayout, ListingSkeleton, buildCategories } from './Listing';
import { getDivisionWhatsAppUrl } from '../../utils/whatsapp';
import { swsGalleryItemHref } from './nav';

interface ServicesPageProps {
  services: SWSService[];
  gallery: SWSGalleryItem[];
  onOpenService: (service: SWSService) => void;
}

/** All services, filtered by the category list and the shared search / price bar. */
export const ServicesPage: React.FC<ServicesPageProps> = ({ services, gallery, onOpenService }) => {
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
          {filtered.map((service, index) => {
            const searchTerms = service.name.toLowerCase().split(/[^a-z0-9]+/)
              .map((term) => term.replace(/s$/, ''))
              .filter((term) => term.length > 4 && !['decoration', 'decorations', 'service', 'services'].includes(term));
            const relatedProject = gallery.find((item) =>
              searchTerms.some((term) => `${item.title} ${item.category}`.toLowerCase().includes(term))
            );
            return (
              <article className="sws-service-listing-card" key={service.id}>
                <ListingCard
                  title={service.name}
                  src={service.imageUrl}
                  fallbackSources={service.gallery}
                  alt={preferSavedAlt(service.imageAlt, getSwsImageAlt(service.name, service.tagline))}
                  onOpen={() => onOpenService(service)}
                  loading={index < 2 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : undefined}
                />
                <p>{service.description}</p>
                {service.features.length > 0 && (
                  <ul aria-label={`${service.name} details`}>
                    {service.features.slice(0, 3).map((feature) => <li key={feature}>{feature}</li>)}
                  </ul>
                )}
                {relatedProject && (
                  <a className="sws-service-listing-card__gallery" href={swsGalleryItemHref(relatedProject)}>
                    Related gallery photo: {relatedProject.title}
                  </a>
                )}
                <div className="sws-service-listing-card__actions">
                  <button type="button" className="sws-cta" onClick={() => onOpenService(service)}>View service &amp; booking options</button>
                  <a
                    href={getDivisionWhatsAppUrl('sws', `I would like to enquire about ${service.name}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ask SWS on WhatsApp
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <DivisionFilterEmptyState label="services" />
      )}
    </ListingLayout>
  );
};
