import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Quote, Star } from 'lucide-react';
import type { U1Review } from './data';
import { REVIEW_INTERVAL_MS } from './motion';
import { useCarousel } from './hooks';
import { SectionTitle } from './ui';

const PER_PAGE = 3;

const Stars: React.FC<{ value: number }> = ({ value }) => (
  <span className="u1-stars" role="img" aria-label={`${value} out of 5`}>
    {Array.from({ length: Math.round(value) }, (_, i) => <Star key={i} aria-hidden="true" />)}
  </span>
);

/** Testimonials saved for U1: three per page, 5s autoplay, 24px slide between pages. Skipped when there are none. */
export const Reviews: React.FC<{ reviews: U1Review[] }> = ({ reviews }) => {
  const [paused, setPaused] = useState(false);
  const pages = Math.ceil(reviews.length / PER_PAGE);
  const { index, direction, next, prev } = useCarousel(pages, REVIEW_INTERVAL_MS, !paused);
  if (reviews.length === 0) return null;

  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  const visible = reviews.slice(index * PER_PAGE, index * PER_PAGE + PER_PAGE);

  return (
    <section className="u1-section u1-band" aria-labelledby="u1-reviews-h" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="u1-bleed">
        <div className="u1-rv__head">
          <SectionTitle id="u1-reviews-h">Trusted by Our Clients</SectionTitle>
          <div className="u1-rv__rating">
            <b>{average.toFixed(1)}</b>
            <Stars value={average} />
            <span>Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</span>
          </div>
        </div>
        <div className="u1-rv__clip">
          <ul className="u1-rv__grid" key={index} data-dir={direction}>
            {visible.map((review) => (
              <li key={review.id} className="u1-rv__card">
                <div>
                  <div className="u1-rv__top">
                    <Stars value={review.rating} />
                    <Quote aria-hidden="true" />
                  </div>
                  <p className="u1-rv__text">“{review.text}”</p>
                </div>
                <div className="u1-rv__by">
                  <span className="u1-avatar">{review.avatarUrl ? <img src={review.avatarUrl} alt="" loading="lazy" /> : review.name.charAt(0)}</span>
                  <div>
                    <h3 className="u1-rv__name">{review.name}</h3>
                    {review.date && <span className="u1-rv__date">{review.date}</span>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        {pages > 1 && (
          <div className="u1-rv__nav">
            <button type="button" className="u1-round" aria-label="Previous reviews" onClick={prev}><ArrowLeft aria-hidden="true" /></button>
            <button type="button" className="u1-round" aria-label="Next reviews" onClick={next}><ArrowRight aria-hidden="true" /></button>
          </div>
        )}
      </div>
    </section>
  );
};
