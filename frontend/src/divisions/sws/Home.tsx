import React, { useState } from 'react';
import type { SWSGalleryItem, SWSService } from '../../data/swsData';
import { SWS_PRIMARY_HEADING, SWS_SERVICE_AREA_SUMMARY } from '../../data/swsLocalSeo';
import { HeroVideoBackground } from '../../components/common/HeroVideoBackground';
import { Aos } from './Aos';
import { ServiceStack } from './ServiceStack';
import { WhySection } from './WhySection';
import { siteIdentity } from './site';
import { pageHref, swsGalleryItemHref } from './nav';
import { DivisionStatisticsSection } from '../../components/common/DivisionStatisticsSection';
import { DivisionTestimonialsSection } from '../../components/common/DivisionTestimonialsSection';
import { OptimizedImage } from '../../components/ui/OptimizedImage';
import { SWSLocalSection } from '../../components/sws/SWSLocalSection';
import { prefersReducedMotion } from './hooks';
import { newestListedFirst } from '../../utils/listingOrder';
import { optimizedImageUrl } from '../../utils/optimizedImage';

export const HERO_IMAGE = '/assets/hero_landing_poster.webp';
// Played in order, looping back to the first; files are served untouched (no re-encode).
const SWS_HERO_VIDEOS = [
  { src: '/assets/birthday.mp4', poster: '/assets/sws_hero_birthday_poster.webp' },
  { src: '/assets/baby%20shower.mp4', poster: '/assets/sws_hero_baby_shower_poster.webp' },
  { src: '/assets/big%20girl.mp4', poster: '/assets/sws_hero_big_girl_poster.webp' },
] as const;

interface HomeProps {
  services: SWSService[];
  gallery: SWSGalleryItem[];
  onOpenService: (service: SWSService) => void;
  onBookNow: () => void;
  /** Optional block rendered straight after the hero (the /sws/<slug> landing intro). */
  afterHero?: React.ReactNode;
}

/** Home: event hero, why choose us, sticky service stack, fixed-background statement. */
export const Home: React.FC<HomeProps> = ({ services, gallery, onOpenService, onBookNow, afterHero }) => {
  const recentGallery = newestListedFirst(gallery).slice(0, 3);
  const birthdayService = services.find((service) => /birthday/i.test(service.name));
  const birthdayImage = birthdayService?.imageUrl || birthdayService?.gallery[0];
  const statementImage = birthdayImage || services[1]?.imageUrl || services[0]?.imageUrl || HERO_IMAGE;
  const [heroVideoIndex, setHeroVideoIndex] = useState(0);
  const heroVideo = SWS_HERO_VIDEOS[heroVideoIndex];

  return (
    <>
      <section className="sws-hero">
        <div className="sws-hero__bg" aria-hidden="true">
          <HeroVideoBackground
            key={heroVideo.src}
            videoUrl={heroVideo.src}
            posterImageUrl={heroVideo.poster}
            title="SWS Event Management"
            overlayGradient="none"
            disableOnMobile
            loop={false}
            onVideoEnded={() => setHeroVideoIndex((current) => (current + 1) % SWS_HERO_VIDEOS.length)}
          />
        </div>
        <div className="sws-container sws-hero__wrap">
          <Aos variant="fade-down" duration={450} className="sws-hero__text">
            <h1 className="sws-hero__title" aria-label={SWS_PRIMARY_HEADING}>
              <span className="sws-shine">We Create Moments.</span>
              <br />
              <span className="sws-highlight">You Make Memories.</span>
            </h1>
            <p className="sws-hero__sub">{siteIdentity.description}</p>
            <div className="sws-hero__actions">
              <a className="sws-cta" href={pageHref('explore')}>Explore Events</a>
              <button type="button" className="sws-cta sws-cta--secondary" onClick={onBookNow}>Book Now</button>
            </div>
          </Aos>
        </div>
        <a className="sws-scrolldown" href="#sws-why" aria-label="Scroll to content" onClick={(e) => { e.preventDefault(); document.getElementById('sws-why')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth' }); }}>
          <span>Scroll</span>
          <span className="sws-scrolldown__arrow" aria-hidden="true">↓</span>
        </a>
      </section>

      {afterHero}
      <DivisionStatisticsSection divisionId="sws" className="sws-container" />
      <WhySection services={services} />
      <ServiceStack services={services} onOpen={onOpenService} />
      <section className="sws-home-gallery">
        <div className="sws-container">
          <div className="sws-home-gallery__heading">
            <div>
              <p className="sws-eyebrow">Recent SWS event photographs</p>
              <h2 className="sws-h2">Recent Gallery</h2>
            </div>
            <a href={pageHref('gallery')}>View SWS gallery</a>
          </div>
          {recentGallery.length > 0 ? (
            <div className="sws-home-gallery__grid">
              {recentGallery.map((item) => (
                <a className="sws-home-gallery-item" href={swsGalleryItemHref(item)} key={item.id}>
                  <OptimizedImage
                    src={item.imageUrl}
                    alt={item.imageAlt || `${item.title} — SWS Event Management`}
                    loading="lazy"
                    decoding="async"
                    sizes="(max-width: 700px) 100vw, 33vw"
                  />
                  <span className="sws-home-gallery-item__meta">
                    <strong>{item.title}</strong>
                    <span>{[item.category, item.location].filter(Boolean).join(' · ')}</span>
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <p className="sws-empty">SWS gallery photographs will appear here when available.</p>
          )}
          <div className="sws-home-gallery__links">
            <a href={pageHref('reviews')}>Read customer reviews</a>
          </div>
        </div>
      </section>
      <DivisionTestimonialsSection divisionId="sws" title="What SWS clients say" />
      <section className="sws-home-areas">
        <div className="sws-container">
          <p className="sws-eyebrow">Where we work</p>
          <h2 className="sws-h2">Trincomalee, Colombo and nearby areas</h2>
          <p>{SWS_SERVICE_AREA_SUMMARY}</p>
          <a className="sws-cta" href={pageHref('contact')}>Contact SWS Event Management</a>
        </div>
      </section>
      <SWSLocalSection />

      {/* background-attachment: fixed gives the parallax; the text zooms in over 2.5s. */}
      <section className="sws-statement" style={{ '--sws-statement-img': `url("${optimizedImageUrl(statementImage, 1080)}")` } as React.CSSProperties}>
        <Aos variant="zoom-in" duration={2500} className="sws-container sws-statement__text">
          <span>We Create Moments.</span>
          <div>You Make Memories.</div>
        </Aos>
      </section>
    </>
  );
};
