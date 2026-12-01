import React from 'react';
import { SEOHead } from '../../components/layout/SEOHead';
import { divisionSeo } from './seo';
import { ITHeader } from './ITHeader';
import { ITHero } from './ITHero';
import { ITProjects } from './ITProjects';
import { ITScrollSlider } from './ITScrollSlider';
import { ITTopButton } from './ITTopButton';
import { ITContact } from './ITContact';
import { ITFooter } from './ITFooter';
import { DivisionStatisticsSection } from '../../components/common/DivisionStatisticsSection';
import { DivisionTestimonialsSection } from '../../components/common/DivisionTestimonialsSection';
import { useITProjects } from './useITProjects';
import { useDivisionHeroMedia } from '../../hooks/useDivisionHeroMedia';
import './it.css';

interface ITViewProps {
  onNavigate: (route: string) => void;
}

export const ITView: React.FC<ITViewProps> = ({ onNavigate }) => {
  const { projects, loading } = useITProjects();
  const lead = projects[0];
  const heroMedia = useDivisionHeroMedia('it');

  return (
    <div className="it-site itx">
      <SEOHead title={divisionSeo.title} description={divisionSeo.description} canonicalUrl={`${divisionSeo.canonicalOrigin}/`} />
      <ITHeader onNavigate={onNavigate} />
      <div>
        <ITHero image={lead?.cover} imageAlt={lead?.title} media={heroMedia} />
        <DivisionStatisticsSection divisionId="it" />
        <ITScrollSlider projects={projects} />
        <ITProjects projects={projects} loading={loading} onNavigate={onNavigate} />
        <DivisionTestimonialsSection divisionId="it" title="What our IT clients say" />
        <ITContact />
      </div>
      <ITFooter onNavigate={onNavigate} />
      <ITTopButton />
    </div>
  );
};
