import React from 'react';
import { siteIdentity } from './site';
import { HeroVideoBackground } from '../../components/common/HeroVideoBackground';
import { OptimizedImage } from '../../components/ui/OptimizedImage';
import type { HeroMedia } from '../../types/firestore';

interface ITHeroProps {
  image?: string;
  imageAlt?: string;
  /** Admin-set hero image or video; replaces the lead project image when present. */
  media?: HeroMedia | null;
}

/** Hero: concise project introduction with the lead project image. */
export const ITHero: React.FC<ITHeroProps> = ({ image, imageAlt = '', media }) => (
  <section className="itx-hero" aria-labelledby="itx-hero-title">
    <div className="itx-wrap itx-hero-grid">
      <div className="itx-hero-copy">
        <p className="itx-kicker">{siteIdentity.shortName} · Selected work</p>
        <h1 id="itx-hero-title"><span>Projects</span>, in practice.</h1>
        <p className="itx-lede">A visual record of the digital products and systems delivered by our team.</p>
      </div>
      <div className="itx-hero-media">
        {media
          ? (
            <HeroVideoBackground
              videoUrl={media.type === 'video' ? media.url : undefined}
              imageUrl={media.type === 'image' ? media.url : media.poster}
              posterImageUrl={media.poster}
              title={siteIdentity.name}
              overlayGradient="subtle"
            />
          )
          : image
          ? <OptimizedImage src={image} alt={imageAlt} fetchPriority="high" loading="eager" sizes="(max-width: 767px) 100vw, 720px" />
          : <img className="itx-hero-logo" src={siteIdentity.logoPath} alt={siteIdentity.name} />}
      </div>
    </div>
  </section>
);
