import React from 'react';
import type { SWSGalleryItem, SWSRentalItem, SWSService } from '../../data/swsData';
import { DivisionFilterProvider } from '../../components/common/DivisionFilter';
import { pageHref } from './nav';
import { GalleryPage } from './GalleryPage';
import { RentalsPage } from './RentalsPage';
import { ServicesPage } from './ServicesPage';

interface ExplorePageProps {
  services: SWSService[];
  gallery: SWSGalleryItem[];
  rentals: SWSRentalItem[];
  onOpenService: (service: SWSService) => void;
  onBookRental: (item?: SWSRentalItem) => void;
  onRequestRentalQuote: (item?: SWSRentalItem) => void;
}

export const ExplorePage: React.FC<ExplorePageProps> = ({
  services,
  gallery,
  rentals,
  onOpenService,
  onBookRental,
  onRequestRentalQuote,
}) => (
  <>
    <section className="sws-container sws-explore-intro">
      <nav className="sws-crumb" aria-label="Breadcrumb">
        <a href={pageHref('home')}>Home</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Explore Events</span>
      </nav>
      <div className="sws-explore-intro__panel">
        <p className="sws-explore-intro__eyebrow">SWS EVENT COLLECTION</p>
        <h1>Explore Events</h1>
        <p>Browse our services, event gallery and rentals together, then open any item to learn more.</p>
        <nav className="sws-explore-intro__links" aria-label="Explore categories">
          <a href="#explore-services">Services</a>
          <a href="#explore-gallery">Gallery</a>
          <a href="#explore-rentals">Rentals</a>
        </nav>
      </div>
    </section>

    <section id="explore-services" className="sws-explore-section">
      <DivisionFilterProvider>
        <ServicesPage services={services} onOpenService={onOpenService} />
      </DivisionFilterProvider>
    </section>

    <section id="explore-gallery" className="sws-explore-section">
      <DivisionFilterProvider>
        <GalleryPage items={gallery} syncCategoryToUrl={false} />
      </DivisionFilterProvider>
    </section>

    <section id="explore-rentals" className="sws-explore-section">
      <DivisionFilterProvider>
        <RentalsPage
          items={rentals}
          onBookRental={onBookRental}
          onRequestQuote={onRequestRentalQuote}
        />
      </DivisionFilterProvider>
    </section>
  </>
);
