import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { U1PortfolioItem } from '../../data/u1Data';
import { getU1ImageAlt } from '../../data/u1LocalSeo';
import type { DataState } from './data';
import { Lightbox } from './Lightbox';
import { CardsSkeleton, SectionTitle, StateMessage } from './ui';

const PAGE_SIZE = 8;

/** Opens the lightbox on the item named by ?mediaSku=, ?sku= or ?id= (existing deep links). */
function findDeepLinkIndex(items: U1PortfolioItem[]): number {
  const params = new URLSearchParams(window.location.search);
  const target = (params.get('mediaSku') || params.get('sku') || params.get('id') || '').trim().toLowerCase();
  if (!target) return -1;
  return items.findIndex((item) => {
    const id = item.id.toLowerCase();
    return id === target || id.includes(target) || target.includes(id) || item.title.toLowerCase().includes(target);
  });
}

/** Gallery with category pills, 8 photos per page (3:4 tiles) that slide 20px between pages, and a lightbox. */
export const Portfolio: React.FC<{ state: DataState<U1PortfolioItem>; title: string; id?: string }> = ({ state, title, id = 'u1-portfolio-h' }) => {
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const all = state.status === 'ready' ? state.items : [];

  const categories = useMemo(() => ['All', ...new Set(all.map((item) => item.category).filter(Boolean))], [all]);
  const shown = useMemo(() => (category === 'All' ? all : all.filter((item) => item.category === category)), [all, category]);
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);

  // Deep link opens once only, on the page that holds the photo.
  const deepLinkHandled = useRef(false);
  useEffect(() => {
    if (shown.length === 0 || deepLinkHandled.current) return;
    deepLinkHandled.current = true;
    const deepLinked = findDeepLinkIndex(shown);
    if (deepLinked !== -1) {
      setPage(Math.floor(deepLinked / PAGE_SIZE));
      setLightbox(deepLinked);
    }
  }, [shown]);

  const turn = (step: 1 | -1) => {
    setDirection(step);
    setPage((current + step + pages) % pages);
  };

  return (
    <section className="u1-section" aria-labelledby={id}>
      <div className="u1-bleed">
        <div className="u1-pf__head">
          <SectionTitle id={id} eyebrow="Portfolio">{title}</SectionTitle>
        </div>
        {state.status === 'loading' && <CardsSkeleton count={8} />}
        {state.status === 'error' && <StateMessage tone="error" message={state.message} onRetry={state.retry} />}
        {state.status === 'empty' && <StateMessage message="No gallery images match right now." />}
        {state.status === 'ready' && (
          <>
            <div className="u1-pf__bar">
              <div className="u1-chips" role="group" aria-label="Filter gallery by category">
                {categories.map((name) => (
                  <button
                    key={name}
                    type="button"
                    className="u1-chip"
                    aria-pressed={category === name}
                    onClick={() => {
                      setCategory(name);
                      setPage(0);
                      setDirection(1);
                      setLightbox(null);
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
              {pages > 1 && (
                <div className="u1-pager">
                  <span className="u1-pager__text" aria-live="polite">Page {current + 1} of {pages}</span>
                  <div className="u1-pager__btns">
                    <button type="button" className="u1-round u1-round--32" aria-label="Previous page" onClick={() => turn(-1)}><ArrowLeft aria-hidden="true" /></button>
                    <button type="button" className="u1-round u1-round--32" aria-label="Next page" onClick={() => turn(1)}><ArrowRight aria-hidden="true" /></button>
                  </div>
                </div>
              )}
            </div>
            <div className="u1-pf__clip">
              <ul className="u1-pf__grid" key={`${category}-${current}`} data-dir={direction}>
                {shown.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE).map((item, i) => (
                  <li key={item.id}>
                    <button type="button" className="u1-tile" onClick={() => setLightbox(current * PAGE_SIZE + i)} aria-label={`Open ${item.title}`}>
                      <img src={item.imageUrl} alt={getU1ImageAlt(item.title, item.category)} loading="lazy" decoding="async" />
                      <span className="u1-tile__cap"><span>{item.category}</span></span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
      {lightbox !== null && <Lightbox items={shown} index={lightbox} onIndex={setLightbox} onClose={() => setLightbox(null)} />}
    </section>
  );
};
