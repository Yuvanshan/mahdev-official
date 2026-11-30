import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { pageWindow } from '../catalog';

interface PaginationProps {
  page: number;
  pages: number;
  onPage: (page: number) => void;
}

/** Round numbered pager with chevron previous/next. */
export const Pagination: React.FC<PaginationProps> = ({ page, pages, onPage }) => {
  if (pages < 2) return null;
  return (
    <nav className="mx-pager" aria-label="Pagination">
      <button type="button" className="mx-page" disabled={page <= 1} aria-label="Previous page" onClick={() => onPage(page - 1)}><ChevronLeft size={20} aria-hidden="true" /></button>
      {pageWindow(page, pages).map((n, i) => n === 0
        ? <span key={`gap-${i}`} className="mx-page mx-page--gap" aria-hidden="true">&hellip;</span>
        : <button key={n} type="button" className="mx-page" aria-current={n === page ? 'page' : undefined} aria-label={`Page ${n}`} onClick={() => onPage(n)}>{n}</button>)}
      <button type="button" className="mx-page" disabled={page >= pages} aria-label="Next page" onClick={() => onPage(page + 1)}><ChevronRight size={20} aria-hidden="true" /></button>
    </nav>
  );
};
