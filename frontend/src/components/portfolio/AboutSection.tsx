import React, { useMemo } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { COMPANY_INFO } from '../../config/company';
import { DIVISION_LIST } from '../../config/divisions';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { OptimizedImage } from '../ui/OptimizedImage';
import { Reveal } from './MainReveal';

interface AboutSectionProps {
  onNavigate: (route: string) => void;
}

// Image with a corner frame and badge beside the company text; the two halves slide in from opposite sides.
export const AboutSection: React.FC<AboutSectionProps> = ({ onNavigate }) => {
  const { milestones } = useFirestoreDataContext();
  // Keep the requested 5+ years claim visible even when milestone data is unavailable.
  const years = useMemo(() => {
    const first = Math.min(...milestones.filter((m) => m.isPublished !== false).map((m) => parseInt(m.year, 10)).filter(Number.isFinite));
    return Number.isFinite(first) ? Math.max(5, new Date().getFullYear() - first) : 5;
  }, [milestones]);
  const headline = COMPANY_INFO.tagline.split('|').map((part) => part.trim()).join(', ');

  return (
    <section id="about" className="mw-section" aria-labelledby="about-heading">
      <div className="mw-c">
        <div className="mw-about">
          <Reveal from="left" threshold={0.2}>
            <div className="mw-about__media">
              <div className="mw-about__frame">
                <div className="mw-about__img">
                  <OptimizedImage src={DIVISION_LIST[0].imageUrl || DIVISION_LIST[0].image || '/assets/hero_main_poster.webp'} alt="" sizes="(min-width: 1024px) 50vw, 100vw" />
                </div>
                {years > 0 && (
                  <div className="mw-about__badge">
                    <strong>{years}+</strong>
                    <span>Years of Excellence</span>
                  </div>
                )}
              </div>
              <div className="mw-about__corner" aria-hidden="true" />
            </div>
          </Reveal>
          <Reveal from="right" delayMs={200} threshold={0.2}>
            <span className="mw-eyebrow">About Mahdev</span>
            <h2 id="about-heading" className="mw-h2">{headline}</h2>
            <p className="mw-muted">{COMPANY_INFO.description}</p>
            <ul className="mw-checks">
              {DIVISION_LIST.map((d) => (
                <li key={d.id}><CheckCircle2 aria-hidden="true" />{d.shortName}</li>
              ))}
            </ul>
            <button type="button" className="mw-btn mw-btn--primary" onClick={() => onNavigate('/about')}>
              Learn more about us <ArrowRight aria-hidden="true" />
            </button>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
