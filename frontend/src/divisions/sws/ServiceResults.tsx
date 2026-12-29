import React, { useState } from 'react';
import type { SWSGalleryItem, SWSRentalItem, SWSService } from '../../data/swsData';
import { ServiceDetailsModal } from '../../components/services/ServiceDetailsModal';
import { getStartingPriceDetails } from '../../components/common/StartingPriceTag';
import { ListingCard, ListingLayout } from './Listing';
import { matchesService } from './serviceMatch';

interface ServiceResultsProps {
  service: SWSService;
  category: string;
  gallery: SWSGalleryItem[];
  rentals: SWSRentalItem[];
  onBack: () => void;
  onDetails: () => void;
}

interface Card {
  id: string;
  kind: 'gallery' | 'product';
  title: string;
  category: string;
  images: string[];
  description: string;
  price?: number | null;
}

/** Everything published under one service's category: its gallery photos and its products. */
export const ServiceResults: React.FC<ServiceResultsProps> = ({ service, category, gallery, rentals, onBack, onDetails }) => {
  const [active, setActive] = useState<Card | null>(null);
  const matches = (itemCategory: string) => matchesService(itemCategory, category, service.name);
  const sections: Array<{ label: string; cards: Card[] }> = [
    {
      label: 'Gallery',
      cards: gallery.filter((i) => matches(i.category)).map((i) => ({
        id: i.id, kind: 'gallery', title: i.title, category: i.category,
        images: i.images?.length ? i.images : [i.imageUrl], description: i.description, price: i.price as number | null,
      })),
    },
    {
      label: 'Products',
      cards: rentals.filter((r) => matches(r.category)).map((r) => ({
        id: r.id, kind: 'product', title: r.name, category: r.category,
        images: r.gallery?.length ? r.gallery : [r.imageUrl], description: r.description, price: r.price,
      })),
    },
  ];

  return (
    <ListingLayout title={service.name} crumb="Services" categories={[]}>
      <p><strong>Category:</strong> {category}</p>
      <div className="sws-chips">
        <button type="button" onClick={onBack}>All services</button>
        <button type="button" onClick={onDetails}>Details &amp; booking</button>
      </div>
      {sections.map(({ label, cards }) => (
        <section key={label} aria-label={label}>
          <h2 className="sws-h2">{label}</h2>
          {cards.length === 0 && <p className="sws-empty">No {label.toLowerCase()} items in this category yet.</p>}
          <div className="sws-lgrid">
            {cards.map((card) => (
              <ListingCard key={card.id} title={card.title} src={card.images[0] || ''} fallbackSources={card.images} alt={card.title} onOpen={() => setActive(card)} watermark />
            ))}
          </div>
        </section>
      ))}
      <ServiceDetailsModal
        service={active ? {
          title: active.title,
          images: active.images,
          subtitle: active.category,
          description: active.description,
          divisionName: 'SWS Event Management',
          ...getStartingPriceDetails(active.price),
        } : null}
        watermarkLabel="SWS EVENT MANAGEMENT"
        onClose={() => setActive(null)}
        bookOnline={active ? { kind: active.kind, id: active.id, price: active.price, divisionId: 'sws' } : undefined}
      />
    </ListingLayout>
  );
};
