import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
import { U1_SERVICE_HIGHLIGHTS } from '../../data/u1LocalSeo';
import { Reveal, SectionTitle } from './ui';

const pad = (value: number) => String(value + 1).padStart(2, '0');
/** The tab shows the short lead of each long SEO heading; the panel shows the full one. */
const shortLabel = (heading: string) => heading.split(' – ')[0];

/** Numbered list (serif 01 to 06) beside one panel; the panel text swaps with a 0.22s blur-in. Uses the existing U1 highlight copy. */
export const WhyStepper: React.FC = () => {
  const [active, setActive] = useState(0);
  const last = U1_SERVICE_HIGHLIGHTS.length - 1;
  const current = U1_SERVICE_HIGHLIGHTS[active];

  // Arrow keys move between tabs, as the tabs pattern expects.
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') setActive((v) => (v === last ? 0 : v + 1));
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') setActive((v) => (v === 0 ? last : v - 1));
    else return;
    event.preventDefault();
  };

  return (
    <section className="u1-section u1-band" aria-labelledby="u1-why-h">
      <div className="u1-bleed u1-why">
        <SectionTitle id="u1-why-h" centered>Why U1 Studio</SectionTitle>
        <div style={{ height: 40 }} />
        <Reveal className="u1-why__grid">
          <div className="u1-why__tabs" role="tablist" aria-orientation="vertical" onKeyDown={onKeyDown}>
            {U1_SERVICE_HIGHLIGHTS.map((item, i) => (
              <button
                key={item.heading}
                type="button"
                role="tab"
                id={`u1-why-tab-${i}`}
                aria-selected={i === active}
                aria-controls="u1-why-panel"
                tabIndex={i === active ? 0 : -1}
                className="u1-why__tab"
                onClick={() => setActive(i)}
              >
                <span>
                  <span className="u1-why__num">{pad(i)}</span>
                  <span className="u1-why__label">{shortLabel(item.heading)}</span>
                </span>
                <ChevronRight aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="u1-why__panel" role="tabpanel" id="u1-why-panel" aria-labelledby={`u1-why-tab-${active}`}>
            <div className="u1-why__body" key={active}>
              <h3 className="u1-why__title">{current.heading}</h3>
              <p className="u1-why__text">{current.body}</p>
            </div>
            <div className="u1-why__foot">
              <span className="u1-why__count">{active + 1} of {U1_SERVICE_HIGHLIGHTS.length}</span>
              <div className="u1-why__arrows">
                <button type="button" className="u1-round u1-round--36" aria-label="Previous" onClick={() => setActive((v) => (v === 0 ? last : v - 1))}><ArrowLeft aria-hidden="true" /></button>
                <button type="button" className="u1-round u1-round--36" aria-label="Next" onClick={() => setActive((v) => (v === last ? 0 : v + 1))}><ArrowRight aria-hidden="true" /></button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
