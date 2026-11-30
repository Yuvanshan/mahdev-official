import React, { useState } from 'react';
import { Minus, PackageSearch, Plus, ShoppingCart, Star, Zap } from 'lucide-react';
import { Product, ProductVariant } from '../../../data/martData';
import { useCart } from '../../../context/CartContext';
import { findProduct } from '../catalog';
import { useMartNav } from '../MartNavContext';
import { EMPTY_QUERY } from '../route';
import { EmptyState } from './EmptyState';
import { Carousel } from './Carousel';
import { Price } from './Price';
import { ProductImage } from './ProductImage';
import { ProductRow } from './ProductRow';
import { Rating } from './Rating';
import { Skeleton } from './PdpSkeleton';
import { WishHeart } from './WishHeart';

interface ProductPageProps {
  productKey: string;
  products: Product[];
  loading: boolean;
}

export const ProductPage: React.FC<ProductPageProps> = ({ productKey, products, loading }) => {
  const { go } = useMartNav();
  const product = findProduct(products, productKey);

  if (!product) {
    return loading ? <Skeleton /> : (
      <div className="mx-pagepad">
        <EmptyState
          icon={<PackageSearch size={40} />}
          title="Product not found"
          action={{ label: 'Browse products', onClick: () => go({ view: 'list', query: EMPTY_QUERY }) }}
        />
      </div>
    );
  }
  // Keyed so gallery, options and quantity reset when another product opens.
  return <ProductDetails key={product.id} product={product} products={products} />;
};

const REVIEWS_SHOWN = 3;

const ProductDetails: React.FC<{ product: Product; products: Product[] }> = ({ product, products }) => {
  const { go, notify } = useMartNav();
  const { addToCart, closeCart, cartItems } = useCart();
  const [variant, setVariant] = useState<ProductVariant | null>(null);
  const [options, setOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [allReviews, setAllReviews] = useState(false);

  const images = Array.from(new Set([product.imageUrl, ...product.gallery].filter(Boolean)));
  const modifier = variant?.priceModifier ?? 0;
  const price = product.price + modifier;
  const originalPrice = product.originalPrice ? product.originalPrice + modifier : undefined;
  const discounted = typeof originalPrice === 'number' && originalPrice > price;
  const stockCount = variant ? variant.stockCount : product.stockCount;
  const maxQuantity = Math.max(1, stockCount);
  const inStock = product.inStock && (!variant || variant.inStock);
  const inCart = cartItems.some((item) => item.productId === product.id);

  const variantOptions = product.variants?.options ?? [];
  const optionGroups = product.optionGroups ?? [];
  const missing = (variantOptions.length > 0 && !variant ? [product.variants?.type || 'option'] : [])
    .concat(optionGroups.filter((g) => !options[g.name]).map((g) => g.name));
  const canBuy = inStock && missing.length === 0;

  const specs = product.specifications.filter((s) => s.label && s.value);
  const reviews = [...(product.reviews ?? [])].reverse();
  const shownReviews = allReviews ? reviews : reviews.slice(0, REVIEWS_SHOWN);
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 12);

  const add = (): boolean => {
    if (!canBuy) return false;
    addToCart(product, variant ?? undefined, quantity, undefined, options);
    closeCart(); // the Mart shows a toast and its own cart page instead of the slide-over drawer
    return true;
  };

  // Zoom follows the pointer by moving the transform origin (no re-render); CSS scales it on hover.
  const trackZoom = (event: React.MouseEvent<HTMLDivElement>) => {
    const img = event.currentTarget.querySelector('img');
    if (!img) return;
    const rect = event.currentTarget.getBoundingClientRect();
    img.style.transformOrigin = `${((event.clientX - rect.left) / rect.width) * 100}% ${((event.clientY - rect.top) / rect.height) * 100}%`;
  };

  return (
    <div className="mx-pdp-page">
      <div className="mx-pdp">
        <div className="mx-gallery">
          <div className="mx-imgbox">
            <Carousel
              label="Product images"
              count={images.length}
              delay={3000}
              dots
              renderSlide={(i) => (
                <div className="mx-zoom" onMouseMove={trackZoom}>
                  <ProductImage src={images[i]} alt={i === 0 ? product.name : `${product.name}, image ${i + 1}`} eager={i === 0} />
                </div>
              )}
            />
            <div className="mx-pdp-heart"><WishHeart product={product} size={18} /></div>
          </div>
          <div className="mx-stage-actions">
            {inStock && (
              <button
                type="button" className="mx-btn mx-btn--cart" disabled={!inCart && !canBuy}
                onClick={() => {
                  if (inCart) { go({ view: 'cart' }); return; }
                  if (add()) notify('Product Added To Cart', { label: 'View cart', route: { view: 'cart' } });
                }}
              >
                <ShoppingCart size={24} aria-hidden="true" />{inCart ? 'Go to cart' : 'Add to cart'}
              </button>
            )}
            <button type="button" className={`mx-btn ${inStock ? 'mx-btn--buy' : 'mx-btn--oos'}`} disabled={!canBuy} onClick={() => { if (add()) go({ view: 'cart' }); }}>
              <Zap size={24} aria-hidden="true" />{inStock ? 'Buy now' : 'Out of stock'}
            </button>
          </div>
        </div>

        <div className="mx-info">
          <h1>{product.name}</h1>
          <Rating rating={product.rating} count={product.reviewsCount} star={12} />
          {discounted && <span className="mx-special">Special Price</span>}
          <div className="mx-pdp-price"><Price price={price} originalPrice={originalPrice} /></div>
          {inStock && stockCount > 0 && stockCount <= 10 && <span className="mx-hurry">Hurry, Only {stockCount} left!</span>}
          {!inStock && <span className="mx-oos">Out of stock</span>}
          {product.shortDescription && <p className="mx-text">{product.shortDescription}</p>}

          {product.brand && (
            <div className="mx-irow"><span className="mx-ilabel">Brand</span><span>{product.brand}</span></div>
          )}

          {variantOptions.length > 0 && (
            <div className="mx-irow">
              <span className="mx-ilabel" id="mx-variant-label">{product.variants?.type || 'Option'}</span>
              <div className="mx-pills" role="radiogroup" aria-labelledby="mx-variant-label">
                {variantOptions.map((option) => (
                  <button key={option.id} type="button" role="radio" aria-checked={variant?.id === option.id} className="mx-pill" disabled={!option.inStock} onClick={() => setVariant(option)}>
                    {option.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {optionGroups.map((group) => (
            <div key={group.id} className="mx-irow">
              <span className="mx-ilabel" id={`mx-opt-${group.id}`}>{group.name}</span>
              <div className="mx-pills" role="radiogroup" aria-labelledby={`mx-opt-${group.id}`}>
                {group.options.map((option) => (
                  <button key={option} type="button" role="radio" aria-checked={options[group.name] === option} className="mx-pill" onClick={() => setOptions((prev) => ({ ...prev, [group.name]: option }))}>
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="mx-irow">
            <span className="mx-ilabel" id="mx-qty-label">Quantity</span>
            <div className="mx-qty" role="group" aria-labelledby="mx-qty-label">
              <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((q) => Math.max(1, q - 1))}><Minus size={14} aria-hidden="true" /></button>
              <output aria-live="polite">{quantity}</output>
              <button type="button" aria-label="Increase quantity" disabled={quantity >= maxQuantity} onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}><Plus size={14} aria-hidden="true" /></button>
            </div>
          </div>
          {inStock && missing.length > 0 && <p className="mx-note" role="status">Select {missing.join(', ')} to continue</p>}

          {specs.length > 0 && (
            <div className="mx-irow">
              <span className="mx-ilabel">Highlights</span>
              <ul className="mx-bullets">{specs.slice(0, 5).map((s) => <li key={s.label}>{s.label}: {s.value}</li>)}</ul>
            </div>
          )}

          {product.description && (
            <section className="mx-pbox" aria-labelledby="mx-description">
              <h2 id="mx-description">Product Description</h2>
              <p className="mx-text">{product.description}</p>
            </section>
          )}
          {specs.length > 0 && (
            <section className="mx-pbox mx-pbox--specs" aria-labelledby="mx-specs">
              <h2 id="mx-specs">Specifications</h2>
              <h3>General</h3>
              {specs.map((s) => <div key={s.label} className="mx-spec"><p>{s.label}</p><p>{s.value}</p></div>)}
            </section>
          )}
          {reviews.length > 0 && (
            <section className="mx-pbox" aria-labelledby="mx-reviews">
              <h2 id="mx-reviews">Ratings &amp; Reviews</h2>
              <div className="mx-score">
                <strong>{product.rating > 0 ? product.rating.toFixed(1) : '-'}<Star size={24} fill="currentColor" aria-hidden="true" /></strong>
                <span>({product.reviewsCount || reviews.length}) Reviews</span>
              </div>
              {shownReviews.map((review) => (
                <div key={review.id} className="mx-review">
                  <Rating rating={review.rating} star={12} />
                  <p>{review.comment}</p>
                  <p className="mx-review-by">by {review.author}{review.date ? `, ${review.date}` : ''}</p>
                </div>
              ))}
              {reviews.length > REVIEWS_SHOWN && (
                <button type="button" className="mx-btn mx-btn--blue mx-viewmore" onClick={() => setAllReviews((v) => !v)}>{allReviews ? 'View Less' : 'View All'}</button>
              )}
            </section>
          )}
        </div>
      </div>

      {related.length > 0 && <div className="mx-similar"><ProductRow title="Similar Products" tagline="Based on the category" products={related} /></div>}
    </div>
  );
};
