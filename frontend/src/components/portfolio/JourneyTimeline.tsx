import React, { useMemo } from 'react';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { Reveal } from './MainReveal';
import { SectionHead } from './SectionHead';

// Centre-line timeline of published milestones; rows alternate sides on wide screens and pop in one by one.
export const JourneyTimeline: React.FC = () => {
  const { milestones, homepageConfig } = useFirestoreDataContext();
  const cms = homepageConfig?.milestones;

  const items = useMemo(
    () =>
      (milestones ?? [])
        .filter((m) => m && m.isPublished !== false && m.status !== 'draft' && m.status !== 'archived')
        .sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999) || (parseInt(a.year, 10) || 0) - (parseInt(b.year, 10) || 0)),
    [milestones]
  );

  // Nothing published (or section switched off in the CMS): skip the section entirely.
  if (cms?.enabled === false || items.length === 0) return null;

  return (
    <section id="journey" className="mw-section mw-bg-primary" aria-labelledby="journey-heading">
      <div className="mw-c">
        <Reveal>
          <SectionHead eyebrow={cms?.badge || 'Our journey'} title={cms?.title || 'A journey worth celebrating'} id="journey-heading" description={cms?.subtitle} />
        </Reveal>
        <div className="mw-timeline">
          <div className="mw-timeline__line" aria-hidden="true" />
          <ol className="mw-timeline__rows">
            {items.map((item, index) => (
              <Reveal key={item.id || `${item.year}-${item.title}`} as="li" from="pop" delayMs={(index % 4) * 100} className="mw-row">
                <span className="mw-row__dot" aria-hidden="true" />
                <div className="mw-row__text">
                  <span className="mw-row__year">{item.year}</span>
                  <h3 className="mw-row__title">{item.title}</h3>
                  {item.description && <p className="mw-row__desc">{item.description}</p>}
                </div>
                <div className="mw-row__spacer" aria-hidden="true" />
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
