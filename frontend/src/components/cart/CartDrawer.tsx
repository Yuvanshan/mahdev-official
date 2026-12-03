import React, { useEffect, useState } from 'react';
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Truck,
  Tag,
  Sparkles,
  Calendar,
  Layers,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  MessageCircle,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { formatCurrency, formatLKR } from '../../utils/currency';
import { openWhatsAppOrder } from '../../utils/whatsapp';
import { CART_BOOKING_PATH } from '../../utils/onlineBooking';
import { useOnlineBookingEnabled } from '../../hooks/useOnlineBookingEnabled';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { pageHref as swsPageHref } from '../../divisions/sws/nav';

interface CartDrawerProps {
  onNavigate?: (path: string) => void;
  isSwsDivision?: boolean;
}

const SHOW_ONLINE_CHECKOUT = false;

export const CartDrawer: React.FC<CartDrawerProps> = ({ onNavigate, isSwsDivision = false }) => {
  const onlineBookingEnabled = useOnlineBookingEnabled();
  const {
    isCartDrawerOpen,
    closeCart,
    cartItems,
    cartSummary,
    updateQuantity,
    removeFromCart,
    savedItems,
    saveForLater,
    moveToCart,
    removeSavedItem,
    clearCart,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const reduceMotion = useReducedMotion();
  useBodyScrollLock(isCartDrawerOpen);

  const browseToPage = (page: 'services' | 'gallery' | 'rentals') => {
    closeCart();
    onNavigate?.(isSwsDivision ? swsPageHref(page) : `/${page}`);
  };

  useEffect(() => {
    if (!isCartDrawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isCartDrawerOpen, closeCart]);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    const res = applyCoupon(couponInput);
    if (res.success) {
      setCouponFeedback({ type: 'success', message: res.message });
      setCouponInput('');
    } else {
      setCouponFeedback({ type: 'error', message: res.message });
    }
  };

  const handleQuickCoupon = (code: string) => {
    const res = applyCoupon(code);
    if (res.success) {
      setCouponFeedback({ type: 'success', message: res.message });
    } else {
      setCouponFeedback({ type: 'error', message: res.message });
    }
  };

  const handleProceedToCheckout = () => {
    closeCart();
    if (onNavigate) {
      onNavigate('/checkout');
    } else {
      window.location.href = '/checkout';
    }
  };

  // Book the whole cart online: date, delivery address, advance by bank transfer.
  const handleBookOnline = () => {
    closeCart();
    const bookingPath = isSwsDivision ? `${CART_BOOKING_PATH}?division=sws` : CART_BOOKING_PATH;
    if (onNavigate) {
      onNavigate(bookingPath);
    } else {
      window.location.href = bookingPath;
    }
  };

  const progressPercent = Math.min(
    100,
    (cartSummary.subtotal / cartSummary.freeShippingThreshold) * 100
  );
  const showPriceSummary = cartItems.some(
    (item) => item.bookingKind !== 'gallery' || item.unitPrice > 0
  );

  // The panel slides up from the bottom on phones/tablets and in from the right on desktop (lg = 1024px).
  const slideFrom = window.matchMedia('(min-width: 1024px)').matches ? { x: '100%' } : { y: '100%' };
  const motionTime = reduceMotion ? 0 : undefined;

  return (
    // Bottom sheet on phones/tablets, side panel on desktop. Above every site header (the SWS header is z-997).
    <AnimatePresence>
      {isCartDrawerOpen && (
    <motion.div
      key="cart-drawer"
      className={`sws-themed fixed inset-0 z-[1100] overflow-hidden overscroll-contain bg-slate-950/70 backdrop-blur-xs flex items-end justify-center lg:items-stretch lg:justify-end ${isSwsDivision ? 'sws-cart-backdrop' : ''}`}
      onClick={closeCart}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: motionTime ?? 0.2, ease: 'easeOut' }}
    >
      <motion.div
        className="w-full max-h-[88dvh] rounded-t-2xl overflow-hidden bg-white shadow-2xl flex flex-col border-slate-200 lg:h-full lg:max-h-none lg:max-w-md lg:rounded-none lg:border-l"
        initial={reduceMotion ? { opacity: 0 } : slideFrom}
        animate={{ x: 0, y: 0, opacity: 1 }}
        exit={reduceMotion ? { opacity: 0 } : slideFrom}
        transition={{ duration: motionTime ?? 0.32, ease: [0.32, 0.72, 0, 1] }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
      >
        {/* Sheet handle (mobile) */}
        <div className={`flex justify-center pt-2 lg:hidden ${isSwsDivision ? 'sws-cart-sheet-handle' : 'bg-slate-900'}`} aria-hidden="true">
          <span className={`h-1 w-10 rounded-full ${isSwsDivision ? 'sws-cart-sheet-grabber' : 'bg-white/30'}`} />
        </div>
        {/* Header */}
        <div className={`p-4 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0 ${isSwsDivision ? 'sws-cart-header' : 'bg-slate-900 text-white'}`}>
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isSwsDivision ? 'sws-cart-header-icon' : 'bg-[#C6A15B]/20 text-[#C6A15B]'}`}>
              <ShoppingCart className="w-4 h-4" />
            </div>
            <div>
              <h3 className={`font-display text-sm font-bold ${isSwsDivision ? 'sws-cart-header-title' : 'text-white'}`}>Your Shopping Cart</h3>
              <span className={`text-[11px] font-mono ${isSwsDivision ? 'sws-cart-header-meta' : 'text-slate-400'}`}>
                {cartSummary.totalQuantity} {cartSummary.totalQuantity === 1 ? 'item' : 'items'} {isSwsDivision ? 'in your SWS cart' : 'across Mahdev Divisions'}
              </span>
            </div>
          </div>

          <button
            onClick={closeCart}
            className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center transition-colors cursor-pointer ${isSwsDivision ? 'sws-cart-header-close' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'}`}
            aria-label="Close cart drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Progress Indicator (for physical items) */}
        {cartSummary.requiresShippingAddress && (
          <div className="p-3 bg-[#F6E4E5] border-b border-[#861F31]/10 text-xs shrink-0">
            <div className="flex items-center justify-between font-medium text-slate-700 mb-1.5 text-[11px]">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#861F31]" />
                {cartSummary.isFreeShipping ? (
                  <strong className="text-[#861F31] font-bold">
                    You unlocked FREE Island-Wide Courier Delivery!
                  </strong>
                ) : (
                  <span>
                    Add <strong>{formatCurrency(Math.max(0, cartSummary.freeShippingThreshold - cartSummary.subtotal), 'LKR')}</strong> more for FREE delivery
                  </span>
                )}
              </span>
              <span className="font-mono font-bold text-[#861F31]">
                {progressPercent.toFixed(0)}%
              </span>
            </div>
            <div className="w-full h-1.5 bg-[#861F31]/15 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  cartSummary.isFreeShipping ? 'bg-[#861F31]' : 'bg-[#861F31]/70'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="min-h-32 overflow-y-auto overscroll-contain flex-1 p-4 space-y-3 divide-y divide-slate-100">
          {cartItems.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${isSwsDivision ? 'sws-cart-empty-icon' : 'bg-[#F6E4E5] text-[#861F31]'}`}>
                <ShoppingCart className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="font-display text-sm font-bold text-slate-900">Your Cart is Empty</h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  {isSwsDivision
                    ? 'Add SWS services, gallery experiences or rental items, then book directly with our team.'
                    : 'Add products, services or gallery experiences, then book everything online from your cart.'}
                </p>
              </div>
              <div className="flex flex-col gap-2 max-w-xs mx-auto pt-2">
                {!isSwsDivision && (
                  <Button
                    variant="electric"
                    size="sm"
                    onClick={() => {
                      closeCart();
                      if (onNavigate) onNavigate('/catalog');
                    }}
                    className="text-xs"
                  >
                    Browse Products
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => browseToPage('services')}
                  className="text-xs sws-cart-browse-button"
                >
                  Browse Services
                </Button>
                {isSwsDivision && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => browseToPage('rentals')}
                    className="text-xs sws-cart-browse-button"
                  >
                    Browse Rentals
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => browseToPage('gallery')}
                  className="text-xs sws-cart-browse-button"
                >
                  Browse Gallery
                </Button>
              </div>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="pt-3 first:pt-0 flex gap-3 items-start">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  className="w-[72px] h-[72px] rounded-xl object-contain bg-slate-100 border border-slate-200 shrink-0"
                />

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] uppercase font-bold text-[#861F31] tracking-wider">
                        {item.divisionName}
                      </span>
                      <span className="hidden sm:inline text-[9px] font-mono font-bold text-slate-500 bg-slate-100 px-1 py-0.5 rounded">
                        SKU: {(item as any).sku || item.id.toUpperCase().slice(-8)}
                      </span>
                    </div>
                    <h4 className="font-display text-[13px] font-bold leading-snug text-slate-900 line-clamp-2">
                      {item.name}
                    </h4>
                  </div>

                  {/* Variant & Service Metadata */}
                  <div className="flex flex-wrap gap-1">
                    {item.selectedVariant && (
                      <span className="text-[10px] font-mono text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                        {item.selectedVariant.name}
                      </span>
                    )}
                    {Object.entries(item.selectedOptions || {}).map(([name, value]) => (
                      <span key={name} className="text-[10px] font-mono text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                        {name}: {value}
                      </span>
                    ))}
                    {item.productType && item.productType !== 'physical' && (
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${
                        isSwsDivision
                          ? 'sws-cart-item-kind'
                          : 'text-[#861F31] bg-[#F6E4E5] border-[#861F31]/20'
                      }`}>
                        {item.bookingKind === 'gallery'
                          ? 'Gallery booking'
                          : item.bookingKind === 'service'
                            ? 'Service booking'
                            : String(item.productType).replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>

                  {item.bookingDetails?.date && (
                    <div className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span>{item.bookingDetails.date}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    {/* Stepper: 36px touch targets */}
                    <div className="flex items-center border border-slate-200 rounded-lg bg-white">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="h-9 w-9 inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-l-lg cursor-pointer"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-xs font-mono font-bold text-slate-800" aria-live="polite">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="h-9 w-9 inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-r-lg cursor-pointer"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Price and Savings */}
                    {(item.bookingKind !== 'gallery' || item.unitPrice > 0) && (
                      <div className="text-right">
                        {item.originalPrice && item.originalPrice > item.unitPrice && (
                          <span className="block text-[10px] text-slate-400 line-through font-mono">
                            {formatCurrency(item.originalPrice * item.quantity, 'LKR')}
                          </span>
                        )}
                        <span className="font-mono text-sm font-bold text-slate-900">
                          {formatCurrency(item.itemTotal, 'LKR')}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-[11px]">
                    <button
                      onClick={() => saveForLater(item.id)}
                      className="min-h-8 font-semibold text-[#861F31] hover:underline cursor-pointer"
                    >
                      Save for later
                    </button>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="min-h-8 inline-flex items-center gap-1 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}

          {savedItems.length > 0 && (
            <div className="pt-4">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-700">
                Saved for later ({savedItems.length})
              </h3>
              <ul className="divide-y divide-slate-100">
                {savedItems.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-2">
                    <img src={item.imageUrl} alt="" loading="lazy" decoding="async" className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 bg-slate-100 object-contain" />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-xs font-semibold text-slate-900">{item.name}</p>
                      {(item.bookingKind !== 'gallery' || item.unitPrice > 0) && (
                        <p className="text-[11px] text-slate-500">{formatCurrency(item.unitPrice, 'LKR')}</p>
                      )}
                    </div>
                    <button onClick={() => moveToCart(item.id)} className="text-[10px] font-semibold uppercase tracking-wide text-[#861F31] hover:underline cursor-pointer">
                      Move to cart
                    </button>
                    <button onClick={() => removeSavedItem(item.id)} className="p-0.5 text-slate-400 hover:text-rose-600 cursor-pointer" title="Remove saved item" aria-label="Remove saved item">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer Summary & Checkout */}
        {cartItems.length > 0 && (
          <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-slate-50 border-t border-slate-200 shrink-0 max-h-[52dvh] overflow-y-auto overscroll-contain space-y-3 shadow-[0_-8px_16px_-12px_rgba(0,0,0,0.25)]">
            {/* Promo Code Input */}
            <div className="space-y-1.5">
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-2 rounded-lg bg-[#F6E4E5] border border-[#861F31]/20 text-xs">
                  <div className="flex items-center gap-1.5 text-[#571220] font-medium">
                    <Tag className="w-3.5 h-3.5 text-[#861F31]" />
                    <span>Coupon <strong>{appliedCoupon.code}</strong> Applied</span>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-[#861F31] hover:text-[#6E1727] font-bold text-xs underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder={isSwsDivision ? 'Enter Promo Code' : 'Enter Promo Code (e.g. MAHDEV2026)'}
                    className="sws-cart-promo-input flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 uppercase font-mono tracking-wider focus:outline-none focus:ring-1 focus:ring-[#861F31] bg-white"
                  />
                  <Button type="submit" variant="secondary" size="sm" className="text-xs sws-cart-promo-apply">
                    Apply
                  </Button>
                </form>
              )}

              {couponFeedback && (
                <p
                  className={`text-[11px] ${
                    couponFeedback.type === 'success' ? 'text-[#861F31] font-semibold' : 'text-rose-600'
                  }`}
                >
                  {couponFeedback.message}
                </p>
              )}

              {/* Quick Coupon Suggestions */}
              {!appliedCoupon && !isSwsDivision && (
                <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-slate-500 overflow-x-auto pb-0.5">
                  <span className="shrink-0 text-slate-400 font-medium">Try:</span>
                  <button
                    onClick={() => handleQuickCoupon('MAHDEV2026')}
                    className="px-1.5 py-0.5 rounded bg-slate-200/80 hover:bg-slate-300 font-mono text-slate-700 cursor-pointer"
                  >
                    MAHDEV2026 (-10%)
                  </button>
                  <button
                    onClick={() => handleQuickCoupon('FREESHIP')}
                    className="px-1.5 py-0.5 rounded bg-slate-200/80 hover:bg-slate-300 font-mono text-slate-700 cursor-pointer"
                  >
                    FREESHIP
                  </button>
                </div>
              )}
            </div>

            {/* Calculations Breakdown */}
            {showPriceSummary && (
              <div className="space-y-1 text-xs pt-1 border-t border-slate-200">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({cartSummary.totalQuantity} items)</span>
                  <span className="font-mono font-bold text-slate-900">
                    {formatCurrency(cartSummary.subtotal, 'LKR')}
                  </span>
                </div>

                {cartSummary.productDiscountTotal > 0 && (
                  <div className="flex justify-between text-[#861F31] text-[11px]">
                    <span>Product Savings</span>
                    <span className="font-mono font-bold">
                      -{formatCurrency(cartSummary.productDiscountTotal, 'LKR')}
                    </span>
                  </div>
                )}

                {cartSummary.couponDiscountTotal > 0 && (
                  <div className="flex justify-between text-[#861F31] text-[11px]">
                    <span>Promo Discount ({appliedCoupon?.code})</span>
                    <span className="font-mono font-bold">
                      -{formatCurrency(cartSummary.couponDiscountTotal, 'LKR')}
                    </span>
                  </div>
                )}

                {cartSummary.requiresShippingAddress && (
                  <div className="flex justify-between text-slate-600">
                    <span>Estimated Delivery</span>
                    <span className="font-mono text-slate-900">
                      {cartSummary.isFreeShipping ? (
                        <span className="text-[#861F31] font-bold">FREE</span>
                      ) : (
                        formatCurrency(cartSummary.shippingFee, 'LKR')
                      )}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Grand Total</span>
                  <span className="font-mono text-base text-[#861F31] font-bold">
                    {formatCurrency(cartSummary.grandTotal, 'LKR')}
                  </span>
                </div>
              </div>
            )}

            {/* Transition Note */}
            <div className="hidden sm:flex p-2.5 text-[10px] text-black items-start gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-black shrink-0 mt-0.5" />
              <span>
                {onlineBookingEnabled
                  ? 'Book online to choose a delivery date and pay the advance by bank transfer, or order on WhatsApp. Our team confirms every order.'
                  : 'Place your order on WhatsApp: your items, SKU codes and delivery total are sent to our team to confirm.'}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              {onlineBookingEnabled && (
              <button
                type="button"
                onClick={handleBookOnline}
                className="w-full min-h-12 py-3 px-4 rounded-xl bg-[#861F31] hover:bg-[#6E1727] text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Book online</span>
              </button>
              )}

              <button
                onClick={() => {
                  openWhatsAppOrder({
                    customerName: 'Valued Customer',
                    customerPhone: '075 092 8078',
                    items: cartItems.map((it) => ({
                      name: it.name,
                      sku: (it as any).sku || it.id.toUpperCase().slice(-8),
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
                }}
                className="w-full min-h-12 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order via WhatsApp</span>
              </button>

              {/* Online checkout is hidden for now (orders are taken on WhatsApp); set SHOW_ONLINE_CHECKOUT to re-enable. */}
              {SHOW_ONLINE_CHECKOUT && (
              <button
                onClick={handleProceedToCheckout}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#861F31] to-[#6E1727] hover:from-[#6E1727] hover:to-[#571220] text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              )}

              <div className="flex items-center justify-between text-[11px] pt-1">
                <button
                  onClick={clearCart}
                  className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  Clear Cart
                </button>
                <button
                  onClick={() => {
                    closeCart();
                    if (onNavigate) onNavigate('/catalog');
                  }}
                  className="font-semibold text-[#861F31] hover:text-[#6E1727] cursor-pointer"
                >
                  Browse Products →
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>
  );
};
