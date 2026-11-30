import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '../../../data/martData';
import { prefersReducedMotion } from '../text';
import { ProductCard } from './ProductCard';

interface ProductRowProps {
  title: string;
  tagline?: string;
  products: Product[];
  onViewAll?: () => void;
}

/** Paged product slider: 6 cards per page (3, 2, 1 on narrower screens, set in CSS); an arrow moves one page. */
export const ProductRow: React.FC<ProductRowProps> = ({ title, tagline, products, onViewAll }) => {
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft > 4, end: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    measure();
    const el = scroller.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure, products.length]);

  const page = (direction: 1 | -1) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  return (
    <section className="mx-section" aria-label={title}>
      <div className="mx-section-head">
        <div>
          <h2>{title}</h2>
          {tagline && <p>{tagline}</p>}
        </div>
        {onViewAll && <button type="button" className="mx-viewall" onClick={onViewAll}>View all</button>}
      </div>
      <hr />
      <div className="mx-row">
        {edges.start && (
          <button type="button" className="mx-arrow mx-arrow--prev" aria-label={`Scroll ${title} left`} onClick={() => page(-1)}><ChevronLeft aria-hidden="true" /></button>
        )}
        <div className="mx-row-scroll" ref={scroller} onScroll={measure}>
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        {edges.end && (
          <button type="button" className="mx-arrow mx-arrow--next" aria-label={`Scroll ${title} right`} onClick={() => page(1)}><ChevronRight aria-hidden="true" /></button>
        )}
      </div>
    </section>
  );
};
