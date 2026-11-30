import React from 'react';
import { Heart } from 'lucide-react';
import { Product } from '../../../data/martData';
import { useWishlist } from '../../../context/WishlistContext';
import { useMartNav } from '../MartNavContext';

interface WishHeartProps {
  product: Product;
  /** Icon size in px. */
  size?: number;
  className?: string;
}

/** Bare heart toggle: grey when not saved, red and filled when saved. */
export const WishHeart: React.FC<WishHeartProps> = ({ product, size = 16, className = '' }) => {
  const { hrefFor, notify } = useMartNav();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const saved = isInWishlist(product.id);

  const toggle = () => {
    toggleWishlist({
      id: product.id,
      name: product.name,
      imageUrl: product.imageUrl,
      price: product.price,
      originalPrice: product.originalPrice,
      currency: 'LKR',
      href: hrefFor({ view: 'product', id: product.slug || product.id }),
    });
    notify(saved ? 'Removed From Wishlist' : 'Added To Wishlist');
  };

  return (
    <button
      type="button"
      className={`mx-heart ${className}`}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
      onClick={toggle}
    >
      <Heart size={size} fill="currentColor" aria-hidden="true" />
    </button>
  );
};
