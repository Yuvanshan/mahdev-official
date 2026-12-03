import React from 'react';
import type { SWSService } from '../../data/swsData';
import { getSwsImageAlt } from '../../data/swsLocalSeo';
import { optimizedImageSrcSet, optimizedImageUrl } from '../../utils/optimizedImage';

const FEATURES = [
  { title: 'Made for your moment', text: 'Every setup is shaped around your style, traditions, and venue.' },
  { title: 'One coordinated team', text: 'Planning, décor, florals, and rentals work together seamlessly.' },
  { title: 'Care in every detail', text: 'Finishes are considered, coordinated, and carefully installed.' },
  { title: 'A calm, dependable process', text: 'Clear communication and thoughtful preparation from start to finish.' },
];

const INTRO = 'From the first conversation to the final flourish, our team brings event styling, florals, and rentals together around your celebration.';

/** Hand-drawn curved arrow that points from the copy to the wide photo (decorative). */
const SwirlArrow: React.FC = () => (
  <svg className="sws-why__swirl" viewBox="0 0 154 71" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
    <path d="M3 8c32-9 66-6 70 14 3 15-24 14-22 3 2-11 33-4 64 28" />
    <path d="M118 36l23 21-31 2" />
  </svg>
);

/** Scatter of small gold dots at the foot of the square photo (decorative). */
const GoldDots: React.FC = () => (
  <svg className="sws-why__dots" viewBox="0 0 150 134" fill="currentColor" aria-hidden="true">
    <circle cx="140" cy="20" r="6" /><circle cx="148" cy="42" r="3" /><circle cx="112" cy="70" r="7" />
    <circle cx="130" cy="96" r="5" /><circle cx="96" cy="112" r="6" /><circle cx="140" cy="124" r="4" />
    <circle cx="70" cy="126" r="5" />
  </svg>
);

const imageOf = (service: SWSService) => service.imageUrl || service.gallery[0] || '';
// Photos are uploaded at full size; serve resized AVIF/WebP instead (2-3 MB each otherwise).
const imageProps = (service: SWSService, width: 640 | 1080) => {
  const src = imageOf(service);
  return { src: optimizedImageUrl(src, width), srcSet: optimizedImageSrcSet(src) };
};

/** "Why choose us": lead copy and a square photo on the left, wide photo and four points on the right. */
export const WhySection: React.FC<{ services: SWSService[] }> = ({ services }) => {
  const [first, second] = services;
  return (
    <section id="sws-why" className="sws-why">
      <div className="sws-container">
        <div className="sws-why__row">
          <div className="sws-why__left">
            <h2 className="sws-h2 sws-gradient-text">Thoughtful details. Beautifully brought together.</h2>
            <p><strong>Because your celebration deserves more than just decoration — it deserves perfection.</strong> {INTRO}</p>
            {second && (
              <img className="sws-why__square" {...imageProps(second, 640)} sizes="(max-width: 640px) 90vw, 400px" alt={getSwsImageAlt(second.name, second.tagline)} loading="lazy" decoding="async" width={400} height={400} />
            )}
            <GoldDots />
          </div>
          <div className="sws-why__right">
            <SwirlArrow />
            {first && (
              <img className="sws-why__wide" {...imageProps(first, 1080)} sizes="(max-width: 1024px) 90vw, 746px" alt={getSwsImageAlt(first.name, first.tagline)} loading="lazy" decoding="async" width={746} height={280} />
            )}
            <div className="sws-why__feature-panel">
              <ul className="sws-why__features">
                {FEATURES.map(({ title, text }) => (
                  <li key={title}>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
