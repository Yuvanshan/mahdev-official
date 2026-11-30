import React from 'react';
import { useAos } from './hooks';

interface AosProps {
  children: React.ReactNode;
  variant: 'fade-down' | 'zoom-in';
  /** Transition time in ms (the reference uses 1500 for the hero panel and 2500 for the statement). */
  duration: number;
  className?: string;
}

/** Fades or zooms its children in when they scroll into view; the motion is defined in sws-home.css. */
export const Aos: React.FC<AosProps> = ({ children, variant, duration, className = '' }) => {
  const ref = useAos<HTMLDivElement>();
  return (
    <div ref={ref} className={`sws-aos sws-aos--${variant} ${className}`} style={{ '--aos-dur': `${duration}ms` } as React.CSSProperties}>
      {children}
    </div>
  );
};
