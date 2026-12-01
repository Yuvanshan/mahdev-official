import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { usePrefersReducedMotion } from './motion';
import { Reveal } from './MainReveal';
import { SectionHead } from './SectionHead';

const AUTOPLAY_MS = 3500;

// Scroll-snap carousel of published testimonials; autoplays every 3.5s unless hovered, focused or reduced motion.
export const Testimonials: React.FC = () => {
  const { testimonials } = useFirestoreDataContext();
  const trackRef = useRef<HTMLUListElement>(null);
  const pausedRef = useRef(false);
  const reduced = usePrefersReducedMotion();

  const items = useMemo(
    () =>
      (testimonials ?? [])
        .filter((t) =>
          t.isPublished === true &&
          !t.isHidden &&
          t.status !== 'archived' &&
          ((t.divisionId || t.division) === 'mahdev' || (t.divisionId || t.division) === 'main')
        )
        .map((t) => ({
          id: t.id,
          name: t.customerName || t.authorName || t.author || '',
          role: [t.role, t.company].filter(Boolean).join(', '),
          text: t.message || t.quote || t.text || '',
          rating: Math.max(0, Math.min(5, Math.round(t.rating || 0))),
        }))
        .filter((t) => t.text),
    [testimonials]
  );

  // Move one slide; wrap to the start from the end (and to the end from the start).
  const step = useCallback((direction: 1 | -1) => {
    const track = trackRef.current;
    const slide = track?.firstElementChild as HTMLElement | null;
    if (!track || !slide) return;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    const atStart = track.scrollLeft <= 4;
    const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
    if (direction === 1 && atEnd) track.scrollTo({ left: 0, behavior });
    else if (direction === -1 && atStart) track.scrollTo({ left: track.scrollWidth, behavior });
    else track.scrollBy({ left: direction * slide.clientWidth, behavior });
  }, [reduced]);

  useEffect(() => {
    if (reduced || items.length < 2) return;
    const timer = window.setInterval(() => { if (!pausedRef.current) step(1); }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [reduced, items.length, step]);

  if (items.length === 0) return null;
  const pause = (value: boolean) => () => { pausedRef.current = value; };

  return (
    <section className="mw-section mw-bg-secondary" aria-labelledby="testimonials-heading">
      <div className="mw-c">
        <Reveal>
          <SectionHead eyebrow="Testimonials" title="What clients say" id="testimonials-heading" />
        </Reveal>
        <div
          className="mw-slider"
          role="region"
          aria-roledescription="carousel"
          aria-label="Client testimonials"
          onMouseEnter={pause(true)}
          onMouseLeave={pause(false)}
          onFocus={pause(true)}
          onBlur={pause(false)}
        >
          <ul ref={trackRef} className="mw-slider__track" tabIndex={0} aria-label="Testimonials">
            {items.map((t, i) => (
              <li key={t.id} className="mw-slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`}>
                <figure className="mw-quote" style={{ margin: 0 }}>
                  <div>
                    <Quote className="mw-quote__mark" aria-hidden="true" />
                    {t.rating > 0 && (
                      <div className="mw-stars" role="img" aria-label={`${t.rating} out of 5`}>
                        {Array.from({ length: t.rating }, (_, n) => <Star key={n} aria-hidden="true" />)}
                      </div>
                    )}
                    <blockquote className="mw-quote__text" style={{ margin: '0 0 24px' }}>“{t.text}”</blockquote>
                  </div>
                  <figcaption className="mw-quote__who">
                    <p className="mw-quote__name">{t.name}</p>
                    {t.role && <p className="mw-quote__role">{t.role}</p>}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          {items.length > 1 && (
            <div className="mw-slider__nav">
              <button type="button" className="mw-slider__btn" aria-label="Previous testimonial" onClick={() => step(-1)}><ChevronLeft aria-hidden="true" /></button>
              <button type="button" className="mw-slider__btn" aria-label="Next testimonial" onClick={() => step(1)}><ChevronRight aria-hidden="true" /></button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
