import React, { useState } from 'react';
import { SEOHead } from '../../components/layout/SEOHead';
import { divisionSeo } from './seo';
import { ITHeader } from './ITHeader';
import { ITHero } from './ITHero';
import { ITProjects } from './ITProjects';
import { ITScrollSlider } from './ITScrollSlider';
import { ITTopButton } from './ITTopButton';
import { ITContact } from './ITContact';
import { ITFooter } from './ITFooter';
import { ITQuoteModal } from './ITQuoteModal';
import { useITProjects } from './useITProjects';
import { useDivisionHeroMedia } from '../../hooks/useDivisionHeroMedia';
import './it.css';

interface ITViewProps {
  onNavigate: (route: string) => void;
}

export const ITView: React.FC<ITViewProps> = ({ onNavigate }) => {
  const { projects, loading } = useITProjects();
  const [quoteOpen, setQuoteOpen] = useState(false);
  const openQuote = () => setQuoteOpen(true);
  const lead = projects[0];
  const heroMedia = useDivisionHeroMedia('it');

  return (
    <div className="it-site itx">
      <SEOHead title={divisionSeo.title} description={divisionSeo.description} canonicalUrl={`${divisionSeo.canonicalOrigin}/`} />
      <ITHeader onNavigate={onNavigate} onQuote={openQuote} />
      <div>
        <ITHero image={lead?.cover} imageAlt={lead?.title} onQuote={openQuote} media={heroMedia} />
        <ITScrollSlider projects={projects} />
        <ITProjects projects={projects} loading={loading} onNavigate={onNavigate} />
        <ITContact />
      </div>
      <ITFooter onNavigate={onNavigate} />
      <ITTopButton />
      <ITQuoteModal open={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </div>
  );
};
