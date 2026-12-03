import React, { useMemo, useState } from 'react';
import { ShieldCheck, Truck } from 'lucide-react';
import type { SWSRentalItem } from '../../data/swsData';
import { getSwsImageAlt } from '../../data/swsLocalSeo';
import { preferSavedAlt } from '../../config/imageAlt';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { ServiceDetailsModal } from '../../components/services/ServiceDetailsModal';
import { TRANSPORT_NOTE } from '../../components/common/StartingPriceTag';
import { DivisionFilterBar, DivisionFilterEmptyState, useDivisionFilteredItems } from '../../components/common/DivisionFilter';
import { useOnlineBookingEnabled } from '../../hooks/useOnlineBookingEnabled';
import { ListingCard, ListingLayout, ListingSkeleton, buildCategories } from './Listing';
import { RentalEstimator } from './RentalEstimator';

interface RentalsPageProps {
  items: SWSRentalItem[];
  onBookRental: (item?: SWSRentalItem) => void;
  onRequestQuote: (item?: SWSRentalItem) => void;
}

const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1).replace(/-/g, ' ');
const categoryOf = (item: SWSRentalItem) => (item.category ? titleCase(String(item.category)) : '');

/** Rental products with stock counts, a cost estimator, a details pop-up and the guarantee / catalogue banner. */
export const RentalsPage: React.FC<RentalsPageProps> = ({ items, onBookRental, onRequestQuote }) => {
  const [active, setActive] = useState<SWSRentalItem | null>(null);
  const onlineBookingEnabled = useOnlineBookingEnabled();
  const { isDivisionLoaded, divisionLoadErrors } = useFirestoreDataContext();

  const filtered = useDivisionFilteredItems('sws-rentals', items, (item) => ({
    title: item.name,
    category: categoryOf(item) || undefined,
    price: item.price,
    text: [item.tagline, item.description, item.categoryLabel, ...item.features].join(' '),
  }));

  const categories = useMemo(() => buildCategories(items.map((i) => ({ category: categoryOf(i), image: i.imageUrl }))), [items]);
  const loading = items.length === 0 && !isDivisionLoaded('sws') && !divisionLoadErrors.sws;

  return (
    <>
      <ListingLayout title="Rentals" crumb="Rentals" categories={categories}>
        <DivisionFilterBar
          placeholder="Search SWS services, gallery & rentals..."
          background="subtle"
        />
        {loading ? (
          <ListingSkeleton variant="rental" />
        ) : (
          <>
            {items.length === 0 && <p className="sws-empty" role="status">No rental items are listed right now.</p>}
            {items.length > 0 && filtered.length === 0 && <DivisionFilterEmptyState label="rental items" />}
            {filtered.length > 0 && (
              <div className="sws-lgrid">
                {filtered.map((item) => (
                  <article key={item.id} className="sws-rental">
                    <ListingCard
                      title={item.name}
                      src={item.imageUrl}
                      fallbackSources={item.gallery}
                      alt={preferSavedAlt(item.imageAlt, getSwsImageAlt(item.name, item.categoryLabel))}
                      onOpen={() => setActive(item)}
                      watermark
                      badge={item.badge}
                    />
                    <div className="sws-rental__body">
                      <p className="sws-rental__price">{item.dailyRate}</p>
                      <p className="sws-rental__meta">
                        {item.availableStock === null ? 'Check availability' : `${item.availableStock} in stock`}
                      </p>
                      <p className="sws-rental__meta"><Truck aria-hidden="true" />{TRANSPORT_NOTE}</p>
                      <RentalEstimator item={item} />
                      <button type="button" className="sws-stack__btn sws-rental__book" onClick={() => onBookRental(item)}>Book Rental</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        <aside className="sws-banner" aria-label="Rental guarantee">
          <ShieldCheck aria-hidden="true" />
          <div>
            <h2>White-glove rental guarantee &amp; on-site setup</h2>
            <p>Every item is tested, cleaned, delivered with care and installed by our own team.</p>
          </div>
          <button type="button" className="sws-cta" onClick={() => onRequestQuote()}>Request the full catalogue</button>
        </aside>
      </ListingLayout>

      <ServiceDetailsModal
        service={active ? {
          title: active.name,
          subtitle: active.tagline,
          images: (active.gallery?.length ? active.gallery : [active.imageUrl]).filter(Boolean),
          description: active.description,
          divisionName: 'SWS Event Management',
          features: active.features,
          priceLabel: active.dailyRate,
          priceNote: TRANSPORT_NOTE,
        } : null}
        onClose={() => setActive(null)}
        watermarkLabel="SWS EVENT MANAGEMENT"
        bookOnline={active ? { kind: 'product', id: active.id, price: active.price, divisionId: 'sws' } : undefined}
        primaryAction={active && !onlineBookingEnabled ? { label: 'Book Rental', onClick: () => onBookRental(active) } : undefined}
        actions={active ? [{ label: 'Request Quote', onClick: () => onRequestQuote(active) }] : []}
      />
    </>
  );
};
