import React, { useState } from 'react';
import { SEOHead } from '../../components/layout/SEOHead';
import { U1BookingModal } from '../../components/u1/U1BookingModal';
import { U1ServiceDetailModal } from '../../components/u1/U1ServiceDetailModal';
import { DivisionFilterProvider } from '../../components/common/DivisionFilter';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { useOnlineBookingEnabled } from '../../hooks/useOnlineBookingEnabled';
import { parsePriceText, startOnlineBooking } from '../../utils/onlineBooking';
import type { U1Service } from '../../data/u1Data';
import { useU1Gallery, useU1Reviews, useU1Services } from './data';
import { Footer } from './Footer';
import { Header } from './Header';
import { useHashPage } from './hooks';
import { AboutPage, ContactPage, GalleryPage, HomePage, ServicesPage, serviceNames, type PageProps } from './Pages';
import { WhatsAppButton } from './WhatsAppButton';
import { divisionSeo } from './seo';
import './u1.css';

interface U1ViewProps {
  onNavigate: (route: string) => void;
}

const PAGES = { home: HomePage, services: ServicesPage, gallery: GalleryPage, about: AboutPage, contact: ContactPage } as const;

/** Everything that needs the filter context (the data hooks read it). */
const U1Site: React.FC<U1ViewProps> = ({ onNavigate }) => {
  const onlineBookingEnabled = useOnlineBookingEnabled();
  const page = useHashPage();
  const services = useU1Services();
  const gallery = useU1Gallery();
  const reviews = useU1Reviews();
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingService, setBookingService] = useState<U1Service | null>(null);
  const [detailService, setDetailService] = useState<U1Service | null>(null);

  // Same booking behaviour as before: online booking when it is on, otherwise the enquiry modal.
  const handleBook = (service?: U1Service) => {
    if (!service || !onlineBookingEnabled) {
      setBookingService(service ?? null);
      setBookingModalOpen(true);
      return;
    }
    startOnlineBooking(
      {
        kind: 'service',
        id: service.id,
        title: service.name,
        images: service.gallery?.length ? service.gallery : [service.imageUrl],
        description: service.description,
        divisionId: 'u1',
        divisionName: 'U1 Studio',
        price: service.price ?? parsePriceText(service.startingPrice),
        features: service.deliverables,
      },
      onNavigate,
    );
  };

  const Page = PAGES[page];
  const pageProps: PageProps = { services, gallery, reviews, onDetails: setDetailService, onBook: handleBook };

  return (
    <div className="u1x min-h-screen">
      <SEOHead title={divisionSeo.title} description={divisionSeo.description} canonicalUrl={`${divisionSeo.canonicalOrigin}/`} />
      <Header page={page} onBook={() => handleBook()} />
      <Page {...pageProps} />
      <Footer serviceNames={serviceNames(services)} onNavigate={onNavigate} />
      <WhatsAppButton />
      <U1ServiceDetailModal
        service={detailService}
        isOpen={!!detailService}
        onClose={() => setDetailService(null)}
        onBookNow={(service) => {
          setDetailService(null);
          handleBook(service);
        }}
      />
      <U1BookingModal isOpen={bookingModalOpen} onClose={() => setBookingModalOpen(false)} initialService={bookingService} initialPackage={null} />
    </div>
  );
};

export const U1View: React.FC<U1ViewProps> = ({ onNavigate }) => {
  const { loadDivisionData } = useFirestoreDataContext();

  React.useEffect(() => {
    loadDivisionData('u1');
  }, [loadDivisionData]);

  return (
    <DivisionFilterProvider
      initialQuery={new URLSearchParams(window.location.search).get('search') || ''}
      initialCategory={new URLSearchParams(window.location.search).get('category') || ''}
    >
      <U1Site onNavigate={onNavigate} />
    </DivisionFilterProvider>
  );
};
