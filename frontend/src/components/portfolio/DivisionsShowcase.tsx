import React from 'react';
import { ArrowRight } from 'lucide-react';
import { DIVISION_LIST } from '../../config/divisions';
import { getDivisionSiteHref } from '../../config/divisionSites';
import { IconRenderer } from '../ui/IconRenderer';
import { Reveal } from './MainReveal';
import { SectionHead } from './SectionHead';

// One whole-card link per division; the card flips to the dark tone on hover.
export const DivisionsShowcase: React.FC = () => (
  <section id="divisions" className="mw-section mw-bg-secondary" aria-labelledby="divisions-heading">
    <div className="mw-c">
      <Reveal>
        <SectionHead eyebrow="Our divisions" title="Specialist teams. Distinct points of view." id="divisions-heading" />
      </Reveal>
      <div className="mw-cards">
        {DIVISION_LIST.map((division, index) => (
          <Reveal key={division.id} delayMs={(index % 4) * 100 + 200}>
            <a href={getDivisionSiteHref(division.id)} className="mw-card">
              <div className="mw-card__icon"><IconRenderer name={division.iconName} /></div>
              <h3 className="mw-card__title">{division.name}</h3>
              <p className="mw-card__text">{division.tagline}</p>
              <span className="mw-card__more">Visit {division.shortName} <ArrowRight aria-hidden="true" /></span>
            </a>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
