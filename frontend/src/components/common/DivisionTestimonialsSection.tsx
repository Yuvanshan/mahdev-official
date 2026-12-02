import React, { useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { isSameDivision } from '../../services/firestore/divisions';
import type { StatisticDivisionId } from '../../services/firestore/statistics';

interface DivisionTestimonialsSectionProps {
  divisionId: StatisticDivisionId;
  title?: string;
}

export const DivisionTestimonialsSection: React.FC<DivisionTestimonialsSectionProps> = ({
  divisionId,
  title = 'Client feedback',
}) => {
  const { testimonials } = useFirestoreDataContext();
  const trackRef = useRef<HTMLDivElement>(null);
  const items = useMemo(() => (testimonials || [])
    .filter((item) => {
      const assigned = item.divisionId || item.division;
      const assignedHere = divisionId === 'mahdev'
        ? assigned === 'mahdev' || assigned === 'main'
        : isSameDivision(assigned, divisionId);
      const authorName = String(item.customerName || item.authorName || item.author || '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
      const isSwsBusinessProfileReview = divisionId === 'sws'
        && item.source === 'google'
        && authorName === 'mahdevpvtltd';
      const publiclyApproved = item.source === 'google'
        ? item.isHidden !== true
        : item.isPublished === true;
      return assignedHere && !isSwsBusinessProfileReview && publiclyApproved && item.status !== 'archived';
    })
    .map((item) => ({
      id: item.id,
      name: item.customerName || item.authorName || item.author || 'Client',
      role: [item.role, item.company].filter(Boolean).join(' · '),
      text: item.message || item.quote || item.text || '',
      rating: Math.max(0, Math.min(5, Math.round(Number(item.rating) || 0))),
      source: item.sourceBadge || (item.source === 'google' ? 'Google review' : 'Client testimonial'),
      date: item.date || '',
    }))
    .filter((item) => item.text.trim()), [divisionId, testimonials]);

  if (items.length === 0) return null;

  const step = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.firstElementChild as HTMLElement | null;
    const amount = card ? card.getBoundingClientRect().width + 16 : track.clientWidth * 0.8;
    track.scrollBy({ left: direction * amount, behavior: 'smooth' });
  };

  return (
    <section
      className={`division-testimonials division-testimonials--${divisionId} mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8`}
      aria-labelledby={`${divisionId}-testimonials-title`}
    >
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Reviews</p>
        <h2 id={`${divisionId}-testimonials-title`} className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h2>
        </div>
        {items.length > 1 && (
          <div className="division-testimonials__arrows flex shrink-0 gap-2">
            <button type="button" aria-label="Previous testimonial" onClick={() => step(-1)}>
              <ChevronLeft aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next testimonial" onClick={() => step(1)}>
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <div ref={trackRef} className="division-testimonials__track">
        {items.map((item) => (
          <figure key={item.id} className="division-testimonials__card">
            {item.rating > 0 && (
              <div className="flex gap-1" role="img" aria-label={`${item.rating} out of 5 stars`}>
                {Array.from({ length: item.rating }, (_, index) => <Star key={index} aria-hidden="true" className="h-4 w-4 fill-amber-400 text-amber-500" />)}
              </div>
            )}
            <blockquote className="mt-4 flex-1 text-sm leading-6 text-slate-700">“{item.text}”</blockquote>
            <figcaption className="mt-5 border-t border-slate-100 pt-4">
              <p className="font-semibold text-slate-900">{item.name}</p>
              {item.role && <p className="mt-1 text-xs text-slate-500">{item.role}</p>}
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">{item.source}{item.date ? ` · ${item.date}` : ''}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
};
