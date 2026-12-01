import React from 'react';
import { ArrowRight, LayoutGrid } from 'lucide-react';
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
            {headingLines[0]}{' '}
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
        </div>
      </div>
    </section>
  );
};
