import React from 'react';

/** Endless strip of service names: 38s linear loop, pauses on hover. The list is doubled so the -50% loop is seamless. */
export const Marquee: React.FC<{ words: string[] }> = ({ words }) => {
  if (words.length === 0) return null;
  // Repeat short lists so one half is always wider than the viewport.
  const half = Array.from({ length: Math.max(1, Math.ceil(8 / words.length)) }, () => words).flat();
  const loop = [...half, ...half];
  return (
    <section className="u1-marquee" aria-label="Our services">
      <div className="u1-marquee__track" aria-hidden="true">
        {loop.map((word, index) => (
          <span key={`${word}-${index}`} className="u1-marquee__item">{word}</span>
        ))}
      </div>
    </section>
  );
};
