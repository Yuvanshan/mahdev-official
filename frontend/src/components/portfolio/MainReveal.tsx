import React, { useEffect, useRef, useState } from 'react';

type RevealFrom = 'up' | 'left' | 'right' | 'scale' | 'pop';

interface RevealProps {
  children: React.ReactNode;
  from?: RevealFrom;
  /** Added after the element becomes visible, so staggered siblings enter one after another. */
  delayMs?: number;
  threshold?: number;
  className?: string;
  as?: 'div' | 'li';
}

/** Fades and moves children in once when they scroll into view (700ms, 32px, standard ease). */
export const Reveal: React.FC<RevealProps> = ({
  children,
  from = 'up',
  delayMs = 0,
  threshold = 0.1,
  className = '',
  as: Tag = 'div',
}) => {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    // No observer support: show immediately rather than hide content forever.
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <Tag
      ref={ref}
      data-from={from === 'up' ? undefined : from}
      className={`mw-reveal ${shown ? 'is-in' : ''} ${className}`}
      style={{ transitionDelay: shown ? `${delayMs}ms` : '0ms' }}
    >
      {children}
    </Tag>
  );
};
