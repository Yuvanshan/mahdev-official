import React from 'react';
import { Product } from '../../../data/martData';
import { useMartNav } from '../MartNavContext';
import { truncate } from '../text';
import { Price } from './Price';
import { ProductImage } from './ProductImage';
import { Rating } from './Rating';
import { WishHeart } from './WishHeart';

interface ProductCardProps {
  product: Product;
  /** `slide` = centred card for the home rows; `grid` = left-aligned card for the listing. */
  variant?: 'slide' | 'grid';
}

const NAME_LIMIT = { slide: 50, grid: 85 };

export const ProductCard: React.FC<ProductCardProps> = ({ product, variant = 'slide' }) => {
  const { go, hrefFor } = useMartNav();
  const route = { view: 'product', id: product.slug || product.id } as const;
  const href = hrefFor(route);

  return (
    <article className={`mx-card mx-card--${variant}`}>
      <a
        className="mx-card-link"
        href={href}
        onClick={(event) => {
          // Let modified clicks open a new tab; plain clicks stay in the single-page flow.
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
          event.preventDefault();
          go(route);
        }}
      >
        <div className="mx-card-img"><ProductImage src={product.imageUrl} alt="" /></div>
        <h3 className="mx-card-name">{truncate(product.name, NAME_LIMIT[variant])}</h3>
      </a>
      <div className="mx-card-info">
        <Rating rating={product.rating} count={product.reviewsCount} />
        {product.inStock ? <Price price={product.price} originalPrice={product.originalPrice} /> : <span className="mx-oos">Out of stock</span>}
      </div>
      <WishHeart product={product} size={variant === 'grid' ? 18 : 16} />
    </article>
  );
};
