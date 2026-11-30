import React from 'react';
import { CartItem } from '../../../types/cart';
import { formatLKR } from '../../../utils/currency';
import { useMartNav } from '../MartNavContext';
import { MartRoute } from '../route';
import { truncate } from '../text';
import { ProductImage } from './ProductImage';

interface CartLineProps {
  item: CartItem;
  /** Product page route, or null when the product left the catalogue. */
  route: MartRoute | null;
  /** Buttons under the row (save for later / remove, or move to cart / remove). */
  actions: React.ReactNode;
  /** Omit for saved rows: the quantity stepper then shows disabled. */
  onQuantity?: (quantity: number) => void;
}

const optionText = (item: CartItem) =>
  [item.selectedVariant?.name, ...Object.entries(item.selectedOptions ?? {}).map(([name, value]) => `${name}: ${value}`)]
    .filter(Boolean).join(', ');

/** One cart or saved-for-later row: image, name, line total, quantity stepper and action buttons. */
export const CartLine: React.FC<CartLineProps> = ({ item, route, actions, onQuantity }) => {
  const { go, hrefFor } = useMartNav();
  const detail = optionText(item);
  const original = item.originalPrice ?? 0;
  const off = original > item.unitPrice ? Math.round(((original - item.unitPrice) / original) * 100) : 0;

  const body = (
    <>
      <div className="mx-line-img"><ProductImage src={item.imageUrl} alt="" /></div>
      <div className="mx-line-desc">
        <div className="mx-line-title">
          <p className="mx-line-name">{truncate(item.name, 42)}</p>
          {detail && <span className="mx-line-detail">{detail}</span>}
        </div>
        <div className="mx-line-price">
          <span>{formatLKR(item.unitPrice * item.quantity)}</span>
          {off > 0 && <del>{formatLKR(original * item.quantity)}</del>}
          {off > 0 && <em>{off}%&nbsp;off</em>}
        </div>
      </div>
    </>
  );

  return (
    <div className="mx-line">
      {route
        ? <a className="mx-line-top" href={hrefFor(route)} aria-label={item.name} onClick={(e) => { e.preventDefault(); go(route); }}>{body}</a>
        : <div className="mx-line-top">{body}</div>}
      <div className="mx-line-ctrl">
        <div className="mx-qty mx-qty--round" role="group" aria-label={`Quantity for ${item.name}`}>
          <button type="button" aria-label="Decrease quantity" disabled={!onQuantity || item.quantity <= 1} onClick={() => onQuantity?.(item.quantity - 1)}>&minus;</button>
          <input value={item.quantity} disabled readOnly aria-label="Quantity" />
          <button type="button" aria-label="Increase quantity" disabled={!onQuantity} onClick={() => onQuantity?.(item.quantity + 1)}>+</button>
        </div>
        {actions}
      </div>
    </div>
  );
};
