import React, { useRef, useState } from 'react';
import { ArrowUpRight, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { OptimizedImage } from '../../components/ui/OptimizedImage';
import { useDialog } from './hooks';
import type { ITProject } from './useITProjects';

/** Project detail lightbox: image carousel plus the project's text. */
export const ITProjectLightbox: React.FC<{ project: ITProject; onClose: () => void; onNavigate: (route: string) => void }> = ({ project, onClose, onNavigate }) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  useDialog(true, onClose, panelRef);
  const count = project.images.length;
  const step = (by: number) => setIndex((current) => (current + by + count) % count);
  return (
    <div className="itx-overlay itx-fade" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panelRef} className="itx-dialog itx-dialog--wide itx-pop" role="dialog" aria-modal="true" aria-labelledby="itx-lightbox-title" tabIndex={-1}>
        <button type="button" className="itx-close" onClick={onClose} aria-label="Close"><X aria-hidden="true" /></button>
        <div className="itx-lightbox-stage">
          <OptimizedImage src={project.images[index]} alt={`${project.title} (${index + 1} of ${count})`} optimizedWidth={1080} loading="eager" />
          {count > 1 && (
            <>
              <button type="button" className="itx-stage-btn itx-stage-btn--prev" onClick={() => step(-1)} aria-label="Previous image"><ChevronLeft aria-hidden="true" /></button>
              <button type="button" className="itx-stage-btn itx-stage-btn--next" onClick={() => step(1)} aria-label="Next image"><ChevronRight aria-hidden="true" /></button>
            </>
          )}
        </div>
        <div className="itx-lightbox-body">
          <span className="itx-card-cat">{project.category}</span>
          <h2 id="itx-lightbox-title">{project.title}</h2>
          {project.summary && <p>{project.summary}</p>}
          <button type="button" className="itx-link" onClick={() => { onClose(); onNavigate(`/project/${project.id}`); }}>Full details <ArrowUpRight aria-hidden="true" /></button>
        </div>
      </div>
    </div>
  );
};
