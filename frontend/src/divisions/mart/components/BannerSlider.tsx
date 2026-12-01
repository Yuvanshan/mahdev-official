import React from 'react';
import { Product } from '../../../data/martData';
import { formatLKR } from '../../../utils/currency';
import { useMartNav } from '../MartNavContext';
import { Carousel } from './Carousel';
import { ProductImage } from './ProductImage';
import { HeroVideoBackground } from '../../../components/common/HeroVideoBackground';
import { useDivisionHeroMedia } from '../../../hooks/useDivisionHeroMedia';
import { EMPTY_QUERY } from '../route';

interface BannerSliderProps {
  /** Products to feature; only the ones with a photo are used. */
  products: Product[];
}

const MAX_SLIDES = 6;
const AUTOPLAY_MS = 3000;

/** Home banner. There is no admin-managed banner for Mart, so each slide is a real product (no invented copy). */
export const BannerSlider: React.FC<BannerSliderProps> = ({ products }) => {
  const { go, hrefFor } = useMartNav();
  const media = useDivisionHeroMedia('mart');
  const slides = products.filter((p) => p.imageUrl).slice(0, MAX_SLIDES);
  // An admin-set hero image or video replaces the product slides.
  if (media) {
    return (
      <section className="mx-banner" aria-label="Featured">
        <HeroVideoBackground
          videoUrl={media.type === 'video' ? media.url : undefined}
          imageUrl={media.type === 'image' ? media.url : media.poster}
          posterImageUrl={media.poster}
          title="Mahdev Online Mart"
          overlayGradient="subtle"
        />
      </section>
    );
  }
  if (slides.length === 0) {
    return (
      <section className="mx-banner mx-banner--fallback" aria-label="Mahdev Online Mart highlights">
        <div className="mx-banner-fallback">
          <div className="mx-banner-fallback__copy">
            <span className="mx-banner-fallback__eyebrow">Mahdev Online Mart</span>
            <h2 className="mx-banner-fallback__title">Good finds for every celebration.</h2>
            <p className="mx-banner-fallback__text">Explore home accents, event decor, lighting and everyday essentials.</p>
            <button type="button" className="mx-banner-fallback__cta" onClick={() => go({ view: 'list', query: EMPTY_QUERY })}>
              Browse the collection
            </button>
          </div>
          <img className="mx-banner-fallback__mark" src="/assets/images/mart_logo.png" alt="" />
        </div>
      </section>
    );
  }

  return (
    <section className="mx-banner" aria-label="Featured products">
      <Carousel
        label="Featured products"
        count={slides.length}
        delay={AUTOPLAY_MS}
        renderSlide={(i, active) => {
          const product = slides[i];
          const route = { view: 'product', id: product.slug || product.id } as const;
          return (
            <a
              className="mx-slide"
              href={hrefFor(route)}
              tabIndex={active ? 0 : -1}
              onClick={(event) => { event.preventDefault(); go(route); }}
            >
              <span className="mx-slide-copy">
                <span className="mx-slide-eyebrow">{product.categoryName}</span>
                <span className="mx-slide-title">{product.name}</span>
                <span className="mx-slide-price">{formatLKR(product.price)}</span>
                <span className="mx-slide-cta">Shop now</span>
              </span>
              <span className="mx-slide-media"><ProductImage src={product.imageUrl} alt="" eager={i === 0} /></span>
            </a>
          );
        }}
      />
    </section>
  );
};
