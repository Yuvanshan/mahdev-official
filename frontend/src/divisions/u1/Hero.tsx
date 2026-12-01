import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { U1_PRIMARY_HEADING } from '../../data/u1LocalSeo';
import { HERO_INTERVAL_MS } from './motion';
import { useCarousel } from './hooks';
import { HeroVideoBackground } from '../../components/common/HeroVideoBackground';
import { OptimizedImage } from '../../components/ui/OptimizedImage';
import type { HeroMedia } from '../../types/firestore';

export interface HeroSlide {
  id: string;
  src: string;
  alt: string;
  /** Upper line (caps, serif). */
  title: string;
  /** Italic accent line in egg yellow. */
  accent: string;
}

/** Full-width crossfade slider: 5s autoplay, 1.4s fade, 0.7s text fade; pauses on hover or focus. */
export const Hero: React.FC<{ slides: HeroSlide[]; /** Admin-set image or video; replaces the slider when present. */ media?: HeroMedia | null }> = ({ slides, media }) => {
  const [paused, setPaused] = useState(false);
  const [tall, setTall] = useState<Record<string, boolean>>({});
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  );
  React.useEffect(() => {
    const viewport = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobileViewport(viewport.matches);
    update();
    viewport.addEventListener('change', update);
    return () => viewport.removeEventListener('change', update);
  }, []);
  const visibleSlides = isMobileViewport ? slides.slice(0, 1) : slides;
  const { index, previous, next, prev, goTo } = useCarousel(visibleSlides.length, HERO_INTERVAL_MS, !paused && !isMobileViewport);

  if (media) {
    // One fixed backdrop (video honours reduced motion and data saver inside HeroVideoBackground); the copy comes from the first slide.
    const copy = slides[0];
    return (
      <section className="u1-hero" aria-label="Featured work">
        <h1 className="u1-sr">{U1_PRIMARY_HEADING}</h1>
        <div className="u1-hero__slide is-active">
          <HeroVideoBackground
            videoUrl={media.type === 'video' ? media.url : undefined}
            imageUrl={media.type === 'image' ? media.url : media.poster}
            posterImageUrl={media.poster}
            title="U1 Studio"
            overlayGradient="subtle"
          />
          {copy && (
            <div className="u1-hero__copy" aria-hidden="true">
              <div className="u1-hero__lines">
                <span className="u1-hero__line">{copy.title}</span>
                <span className="u1-hero__line u1-hero__line--accent">{copy.accent}</span>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      className="u1-hero"
      aria-roledescription="carousel"
      aria-label="Featured work"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <h1 className="u1-sr">{U1_PRIMARY_HEADING}</h1>
      {visibleSlides.map((slide, i) => (
        <div key={slide.id} className={`u1-hero__slide ${i === index ? 'is-active' : i === previous ? 'is-prev' : ''}`} aria-hidden={i !== index}>
          <OptimizedImage
            className={`u1-hero__img ${tall[slide.id] ? 'is-tall' : ''}`}
            src={slide.src}
            alt={i === index ? slide.alt : ''}
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
            sizes="(max-width: 767px) 100vw, 1920px"
            onLoad={(event) => {
              const { naturalWidth, naturalHeight } = event.currentTarget;
              if (naturalHeight > naturalWidth * 1.1) setTall((state) => ({ ...state, [slide.id]: true }));
            }}
          />
          <div className="u1-hero__scrim" />
          <div className="u1-hero__copy" aria-hidden="true">
            <div className="u1-hero__lines">
              <span className="u1-hero__line">{slide.title}</span>
              <span className="u1-hero__line u1-hero__line--accent">{slide.accent}</span>
            </div>
          </div>
        </div>
      ))}
      <div className="u1-hero__ctrl">
        {visibleSlides.length > 1 && (
          <div className="u1-hero__dots">
            {visibleSlides.map((slide, i) => (
              <button key={slide.id} type="button" className="u1-hero__dot" aria-label={`Go to slide ${i + 1}`} aria-current={i === index} onClick={() => goTo(i)} />
            ))}
          </div>
        )}
        {visibleSlides.length > 1 && (
          <div className="u1-hero__arrows">
            <button type="button" className="u1-hero__arrow" aria-label="Previous slide" onClick={prev}><ChevronLeft aria-hidden="true" /></button>
            <button type="button" className="u1-hero__arrow" aria-label="Next slide" onClick={next}><ChevronRight aria-hidden="true" /></button>
          </div>
        )}
      </div>
    </section>
  );
};
