import React from 'react';
import { Facebook, Instagram, Mail, MapPin, Phone, Clock } from 'lucide-react';
import { COMPANY_INFO, OFFICE_LIST, SOCIAL_PROFILES, getMailtoLink, getMapSearchUrl, getTelLink } from '../../config/company';
import { getU1ImageAlt } from '../../data/u1LocalSeo';
import type { U1PortfolioItem, U1Service } from '../../data/u1Data';
import { getDivisionWhatsAppUrl } from '../../utils/whatsapp';
import { CtaBand } from './CtaBand';
import { EnquiryForm } from './EnquiryForm';
import { Hero, type HeroSlide } from './Hero';
import { IntroStack } from './IntroStack';
import { Marquee } from './Marquee';
import { Portfolio } from './Portfolio';
import { Reviews } from './Reviews';
import { ServiceCards } from './ServiceCards';
import { ServicePacks, ServiceTiles } from './ServicesShowcase';
import { Stats } from './Stats';
import { WhyStepper } from './WhyStepper';
import type { DataState, U1Review } from './data';
import { Reveal, WhatsAppIcon } from './ui';
import { siteIdentity } from './site';
import { useDivisionContent } from '../../hooks/useDivisionContent';
import { useDivisionHeroMedia } from '../../hooks/useDivisionHeroMedia';

const FALLBACK_HERO = '/assets/u1_studio_hero_poster.webp';

export interface PageProps {
  services: DataState<U1Service>;
  gallery: DataState<U1PortfolioItem>;
  reviews: U1Review[];
  onDetails: (service: U1Service) => void;
  onBook: (service?: U1Service) => void;
}

const galleryItems = (state: DataState<U1PortfolioItem>) => (state.status === 'ready' ? state.items : []);
export const serviceNames = (state: DataState<U1Service>) => (state.status === 'ready' ? state.items.map((s) => s.name) : []);

/** Centred page title with a hairline under it (contact, gallery). */
const PageTitle: React.FC<{ title: string; sub?: string }> = ({ title, sub }) => (
  <section className="u1-ptitle">
    <div className="u1-bleed">
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </div>
  </section>
);

export const HomePage: React.FC<PageProps> = ({ services, gallery, reviews, onDetails, onBook }) => {
  const items = galleryItems(gallery);
  const heroMedia = useDivisionHeroMedia('u1');
  const content = useDivisionContent('u1');
  const slides: HeroSlide[] = items.slice(0, 5).map((item) => ({
    id: item.id,
    src: item.imageUrl,
    alt: getU1ImageAlt(item.title, item.category),
    title: item.category,
    accent: item.title,
  }));
  // Before the gallery loads (or if it is empty) the existing hero poster keeps the page from looking blank.
  const heroSlides = heroMedia
    ? [{ id: 'media', src: '', alt: siteIdentity.name, title: siteIdentity.name, accent: content.tagline.split('...')[0] }]
    : slides.length > 0 ? slides : [{ id: 'poster', src: FALLBACK_HERO, alt: 'U1 Studio Photography & Cinema', title: 'U1 Studio', accent: 'Every frame tells a story' }];

  return (
    <>
      <Hero slides={heroSlides} media={heroMedia} />
      <IntroStack items={items.length > 8 ? items.slice(5, 9) : items.slice(0, 4)} />
      <Stats items={content.stats} />
      <Marquee words={serviceNames(services)} />
      <ServiceCards state={services} onDetails={onDetails} />
      <WhyStepper />
      <Portfolio state={gallery} title="A Glimpse Into Our Work" />
      <Reviews reviews={reviews} />
      <CtaBand onBook={() => onBook()} />
    </>
  );
};

export const ServicesPage: React.FC<PageProps> = ({ services, onDetails, onBook, reviews }) => (
  <>
    <section className="u1-tiles-hero">
      <div className="u1-bleed">
        <div className="u1-ptitle" style={{ border: 0, padding: 0 }}>
          <h1>Our Services</h1>
          <p>Select a service below to view details and pricing</p>
        </div>
        <ServiceTiles state={services} />
      </div>
    </section>
    <div className="u1-bleed">
      <ServicePacks state={services} onBook={onBook} onDetails={onDetails} />
    </div>
    <WhyStepper />
    <Reviews reviews={reviews} />
    <CtaBand onBook={() => onBook()} />
  </>
);

export const GalleryPage: React.FC<PageProps> = ({ gallery, onBook }) => (
  <>
    <PageTitle title="Gallery" />
    <Portfolio state={gallery} title="A Glimpse Into Our Work" id="u1-gallery-h" />
    <CtaBand onBook={() => onBook()} />
  </>
);

export const AboutPage: React.FC<PageProps> = ({ gallery }) => {
  const about = useDivisionContent('u1');
  const image = galleryItems(gallery)[0]?.imageUrl ?? '/assets/u1_studio_hero_poster.webp';
  return (
    <>
      <section className="u1-about">
        <div className="u1-bleed u1-about__grid">
          <Reveal className="u1-about__text">
            <h1 className="u1-about__h">{about.aboutHeading}</h1>
            <p>{about.aboutText}</p>
          </Reveal>
          <Reveal delay={100} className="u1-about__img">
            <img src={image} alt={`${siteIdentity.name} studio work`} loading="lazy" decoding="async" />
          </Reveal>
        </div>
      </section>
      <section className="u1-band u1-about2">
        <div className="u1-bleed u1-about__grid">
          <Reveal className="u1-about2__logo">
            <img src={siteIdentity.logoPath} alt={siteIdentity.name} loading="lazy" decoding="async" />
          </Reveal>
          <Reveal delay={100}>
            <p className="u1-about2__lead">{about.tagline}</p>
            <div className="u1-about2__cards">
              <div><h3>Our mission</h3><p>{about.mission}</p></div>
              <div><h3>Our vision</h3><p>{about.vision}</p></div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
};

export const ContactPage: React.FC<PageProps> = ({ services }) => (
  <>
    <PageTitle title="Get in Touch With Us" />
    <section className="u1-contact">
      <div className="u1-bleed u1-contact__grid">
        <Reveal>
          <h2 className="u1-contact__h">Studio Coordinates</h2>
          <div className="u1-info">
            {OFFICE_LIST.map((office) => (
              <div key={office.id}>
                <MapPin aria-hidden="true" />
                <span><b>{office.name}</b><a href={getMapSearchUrl(office.address)} target="_blank" rel="noopener noreferrer">{office.address}</a></span>
              </div>
            ))}
            <div><Phone aria-hidden="true" /><span><b>Direct Studio Line</b><a href={getTelLink(COMPANY_INFO.primaryPhone)}>{COMPANY_INFO.primaryPhone}</a></span></div>
            <div><Mail aria-hidden="true" /><span><b>Email</b><a href={getMailtoLink()}>{COMPANY_INFO.email}</a></span></div>
            <div><Clock aria-hidden="true" /><span><b>Hours</b>{COMPANY_INFO.workingHours.weekdays}<br />{COMPANY_INFO.workingHours.weekends}</span></div>
          </div>
          <div className="u1-follow">
            <h3>Connect &amp; Follow</h3>
            <div>
              {SOCIAL_PROFILES.filter((p) => p.label === 'Facebook' || p.label === 'Instagram').map((profile) => (
                <a key={profile.label} href={profile.url} target="_blank" rel="noopener noreferrer">
                  {profile.label === 'Facebook' ? <Facebook aria-hidden="true" /> : <Instagram aria-hidden="true" />}
                  {profile.label}
                </a>
              ))}
              <a href={getDivisionWhatsAppUrl('u1')} target="_blank" rel="noopener noreferrer">
                <span style={{ display: 'flex', width: 16, height: 16 }}><WhatsAppIcon /></span>WhatsApp
              </a>
            </div>
          </div>
        </Reveal>
        <Reveal delay={100} className="u1-formcard">
          <h2>Send Enquiry</h2>
          <EnquiryForm serviceNames={serviceNames(services)} />
        </Reveal>
      </div>
    </section>
  </>
);
