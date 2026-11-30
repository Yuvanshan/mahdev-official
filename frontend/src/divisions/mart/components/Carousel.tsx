import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { prefersReducedMotion } from '../text';

interface CarouselProps {
  count: number;
  /** Renders slide `index`; `active` is false for off-screen slides so they can drop out of the tab order. */
  renderSlide: (index: number, active: boolean) => React.ReactNode;
  label: string;
  /** Autoplay interval in ms; 0 turns autoplay off. */
  delay?: number;
  dots?: boolean;
  className?: string;
}

const SLIDE_MS = 500;

/**
 * Looping slide carousel: a translating track with one cloned first slide at the end, so
 * "next" from the last slide keeps moving forward and then snaps back to the start unseen.
 */
export const Carousel: React.FC<CarouselProps> = ({ count, renderSlide, label, delay = 0, dots = false, className = '' }) => {
  const [pos, setPos] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const loops = count > 1;
  const active = count > 0 ? pos % count : 0;

  const step = useCallback((delta: 1 | -1) => {
    if (!loops) return;
    if (delta === 1) {
      setAnimate(true);
      setPos((p) => Math.min(p + 1, count));
    } else if (pos === 0) {
      // Jump (unanimated) to the clone of slide 0, then slide back one.
      setAnimate(false);
      setPos(count);
      window.setTimeout(() => { setAnimate(true); setPos(count - 1); }, 30);
    } else {
      setAnimate(true);
      setPos((p) => p - 1);
    }
  }, [count, loops, pos]);

  // Landed on the clone: once the slide-in has finished, snap back to the real first slide.
  useEffect(() => {
    if (pos !== count || !loops) return;
    const timer = window.setTimeout(() => { setAnimate(false); setPos(0); }, SLIDE_MS + 20);
    return () => window.clearTimeout(timer);
  }, [pos, count, loops]);

  const stepRef = useRef(step);
  stepRef.current = step;
  useEffect(() => {
    if (!delay || paused || !loops || prefersReducedMotion()) return;
    const timer = window.setInterval(() => stepRef.current(1), delay);
    return () => window.clearInterval(timer);
  }, [delay, paused, loops]);

  // A shrinking slide list must not leave the track pointing past the end.
  useEffect(() => { if (pos > count) setPos(0); }, [count, pos]);

  if (count === 0) return null;
  const slides = Array.from({ length: loops ? count + 1 : 1 }, (_, i) => i);

  return (
    <div
      className={`mx-car ${className}`}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mx-car-view">
        <div className="mx-car-track" style={{ transform: `translateX(-${pos * 100}%)`, transition: animate ? `transform ${SLIDE_MS}ms ease` : 'none' }}>
          {slides.map((i) => {
            const index = i % count;
            const isActive = i === pos;
            return (
              <div key={i} className="mx-car-slide" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${count}`} aria-hidden={!isActive}>
                {renderSlide(index, isActive)}
              </div>
            );
          })}
        </div>
      </div>
      {loops && (
        <>
          <button type="button" className="mx-arrow mx-arrow--prev" aria-label="Previous slide" onClick={() => step(-1)}><ChevronLeft aria-hidden="true" /></button>
          <button type="button" className="mx-arrow mx-arrow--next" aria-label="Next slide" onClick={() => step(1)}><ChevronRight aria-hidden="true" /></button>
        </>
      )}
      {loops && dots && (
        <ul className="mx-car-dots">
          {Array.from({ length: count }, (_, i) => (
            <li key={i}>
              <button type="button" aria-label={`Go to slide ${i + 1}`} aria-current={i === active} onClick={() => { setAnimate(true); setPos(i); }} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
