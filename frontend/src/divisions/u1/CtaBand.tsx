import React from 'react';
import { Pill, Reveal } from './ui';

/** Closing dark card: rounded-3xl, 0.6s rise, light pill button. */
export const CtaBand: React.FC<{ onBook: () => void }> = ({ onBook }) => (
  <section className="u1-cta-wrap">
    <div className="u1-bleed">
      <Reveal className="u1-cta u1-reveal--20">
        <h2 className="u1-cta__h">Every Frame Tells a Story</h2>
        <p className="u1-cta__p">Tell us about your day and we will plan the photography and film around it.</p>
        <Pill label="Book Now" tone="light" size="lg" onClick={onBook} />
      </Reveal>
    </div>
  </section>
);
