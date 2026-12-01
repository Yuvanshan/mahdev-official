import React from 'react';
import { SEOHead } from '../components/layout/SEOHead';
import { AboutSection } from '../components/portfolio/AboutSection';
import { ContactBand } from '../components/portfolio/ContactBand';
import { DivisionsShowcase } from '../components/portfolio/DivisionsShowcase';
import { FeaturedProjects } from '../components/portfolio/FeaturedProjects';
import { JourneyTimeline } from '../components/portfolio/JourneyTimeline';
import { MainFooter } from '../components/portfolio/MainFooter';
import { MainHeader } from '../components/portfolio/MainHeader';
import { PortfolioHero } from '../components/portfolio/PortfolioHero';
import { Testimonials } from '../components/portfolio/Testimonials';
import { DivisionStatisticsSection } from '../components/common/DivisionStatisticsSection';
import '../components/portfolio/mainSite.css';
import { HOME_DESCRIPTION, HOME_TITLE } from '../config/site';

interface PortfolioViewProps {
  onNavigate: (route: string) => void;
}

// Main-site page: own header and footer (App.tsx skips the shared chrome for it), then
// hero, about, divisions, works, journey, testimonials and a closing call to action.
export const PortfolioView: React.FC<PortfolioViewProps> = ({ onNavigate }) => (
  <div className="mw">
    <SEOHead title={HOME_TITLE} description={HOME_DESCRIPTION} canonicalUrl="/" />
    <MainHeader onNavigate={onNavigate} />
    <section>
      <PortfolioHero
        eyebrow="Mahdev Pvt Ltd · Sri Lanka"
        headingLines={['A portfolio of work', 'made to matter.']}
        intro="Explore selected projects across our specialist divisions, the people behind them, and the milestones that brought Mahdev here."
        ctaLabel="View the portfolio"
        secondaryLabel="Our divisions"
      />
      <DivisionStatisticsSection divisionId="mahdev" />
      <AboutSection onNavigate={onNavigate} />
      <DivisionsShowcase />
      <FeaturedProjects onNavigate={onNavigate} />
      <JourneyTimeline />
      <Testimonials />
      <ContactBand onNavigate={onNavigate} />
    </section>
    <MainFooter onNavigate={onNavigate} />
  </div>
);
