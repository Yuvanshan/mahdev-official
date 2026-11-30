import React from 'react';
import { ChevronUp } from 'lucide-react';
import { useScrolledPast } from './hooks';

/** Round back-to-top button, fixed bottom right, shown after 100px of scroll. */
export const ITTopButton: React.FC = () => {
  const visible = useScrolledPast(100);
  return (
    <button type="button" className={`itx-top ${visible ? 'is-visible' : ''}`} aria-label="Back to top" tabIndex={visible ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>
      <ChevronUp aria-hidden="true" />
    </button>
  );
};
