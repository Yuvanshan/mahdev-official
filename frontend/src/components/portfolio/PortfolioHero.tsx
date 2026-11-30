import React, { useMemo } from 'react';
import { ArrowRight, LayoutGrid } from 'lucide-react';
import { COMPANY_INFO } from '../../config/company';
import { DIVISION_LIST } from '../../config/divisions';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { OptimizedImage } from '../ui/OptimizedImage';
import { scrollToSection } from './useMainSite';

interface PortfolioHeroProps {
  eyebrow: string;
  /** Two lines: the second is set in the accent colour. */
  headingLines: [string, string];
  intro: string;
  ctaLabel: string;
  secondaryLabel: string;
}

// Full-height hero: static image under a left-to-right tint, staggered fade-up on load, three counts.
export const PortfolioHero: React.FC<PortfolioHeroProps> = ({ eyebrow, headingLines, intro, ctaLabel, secondaryLabel }) => {
  const { portfolio } = useFirestoreDataContext();
  // Counts come from real data; the projects stat is left out until works have loaded.
  const stats = useMemo(() => {
    const list = [
      { value: String(DIVISION_LIST.length), label: 'Divisions' },
      { value: String(Object.keys(COMPANY_INFO.offices).length), label: 'Offices' },
    ];
    const works = portfolio.filter((p) => p.status !== 'archived').length;
    if (works > 0) list.push({ value: `${works}`, label: 'Projects' });
    return list;
  }, [portfolio]);

  return (
    <section className="mw-hero" aria-label="Introduction">
      <div className="mw-hero__bg">
        <OptimizedImage
          src="/assets/hero_landing_poster.webp"
          alt=""
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
        />
      </div>
      <div className="mw-c">
        <div className="mw-hero__inner">
          <div className="mw-hero__eyebrow mw-fade-up" style={{ animationDelay: '0.1s' }}>
            <i aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>
          <h1 className="mw-h1 mw-fade-up" style={{ animationDelay: '0.2s' }}>
            {headingLines[0]}
            <br />
            <span className="mw-accent-text">{headingLines[1]}</span>
          </h1>
          <p className="mw-hero__lede mw-fade-up" style={{ animationDelay: '0.3s' }}>{intro}</p>
          <div className="mw-hero__cta mw-fade-up" style={{ animationDelay: '0.4s' }}>
            <a href="#portfolio" className="mw-btn mw-btn--accent mw-btn--lg" onClick={(e) => { e.preventDefault(); scrollToSection('portfolio'); }}>
              {ctaLabel} <ArrowRight aria-hidden="true" />
            </a>
            <a href="#divisions" className="mw-btn mw-btn--ghost-light mw-btn--lg" onClick={(e) => { e.preventDefault(); scrollToSection('divisions'); }}>
              <LayoutGrid aria-hidden="true" /> {secondaryLabel}
            </a>
          </div>
          <div className="mw-hero__stats mw-fade-up" style={{ animationDelay: '0.5s' }}>
            {stats.map((s) => (
              <div key={s.label}>
                <p className="mw-hero__stat-value">{s.value}</p>
                <p className="mw-hero__stat-label">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
