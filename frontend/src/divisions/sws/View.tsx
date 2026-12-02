import React, { useEffect, useState } from 'react';
import { SEOHead } from '../../components/layout/SEOHead';
import { SWSBookingModal } from '../../components/sws/SWSBookingModal';
import { SWSServiceDetailModal } from '../../components/sws/SWSServiceDetailModal';
import type { SWSPackage, SWSRentalItem, SWSService } from '../../data/swsData';
import { SWS_TARGET_KEYWORDS } from '../../data/swsLocalSeo';
import { getSwsLandingPage } from '../../data/swsLandingPages';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { DivisionFilterProvider } from '../../components/common/DivisionFilter';
import { parsePriceText, startOnlineBooking } from '../../utils/onlineBooking';
import { useOnlineBookingEnabled } from '../../hooks/useOnlineBookingEnabled';
import { useSwsGallery, useSwsRentals, useSwsServices } from './data';
import { Header } from './Header';
import { Footer } from './Footer';
import { Home } from './Home';
import { ServicesPage } from './ServicesPage';
import { GalleryPage } from './GalleryPage';
import { RentalsPage } from './RentalsPage';
import { ExplorePage } from './ExplorePage';
import { AboutPage, ContactPage } from './InfoPages';
import { useSwsPage } from './hooks';
import { swsGalleryCategoryFromPath } from './nav';
import { divisionSeo } from './seo';
import './sws.css';
import './sws-home.css';
import './sws-listing.css';

interface SWSViewProps {
  onNavigate: (route: string) => void;
}

const DIVISION = { divisionId: 'sws', divisionName: 'SWS Event Management' } as const;

/** What the booking modal is showing: one item at most, in booking or quote mode. */
interface BookingTarget {
  service: SWSService | null;
  pkg: SWSPackage | null;
  rental: SWSRentalItem | null;
  quote: boolean;
}

export const SWSView: React.FC<SWSViewProps> = ({ onNavigate }) => {
  // /sws/<slug> is a service-and-city landing page: same page, its own title, canonical and intro.
  const galleryCategory = swsGalleryCategoryFromPath(window.location.pathname);
  const landing = galleryCategory ? null : getSwsLandingPage(window.location.pathname.replace(/\/+$/, '').split('/').pop() || '');
  const { divisionLoadErrors, loadDivisionData } = useFirestoreDataContext();
  const onlineBookingEnabled = useOnlineBookingEnabled();

  const services = useSwsServices();
  const rentals = useSwsRentals();
  const gallery = useSwsGallery();

  const page = useSwsPage();
  const [booking, setBooking] = useState<BookingTarget | null>(null);
  const [detailService, setDetailService] = useState<SWSService | null>(null);

  useEffect(() => {
    void loadDivisionData('sws');
  }, [loadDivisionData]);

  // The SWS site draws its own header and footer; tell sws.css to hide the shared App chrome.
  useEffect(() => {
    document.body.classList.add('sws-own-chrome');
    return () => document.body.classList.remove('sws-own-chrome');
  }, []);

  const openBooking = (target: Partial<BookingTarget> = {}) =>
    setBooking({ service: null, pkg: null, rental: null, quote: false, ...target });

  // A chosen service is booked online; the general "Book now" keeps the enquiry form.
  const handleBookNow = (service?: SWSService) => {
    if (service && onlineBookingEnabled) {
      startOnlineBooking({
        kind: 'service',
        id: service.id,
        title: service.name,
        images: service.gallery?.length ? service.gallery : [service.imageUrl],
        description: service.description,
        ...DIVISION,
        price: service.price ?? parsePriceText(service.startingPrice),
        features: service.features,
      }, onNavigate);
      return;
    }
    openBooking({ service: service || null });
  };

  const handleRequestQuote = (service?: SWSService) => openBooking({ service: service || null, quote: true });

  // Rentals are booked like products: quantity plus delivery address.
  const handleBookRental = (rental?: SWSRentalItem) => {
    if (rental && onlineBookingEnabled) {
      startOnlineBooking({
        kind: 'product',
        id: rental.id,
        title: rental.name,
        images: rental.gallery?.length ? rental.gallery : [rental.imageUrl],
        description: rental.description,
        ...DIVISION,
        price: rental.price ?? parsePriceText(rental.dailyRate),
        features: rental.features,
      }, onNavigate);
      return;
    }
    openBooking({ rental: rental || null });
  };

  const handleRequestRentalQuote = (rental?: SWSRentalItem) => openBooking({ rental: rental || null, quote: true });

  const quote = () => handleRequestQuote();
  const canonicalPath = landing ? `/${landing.slug}` : page === 'explore' ? '/explore-events' : '/';
  const pageTitle = landing?.title ?? (
    page === 'explore' ? `Explore Events | ${divisionSeo.title}` : divisionSeo.title
  );

  return (
    <div className={`sws2 sws-site min-h-screen w-full flex flex-col${divisionLoadErrors.sws ? ' sws2--load-error' : ''}`} data-page={page}>
      <SEOHead
        title={pageTitle}
        description={landing?.description ?? divisionSeo.description}
        canonicalUrl={`${divisionSeo.canonicalOrigin}${canonicalPath}`}
        keywords={[...SWS_TARGET_KEYWORDS]}
      />
      <Header page={page} services={services} onOpenService={setDetailService} />

      <section id="sws-main" className="flex-1">
        {divisionLoadErrors.sws && (
          <div className="sws-container sws-load-notice" style={{ position: 'fixed', top: '7.5rem', left: 0, right: 0, zIndex: 65 }}>
            <div role="status" aria-live="polite" className="sws-note">
              <span>Showing saved SWS examples while live content reconnects.</span>
              <button type="button" className="sws-btn" onClick={() => void loadDivisionData('sws', true)}>Retry update</button>
            </div>
          </div>
        )}

        {page === 'explore' ? (
          <ExplorePage
            services={services}
            gallery={gallery}
            rentals={rentals}
            onOpenService={setDetailService}
            onBookRental={handleBookRental}
            onRequestRentalQuote={handleRequestRentalQuote}
          />
        ) : (
          <DivisionFilterProvider
            initialQuery={new URLSearchParams(window.location.search).get('search') || ''}
            initialCategory={galleryCategory || new URLSearchParams(window.location.search).get('category') || ''}
          >
            {/* One shared search/category/price filter drives services, gallery and rentals. */}
              {page === 'home' && (
                <Home
                  services={services}
                  onOpenService={setDetailService}
                  afterHero={landing && (
                    <section className="sws-landing">
                      <div className="sws-container">
                        <h2 className="sws-h2 sws-gradient-text">{landing.heading}</h2>
                        {landing.paragraphs.map((text) => <p key={text}>{text}</p>)}
                      </div>
                    </section>
                  )}
                />
              )}
              {page === 'services' && <ServicesPage services={services} onOpenService={setDetailService} />}
              {page === 'gallery' && <GalleryPage items={gallery} />}
              {page === 'rentals' && <RentalsPage items={rentals} onBookRental={handleBookRental} onRequestQuote={handleRequestRentalQuote} />}
              {page === 'about' && <AboutPage onQuote={quote} />}
              {page === 'contact' && <ContactPage onQuote={quote} />}
          </DivisionFilterProvider>
        )}
      </section>

      <Footer />

      <SWSServiceDetailModal
        service={detailService}
        isOpen={!!detailService}
        onClose={() => setDetailService(null)}
        onBookNow={(service) => { setDetailService(null); handleBookNow(service); }}
        onRequestQuote={(service) => { setDetailService(null); handleRequestQuote(service); }}
      />

      <SWSBookingModal
        isOpen={!!booking}
        onClose={() => setBooking(null)}
        initialService={booking?.service ?? null}
        initialPackage={booking?.pkg ?? null}
        initialRentalItem={booking?.rental ?? null}
        isQuoteMode={booking?.quote ?? false}
      />
    </div>
  );
};
