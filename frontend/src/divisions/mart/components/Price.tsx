import React from 'react';
import { formatLKR } from '../../../utils/currency';

interface PriceProps {
  price: number;
  originalPrice?: number;
}

/** Price, struck-through original price and percentage off (only when a real discount exists). */
export const Price: React.FC<PriceProps> = ({ price, originalPrice }) => {
  const discounted = typeof originalPrice === 'number' && originalPrice > price;
  const off = discounted ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
  return (
    <span className="mx-price-row">
      <span className="mx-price">{formatLKR(price)}</span>
      {discounted && <del className="mx-price-old">{formatLKR(originalPrice)}</del>}
      {off > 0 && <span className="mx-off">{off}%&nbsp;off</span>}
    </span>
  );
};
