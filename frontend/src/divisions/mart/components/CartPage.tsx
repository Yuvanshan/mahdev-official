import React, { useState } from 'react';
import { Calendar, MessageCircle, ShoppingCart } from 'lucide-react';
import { Product } from '../../../data/martData';
import { CartItem } from '../../../types/cart';
import { useCart } from '../../../context/CartContext';
import { useOnlineBookingEnabled } from '../../../hooks/useOnlineBookingEnabled';
import { formatLKR } from '../../../utils/currency';
import { CART_BOOKING_PATH } from '../../../utils/onlineBooking';
import { openWhatsAppOrder } from '../../../utils/whatsapp';
import { useMartNav } from '../MartNavContext';
import { EMPTY_QUERY } from '../route';
import { EmptyState } from './EmptyState';
import { CartLine } from './CartLine';

interface CartPageProps {
  products: Product[];
}

export const CartPage: React.FC<CartPageProps> = ({ products }) => {
  const { go, navigateApp, notify } = useMartNav();
  const {
    cartItems, cartSummary, updateQuantity, removeFromCart, savedItems, saveForLater, moveToCart, removeSavedItem,
    appliedCoupon, applyCoupon, removeCoupon,
  } = useCart();
  const onlineBookingEnabled = useOnlineBookingEnabled();
  const [coupon, setCoupon] = useState('');
  const [couponMessage, setCouponMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const productRoute = (item: CartItem) => {
    const product = products.find((p) => p.id === item.productId);
    return product ? ({ view: 'product', id: product.slug || product.id } as const) : null;
  };

  const orderOnWhatsApp = () => openWhatsAppOrder({
    customerName: 'Valued Customer',
    customerPhone: '075 092 8078',
    items: cartItems.map((it) => ({
      name: it.name,
      sku: it.sku || it.id.toUpperCase().slice(-8),
      quantity: it.quantity,
      price: it.unitPrice,
      selectedVariant: it.selectedVariant?.name,
      selectedOptions: it.selectedOptions,
      productId: it.productId,
      slug: it.slug,
      imageUrl: it.imageUrl,
    })),
    subtotal: cartSummary.subtotal,
    shippingFee: cartSummary.shippingFee,
    discount: cartSummary.productDiscountTotal + cartSummary.couponDiscountTotal,
    grandTotal: cartSummary.grandTotal,
    notes: 'Direct Order from Cart with SKU codes',
  });

  const submitCoupon = (event: React.FormEvent) => {
    event.preventDefault();
    if (!coupon.trim()) return;
    const result = applyCoupon(coupon.trim().slice(0, 40));
    setCouponMessage({ ok: result.success, text: result.message });
    if (result.success) setCoupon('');
  };

  const shop = () => go({ view: 'list', query: EMPTY_QUERY });

  const savings = cartSummary.productDiscountTotal + cartSummary.couponDiscountTotal;
  const remove = (id: string) => { removeFromCart(id); notify('Product Removed From Cart'); };
  const save = (id: string) => { saveForLater(id); notify('Saved For Later'); };
  const move = (id: string) => { moveToCart(id); notify('Product Added To Cart'); };

  return (
    <div className="mx-cartpage">
      <div className="mx-cart">
        <div className="mx-cart-main">
          <section className="mx-box" aria-labelledby="mx-cart-title">
            <h1 className="mx-box-title" id="mx-cart-title">My Cart ({cartSummary.totalQuantity})</h1>
            {cartItems.length === 0 && (
              <div className="mx-cart-empty">
                <ShoppingCart size={64} aria-hidden="true" />
                <span>Your cart is empty!</span>
                <p>Add items to it now.</p>
                <button type="button" className="mx-btn mx-btn--blue mx-btn--small" onClick={shop}>Shop Now</button>
              </div>
            )}
            {cartItems.map((item) => (
              <CartLine
                key={item.id}
                item={item}
                route={productRoute(item)}
                onQuantity={(quantity) => updateQuantity(item.id, quantity)}
                actions={(
                  <>
                    <button type="button" className="mx-act" onClick={() => save(item.id)}>Save for later</button>
                    <button type="button" className="mx-act mx-act--remove" onClick={() => remove(item.id)}>Remove</button>
                  </>
                )}
              />
            ))}
            {cartItems.length > 0 && (
              <div className="mx-order">
                {onlineBookingEnabled && (
                  <button type="button" className="mx-btn mx-btn--buy" onClick={() => navigateApp(CART_BOOKING_PATH)}>
                    <Calendar size={18} aria-hidden="true" />Book online
                  </button>
                )}
                <button type="button" className="mx-btn mx-btn--orange" onClick={orderOnWhatsApp}>
                  <MessageCircle size={18} aria-hidden="true" />Order via WhatsApp
                </button>
              </div>
            )}
          </section>

          <section className="mx-box mx-box--saved" aria-labelledby="mx-saved-title">
            <h2 className="mx-box-title" id="mx-saved-title">Saved For Later ({savedItems.length})</h2>
            {savedItems.map((item) => (
              <CartLine
                key={item.id}
                item={item}
                route={productRoute(item)}
                actions={(
                  <>
                    <button type="button" className="mx-act" onClick={() => move(item.id)}>Move to cart</button>
                    <button type="button" className="mx-act mx-act--remove" onClick={() => removeSavedItem(item.id)}>Remove</button>
                  </>
                )}
              />
            ))}
          </section>
        </div>

        <aside className="mx-summary" aria-labelledby="mx-price-title">
          <div className="mx-box">
            <h2 className="mx-box-title mx-box-title--grey" id="mx-price-title">PRICE DETAILS</h2>
            <div className="mx-sum">
              <p><span>Price ({cartSummary.totalQuantity} {cartSummary.totalQuantity === 1 ? 'item' : 'items'})</span><span>{formatLKR(cartSummary.totalOriginalPrice)}</span></p>
              {cartSummary.productDiscountTotal > 0 && <p><span>Discount</span><span className="mx-green">- {formatLKR(cartSummary.productDiscountTotal)}</span></p>}
              {cartSummary.couponDiscountTotal > 0 && <p><span>Coupon ({appliedCoupon?.code})</span><span className="mx-green">- {formatLKR(cartSummary.couponDiscountTotal)}</span></p>}
              {cartSummary.requiresShippingAddress && (
                <p><span>Delivery Charges</span>{cartSummary.isFreeShipping ? <span className="mx-green">FREE</span> : <span>{formatLKR(cartSummary.shippingFee)}</span>}</p>
              )}
              <div className="mx-dash" />
              <p className="mx-sum-total"><span>Total Amount</span><span>{formatLKR(cartSummary.grandTotal)}</span></p>
              <div className="mx-dash" />
              {savings > 0 && <p className="mx-green mx-save">You will save {formatLKR(savings)} on this order</p>}

              {cartItems.length > 0 && (appliedCoupon ? (
                <div className="mx-coupon"><button type="button" className="mx-link-btn" onClick={removeCoupon}>Remove coupon {appliedCoupon.code}</button></div>
              ) : (
                <form className="mx-coupon" onSubmit={submitCoupon}>
                  <label className="mx-sr" htmlFor="mx-coupon">Coupon code</label>
                  <input id="mx-coupon" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code" maxLength={40} autoComplete="off" />
                  <button type="submit" className="mx-viewall">Apply</button>
                </form>
              ))}
              {couponMessage && <p className={`mx-feedback ${couponMessage.ok ? 'mx-green' : 'mx-oos'}`} role="status">{couponMessage.text}</p>}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
