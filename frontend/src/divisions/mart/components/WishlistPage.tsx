import React from 'react';
import { Heart, Trash2 } from 'lucide-react';
import { Product } from '../../../data/martData';
import { useWishlist, WishlistItem } from '../../../context/WishlistContext';
import { formatLKR } from '../../../utils/currency';
import { useMartNav } from '../MartNavContext';
import { truncate } from '../text';
import { ProductImage } from './ProductImage';
import { Rating } from './Rating';

interface WishlistPageProps {
  products: Product[];
}

/** Saved items that are no longer in the catalogue still show, with a safe same-site link only. */
const safeHref = (href: string) => (href.startsWith('/') && !href.startsWith('//') ? href : '#');

export const WishlistPage: React.FC<WishlistPageProps> = ({ products }) => {
  const { go, hrefFor } = useMartNav();
  const { wishlistItems, removeFromWishlist } = useWishlist();

  const open = (item: WishlistItem, product?: Product) => {
    if (!product) return { href: safeHref(item.href), onClick: undefined };
    const route = { view: 'product', id: product.slug || product.id } as const;
    return { href: hrefFor(route), onClick: (e: React.MouseEvent) => { e.preventDefault(); go(route); } };
  };

  return (
    <div className="mx-wishpage">
      <div className="mx-wish">
        <h1 className="mx-box-title">My Wishlist ({wishlistItems.length})</h1>
        {wishlistItems.length === 0 && (
          <div className="mx-cart-empty">
            <Heart size={64} aria-hidden="true" />
            <span className="mx-cart-empty-title">Empty Wishlist</span>
            <p>You have no items in your wishlist. Start adding!</p>
          </div>
        )}
        {/* Newest first, like the reference. */}
        {[...wishlistItems].reverse().map((item) => {
          const product = products.find((p) => p.id === item.id);
          const link = open(item, product);
          const price = product?.price ?? item.price;
          const original = product?.originalPrice ?? item.originalPrice;
          const off = typeof price === 'number' && typeof original === 'number' && original > price ? Math.round(((original - price) / original) * 100) : 0;
          return (
            <div key={item.id} className="mx-wrow">
              <div className="mx-wrow-img"><ProductImage src={product?.imageUrl ?? item.imageUrl} alt="" /></div>
              <div className="mx-wrow-body">
                <div className="mx-wrow-top">
                  <a className="mx-wrow-name" href={link.href} onClick={link.onClick}>
                    <p>{truncate(item.name, 85)}</p>
                    {product && <Rating rating={product.rating} count={product.reviewsCount} />}
                  </a>
                  <button type="button" className="mx-trash" aria-label={`Remove ${item.name} from wishlist`} onClick={() => removeFromWishlist(item.id)}>
                    <Trash2 size={24} aria-hidden="true" />
                  </button>
                </div>
                {typeof price === 'number' && (
                  <div className="mx-wrow-price">
                    <span>{formatLKR(price)}</span>
                    {off > 0 && typeof original === 'number' && <del>{formatLKR(original)}</del>}
                    {off > 0 && <em>{off}%&nbsp;off</em>}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
