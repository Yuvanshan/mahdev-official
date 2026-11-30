import React from 'react';
import { Star } from 'lucide-react';

interface RatingProps {
  rating: number;
  count?: number;
  /** Star size in px: 14 on cards, 12 on the product page. */
  star?: number;
}

/** Green rating badge plus review count; renders nothing when the product has no rating yet. */
export const Rating: React.FC<RatingProps> = ({ rating, count, star = 14 }) => {
  if (!(rating > 0)) return null;
  const value = Math.min(5, rating);
  return (
    <span className="mx-meta">
      <span className="mx-rating" aria-label={`Rated ${value.toFixed(1)} out of 5`}>
        {value.toFixed(1)} <Star size={star} fill="currentColor" aria-hidden="true" />
      </span>
      {count ? <span className="mx-count">({count.toLocaleString('en-US')})</span> : null}
    </span>
  );
};
