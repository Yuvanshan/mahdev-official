import React, { useState } from 'react';
import { U1_SERVICE_AREA_SUMMARY, getU1ImageAlt } from '../../data/u1LocalSeo';
import type { U1PortfolioItem } from '../../data/u1Data';
import { STACK_INTERVAL_MS } from './motion';
import { pageHref, useCarousel, useInView } from './hooks';
import { Pill, Reveal } from './ui';

/** Position of a card relative to the front one: transform, opacity and z-index per the reference stack. */
function cardStyle(offset: number, count: number, fanned: boolean): React.CSSProperties {
  if (offset === 0) return { zIndex: 30, opacity: 1, transform: 'translate3d(0%, 0px, 0) scale(1) rotate(0deg)', pointerEvents: 'auto' };
  if (offset === 1) {
    return fanned
      ? { zIndex: 20, opacity: 0.75, transform: 'translate3d(22%, -8px, 0) scale(0.88) rotate(4deg)', pointerEvents: 'auto' }
      : { zIndex: 20, opacity: 0, transform: 'translate3d(0%, 0px, 0) scale(0.94) rotate(0deg)', pointerEvents: 'none' };
  }
  if (offset === count - 1) {
    return fanned
      ? { zIndex: 20, opacity: 0.75, transform: 'translate3d(-22%, -8px, 0) scale(0.88) rotate(-4deg)', pointerEvents: 'auto' }
      : { zIndex: 20, opacity: 0, transform: 'translate3d(0%, 0px, 0) scale(0.94) rotate(0deg)', pointerEvents: 'none' };
  }
  return { zIndex: 10, opacity: 0, transform: 'translate3d(0%, -14px, 0) scale(0.8) rotate(0deg)', pointerEvents: 'none' };
}

/** Intro copy beside a fanned stack of four photos that rotates every 4s (0.85s expo ease). */
export const IntroStack: React.FC<{ items: U1PortfolioItem[] }> = ({ items }) => {
  const [paused, setPaused] = useState(false);
  const [ref, fanned] = useInView<HTMLElement>(60);
  const { index, next, prev, goTo } = useCarousel(items.length, STACK_INTERVAL_MS, !paused);

  return (
    <section ref={ref} className="u1-section" aria-labelledby="u1-intro-h">
      <div className="u1-bleed u1-intro__grid">
        <Reveal className="u1-intro__text">
          <h2 id="u1-intro-h" className="u1-intro__h">Every Frame Tells a Story</h2>
          <p className="u1-intro__p">{U1_SERVICE_AREA_SUMMARY}</p>
          <Pill label="Explore Services" href={pageHref('services')} />
        </Reveal>
        {items.length > 0 && (
          <div className="u1-intro__media">
            <div className="u1-stack" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
              {items.map((item, i) => {
                const offset = (i - index + items.length) % items.length;
                const side = offset !== 0 && (offset === 1 || offset === items.length - 1);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`u1-stack__card ${offset === 0 ? 'is-front' : ''}`}
                    style={cardStyle(offset, items.length, fanned)}
                    tabIndex={side ? 0 : -1}
                    aria-hidden={offset !== 0 && !side}
                    aria-label={offset === 0 ? undefined : offset === 1 ? 'Next photo' : 'Previous photo'}
                    onClick={() => (offset === 1 ? next() : offset === items.length - 1 ? prev() : undefined)}
                  >
                    <img src={item.imageUrl} alt={offset === 0 ? getU1ImageAlt(item.title, item.category) : ''} loading="lazy" decoding="async" />
                  </button>
                );
              })}
            </div>
            {items.length > 1 && (
              <div className="u1-stack__dots">
                {items.map((item, i) => (
                  <button key={item.id} type="button" className="u1-stack__dot" aria-label={`View photo ${i + 1}`} aria-current={i === index} onClick={() => goTo(i)} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
