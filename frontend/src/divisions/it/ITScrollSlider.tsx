import React, { useRef } from 'react';
import { useScrollSlider } from './useScrollSlider';
import type { ITProject } from './useITProjects';

/** Featured work as a sticky horizontal scroller. Desktop only; the same projects are in the grid below. */
export const ITScrollSlider: React.FC<{ projects: ITProject[] }> = ({ projects }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const slides = projects.slice(0, 6);
  useScrollSlider({ container: containerRef, sticky: stickyRef, track: trackRef }, slides.length > 1);
  if (slides.length < 2) return null;
  return (
    // aria-hidden: decorative repeat of the cards below, which carry the real links and text.
    <section className="itx-slider" aria-hidden="true">
      <div className="itx-wrap"><h2 className="itx-h2">Featured work</h2></div>
      <div ref={containerRef} className="itx-ss">
        <div ref={stickyRef} className="itx-ss-sticky">
          <div ref={trackRef} className="itx-ss-track">
            {slides.map((project) => (
              <div key={project.id} className="itx-ss-slide">
                <div className="itx-ss-image" data-slide-image>
                  <img src={project.cover} alt="" loading="lazy" decoding="async" draggable={false} />
                </div>
                <h3 className="itx-ss-title" data-slide-title>{project.title}</h3>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
