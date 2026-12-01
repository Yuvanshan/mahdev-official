import React from 'react';
import { Mail, Phone } from 'lucide-react';
import { SEOHead } from '../../components/layout/SEOHead';
import { Reveal, useParallax } from '../../components/portfolio/motion';
import { OptimizedImage } from '../../components/ui/OptimizedImage';
import { HeroVideoBackground } from '../../components/common/HeroVideoBackground';
import { useDivisionHeroMedia } from '../../hooks/useDivisionHeroMedia';
import { COMPANY_INFO, getMailtoLink, getTelLink } from '../../config/company';
import { DIVISIONS } from '../../config/divisions';
import { DIVISION_SITE_BRANDING, DIVISION_SITE_IDS, getDivisionSiteHref } from '../../config/divisionSites';
import { CANONICAL_SITE_ORIGIN } from '../../config/site';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { divisionSeo } from './seo';
import { legalPages, siteIdentity } from './site';
import { DivisionAccountLink } from '../../components/common/DivisionAccountLink';
import { DivisionStatisticsSection } from '../../components/common/DivisionStatisticsSection';
import { DivisionTestimonialsSection } from '../../components/common/DivisionTestimonialsSection';

interface TravelsViewProps {
  onNavigate: (route: string) => void;
}

// Temporary "Coming Soon" page for Mahdev Travels; the full site returns later.
export const TravelsView: React.FC<TravelsViewProps> = () => {
  const { companySettings } = useFirestoreDataContext();
  const bgRef = useParallax<HTMLDivElement>(0.15);
  const heroMedia = useDivisionHeroMedia('travels');
  const email = companySettings?.email || COMPANY_INFO.email;
  const phone = companySettings?.primaryPhone || COMPANY_INFO.primaryPhone;
  const otherSites = DIVISION_SITE_IDS.filter((id) => id !== 'travels');

  return (
    <div className="travels-site relative flex min-h-[100svh] flex-col bg-[#1D0E40] text-white">
      <SEOHead
        title={divisionSeo.title}
        description={divisionSeo.description}
        canonicalUrl={`${divisionSeo.canonicalOrigin}/`}
      />

      <header className="absolute inset-x-0 top-0 z-20 flex justify-end px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8">
        <DivisionAccountLink className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/40 bg-black/20 px-4 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" />
      </header>

      <section className="relative isolate flex flex-1 items-center justify-center overflow-hidden px-4 py-24 text-center sm:px-8">
        <div ref={bgRef} className="absolute inset-0 -z-10 will-change-transform">
          {heroMedia ? (
            <HeroVideoBackground
              videoUrl={heroMedia.type === 'video' ? heroMedia.url : undefined}
              imageUrl={heroMedia.type === 'image' ? heroMedia.url : heroMedia.poster}
              posterImageUrl={heroMedia.poster}
              title={siteIdentity.name}
              overlayGradient="subtle"
            />
          ) : (
            <OptimizedImage
              src={DIVISIONS.travels.imageUrl || ''}
              alt=""
              className="h-full w-full object-cover"
              loading="eager"
              sizes="100vw"
            />
          )}
        </div>
        <div className="absolute inset-0 -z-10 bg-[#1D0E40]/70" />

        <Reveal className="mx-auto max-w-3xl">
          <img src={siteIdentity.logoPath} alt={siteIdentity.name} className="mx-auto h-20 w-auto sm:h-24" />
          <h1 className="mt-8 font-editorial text-5xl font-medium tracking-tight sm:text-7xl">Coming Soon</h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-white/85 sm:text-lg">{siteIdentity.description}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a
              href={getMailtoLink(email, 'Notify me when Mahdev Travels launches')}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#FAF9FC] px-6 py-3 text-sm font-bold text-[#2B55F5] transition hover:bg-[#2B55F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF9FC]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" /> Email us to be notified
            </a>
            <a
              href={getTelLink(phone)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/50 px-6 py-3 text-sm font-bold transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Phone className="h-4 w-4" aria-hidden="true" /> {phone}
            </a>
          </div>
        </Reveal>
      </section>
      <DivisionStatisticsSection divisionId="travels" />
      <DivisionTestimonialsSection divisionId="travels" title="What our travelers say" />

      <footer className="border-t border-white/10 bg-[#1D0E40] px-[var(--page-gutter)] py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-5 text-center">
          <nav aria-label="Other Mahdev sites">
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
              <li>
                <a className="text-white/80 hover:text-white" href={CANONICAL_SITE_ORIGIN}>Mahdev Pvt Ltd</a>
              </li>
              {otherSites.map((id) => (
                <li key={id}>
                  <a className="text-white/80 hover:text-white" href={getDivisionSiteHref(id)}>
                    {DIVISION_SITE_BRANDING[id].shortName}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="text-xs text-white/60">{legalPages.copyright}</p>
        </div>
      </footer>
    </div>
  );
};
