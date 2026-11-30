import React from 'react';
import { siteIdentity } from './site';

interface ITHeroProps {
  image?: string;
  imageAlt?: string;
  onQuote: () => void;
}

/** Hero: grey kicker, heavy H1 with a green key word, lede, outline button and the lead project image. */
export const ITHero: React.FC<ITHeroProps> = ({ image, imageAlt = '', onQuote }) => (
  <section className="itx-hero" aria-labelledby="itx-hero-title">
    <div className="itx-wrap itx-hero-grid">
      <div className="itx-hero-copy">
        <p className="itx-kicker">{siteIdentity.shortName} · Selected work</p>
        <h1 id="itx-hero-title"><span>Projects</span>, in practice.</h1>
        <p className="itx-lede">A visual record of the digital products and systems delivered by our team.</p>
        <button type="button" className="itx-btn-outline" onClick={onQuote}>Request a Quote</button>
      </div>
      <div className="itx-hero-media">
        {image
          ? <img src={image} alt={imageAlt} fetchPriority="high" />
          : <img className="itx-hero-logo" src={siteIdentity.logoPath} alt={siteIdentity.name} />}
      </div>
    </div>
  </section>
);
