import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import { CartItem, CartSummary, CouponCode, CartVariantSelection, CartBookingDetails } from '../types/cart';
import { CatalogProduct, ProductVariantOption } from '../types/catalog';
import { analyticsService } from '../services/analyticsService';
import { cmsService } from '../services/cmsService';
import { CmsCoupon } from '../types/cms';
import { formatCurrency } from '../utils/currency';
import { useFirestoreDataContext } from './FirestoreDataContext';
import { getCurrentSiteScope, getSiteStorageKey } from '../utils/siteScope';

interface CartContextType {
  cartItems: CartItem[];
  cartSummary: CartSummary;
  addToCart: (
    product: CatalogProduct | any,
    variant?: ProductVariantOption | CartVariantSelection | null,
    quantity?: number,
    bookingDetails?: CartBookingDetails,
    selectedOptions?: Record<string, string>
  ) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  savedItems: CartItem[];
  saveForLater: (cartItemId: string) => void;
  moveToCart: (cartItemId: string) => void;
  removeSavedItem: (cartItemId: string) => void;
  appliedCoupon: CouponCode | null;
  validateCoupon: (
    code: string,
    subtotal?: number,
    divisionId?: string
  ) => { success: boolean; message: string; coupon?: CouponCode; discount: number };
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  isCartDrawerOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  totalQuantity: number;
}

const VALID_COUPONS: CouponCode[] = [
  {
    code: 'MAHDEV2026',
    description: '10% Corporate Launch Discount across all divisions',
    discountType: 'percentage',
    discountValue: 10,
  },
  {
    code: 'CEYLON15',
    description: '15% Off Orders above Rs. 10,000 on Pure Ceylon Goods',
    discountType: 'percentage',
    discountValue: 15,
    minOrderAmount: 10000,
  },
  {
    code: 'FREESHIP',
    description: 'Complimentary Island-Wide Courier Dispatch',
    discountType: 'free_shipping',
    discountValue: 0,
  },
  {
    code: 'WELCOME5',
    description: 'Rs. 1,000 Instant Welcome Credit (Min order Rs. 5,000)',
    discountType: 'fixed',
    discountValue: 1000,
    minOrderAmount: 5000,
  },
];

// Defaults until set in Admin → Settings → Commerce (deliveryFee / freeDeliveryThreshold).
const DEFAULT_FREE_SHIPPING_THRESHOLD = 15000; // LKR
const DEFAULT_SHIPPING_RATE = 650; // LKR islandwide delivery

// The cart is kept on this device so it survives refreshes and later visits.
const CART_STORAGE_KEY = 'mahdev_cart_v1';
const SAVED_STORAGE_KEY = 'mahdev_cart_saved_v1';

function loadStoredCart(key: string = CART_STORAGE_KEY): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(key) || '[]');
    return Array.isArray(parsed)
      ? parsed.filter((item): item is CartItem =>
          Boolean(item) && typeof item === 'object' &&
          typeof (item as CartItem).id === 'string' &&
          typeof (item as CartItem).quantity === 'number' &&
          typeof (item as CartItem).itemTotal === 'number')
      : [];
  } catch {
    return [];
  }
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [siteScope, setSiteScope] = useState(getCurrentSiteScope);
  const siteScopeRef = useRef(siteScope);
  const cartStorageKey = getSiteStorageKey(CART_STORAGE_KEY, siteScope);
  const savedStorageKey = getSiteStorageKey(SAVED_STORAGE_KEY, siteScope);
  const [cartItems, setCartItems] = useState<CartItem[]>(() => loadStoredCart(getSiteStorageKey(CART_STORAGE_KEY, getCurrentSiteScope())));
  const { siteSettings } = useFirestoreDataContext();
  const shippingRate = typeof siteSettings?.deliveryFee === 'number' ? siteSettings.deliveryFee : DEFAULT_SHIPPING_RATE;
  const freeShippingThreshold = typeof siteSettings?.freeDeliveryThreshold === 'number'
    ? siteSettings.freeDeliveryThreshold
    : DEFAULT_FREE_SHIPPING_THRESHOLD;

  useEffect(() => {
    try {
      window.localStorage.setItem(cartStorageKey, JSON.stringify(cartItems));
    } catch {
      // Storage may be full or blocked (private mode); the cart still works for this visit.
    }
  }, [cartItems, cartStorageKey]);
  const [savedItems, setSavedItems] = useState<CartItem[]>(() => loadStoredCart(getSiteStorageKey(SAVED_STORAGE_KEY, getCurrentSiteScope())));
  useEffect(() => {
    try {
      window.localStorage.setItem(savedStorageKey, JSON.stringify(savedItems));
    } catch {
      // Storage may be full or blocked; saved items still work for this visit.
    }
  }, [savedItems, savedStorageKey]);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponCode | null>(null);

  useEffect(() => {
    const handleSiteChange = () => {
      const nextScope = getCurrentSiteScope();
      if (siteScopeRef.current === nextScope) return;
      siteScopeRef.current = nextScope;
      setSiteScope(nextScope);
      setCartItems(loadStoredCart(getSiteStorageKey(CART_STORAGE_KEY, nextScope)));
      setSavedItems(loadStoredCart(getSiteStorageKey(SAVED_STORAGE_KEY, nextScope)));
      setAppliedCoupon(null);
      setIsCartDrawerOpen(false);
    };
    window.addEventListener('mahdev:routechange', handleSiteChange);
    return () => window.removeEventListener('mahdev:routechange', handleSiteChange);
  }, []);

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [cmsCoupons, setCmsCoupons] = useState<CmsCoupon[]>(() => cmsService.getAll<CmsCoupon>('coupons'));
  const cmsCouponsRef = useRef(cmsCoupons);

  useEffect(() => {
    const refreshCoupons = () => {
      const coupons = cmsService.getAll<CmsCoupon>('coupons');
      cmsCouponsRef.current = coupons;
      setCmsCoupons(coupons);
    };
    const unsubscribe = cmsService.subscribe('coupons', refreshCoupons);
    refreshCoupons();
    return unsubscribe;
  }, []);

  // Comprehensive cart calculations
  const cartSummary: CartSummary = useMemo(() => {
    const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cartItems.reduce((sum, item) => sum + item.itemTotal, 0);

    const totalOriginalPrice = cartItems.reduce((sum, item) => {
      const orig = item.originalPrice !== undefined ? item.originalPrice : item.unitPrice;
      return sum + orig * item.quantity;
    }, 0);

    const productDiscountTotal = Math.max(0, totalOriginalPrice - subtotal);

    const requiresShippingAddress = cartItems.some(
      (item) => item.productType === 'physical'
    );

    const requiresBookingInfo = cartItems.some((item) =>
      ['service', 'package', 'bookable_service'].includes(item.productType)
    );

    // Shipping calculations
    let isFreeShipping = false;
    let shippingFee = 0;

    if (requiresShippingAddress && subtotal > 0) {
      // A threshold of 0 means free delivery is turned off in admin.
      if ((freeShippingThreshold > 0 && subtotal >= freeShippingThreshold) || appliedCoupon?.discountType === 'free_shipping') {
        isFreeShipping = true;
        shippingFee = 0;
      } else {
        shippingFee = shippingRate;
      }
    }

    // Coupon discount calculations
    let couponDiscountTotal = 0;
    if (appliedCoupon && subtotal > 0) {
      if (
        appliedCoupon.minOrderAmount === undefined ||
        subtotal >= appliedCoupon.minOrderAmount
      ) {
        if (appliedCoupon.discountType === 'percentage') {
          couponDiscountTotal = (subtotal * appliedCoupon.discountValue) / 100;
        } else if (appliedCoupon.discountType === 'fixed') {
          couponDiscountTotal = Math.min(subtotal, appliedCoupon.discountValue);
        }
        if (appliedCoupon.maxDiscount !== undefined) {
          couponDiscountTotal = Math.min(couponDiscountTotal, appliedCoupon.maxDiscount);
        }
      }
    }

    const tax = 0; // Tax included or standard
    const grandTotal = Math.max(0, subtotal - couponDiscountTotal + shippingFee + tax);

    return {
      items: cartItems,
      totalQuantity,
      subtotal,
      totalOriginalPrice,
      productDiscountTotal,
      couponDiscountTotal,
      appliedCoupon,
      shippingFee,
      isFreeShipping,
      freeShippingThreshold,
      tax,
      grandTotal,
      requiresShippingAddress,
      requiresBookingInfo,
    };
  }, [cartItems, appliedCoupon, shippingRate, freeShippingThreshold]);

  const addToCart = (
    product: CatalogProduct | any,
    variant?: ProductVariantOption | CartVariantSelection | null,
    quantity: number = 1,
    bookingDetails?: CartBookingDetails,
    selectedOptions: Record<string, string> = {}
  ) => {
    if (quantity <= 0) return;

    const variantId = variant?.id || 'standard';
    const optionKey = Object.entries(selectedOptions)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, value]) => `${encodeURIComponent(name)}:${encodeURIComponent(value)}`)
      .join('|');
    const cartItemId = `${product.id}_${variantId}${optionKey ? `_options_${optionKey}` : ''}`;

    const basePrice = Number(product.price) || 0;
    const priceModifier = Number(variant?.priceModifier) || 0;
    const unitPrice = basePrice + priceModifier;

    const originalPrice = product.originalPrice !== undefined ? Number(product.originalPrice) + priceModifier : undefined;

    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => item.id === cartItemId);

      if (existingIndex > -1) {
        const updated = [...prevItems];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          itemTotal: unitPrice * newQty,
          itemDiscount: originalPrice ? (originalPrice - unitPrice) * newQty : 0,
          bookingDetails: bookingDetails || updated[existingIndex].bookingDetails,
        };
        return updated;
      } else {
        const newItem: CartItem = {
          id: cartItemId,
          productId: product.id,
          sku: variant?.sku || product.sku || `SKU-${product.id}`,
          name: product.name,
          slug: product.slug || product.id,
          divisionId: product.divisionId || product.division || 'mart',
          divisionName: product.divisionName || 'Mahdev Group',
          productType: product.productType || 'physical',
          bookingKind: product.bookingKind,
          unitPrice,
          originalPrice,
          discountPercent: product.discountPercent,
          selectedVariant: variant
            ? {
                id: variant.id,
                name: variant.name,
                sku: variant.sku,
                priceModifier: variant.priceModifier,
                weight: 'weight' in variant ? variant.weight : undefined,
                color: 'color' in variant ? variant.color : undefined,
                dimensions: 'dimensions' in variant ? variant.dimensions : undefined,
              }
            : undefined,
          selectedOptions: Object.keys(selectedOptions).length ? { ...selectedOptions } : undefined,
          quantity,
          imageUrl: product.imageUrl || 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80',
          leadTimeDays: product.leadTimeDays,
          bookingDetails,
          itemTotal: unitPrice * quantity,
          itemDiscount: originalPrice ? (originalPrice - unitPrice) * quantity : 0,
        };
        return [...prevItems, newItem];
      }
    });

    analyticsService.trackAddToCart(
      product.id,
      product.name,
      unitPrice,
      quantity
    );

    setIsCartDrawerOpen(true);
  };

  const removeFromCart = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  // Save for later: move a line out of the cart into the saved list, and back again.
  const saveForLater = (cartItemId: string) => {
    const item = cartItems.find((current) => current.id === cartItemId);
    if (!item) return;
    setCartItems((prev) => prev.filter((current) => current.id !== cartItemId));
    setSavedItems((prev) => [...prev.filter((current) => current.id !== cartItemId), item]);
  };

  const moveToCart = (cartItemId: string) => {
    const item = savedItems.find((current) => current.id === cartItemId);
    if (!item) return;
    setSavedItems((prev) => prev.filter((current) => current.id !== cartItemId));
    setCartItems((prev) => {
      const existing = prev.find((current) => current.id === cartItemId);
      if (!existing) return [...prev, item];
      const quantity = existing.quantity + item.quantity;
      return prev.map((current) => current.id === cartItemId
        ? { ...current, quantity, itemTotal: current.unitPrice * quantity }
        : current);
    });
  };

  const removeSavedItem = (cartItemId: string) => {
    setSavedItems((prev) => prev.filter((current) => current.id !== cartItemId));
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }

    setCartItems((prev) =>
      prev.map((item) => {
        if (item.id === cartItemId) {
          const itemTotal = item.unitPrice * quantity;
          const itemDiscount = item.originalPrice ? (item.originalPrice - item.unitPrice) * quantity : 0;
          return {
            ...item,
            quantity,
            itemTotal,
            itemDiscount,
          };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
  };

  const validateCoupon = (
    code: string,
    subtotal = cartSummary.subtotal,
    divisionId?: string
  ): { success: boolean; message: string; coupon?: CouponCode; discount: number } => {
    const trimmed = code.trim().toUpperCase();
    const now = Date.now();
    const currentCoupons = cmsCouponsRef.current;
    const configuredCoupons = currentCoupons.filter((coupon) => {
      if (!coupon.isActive || coupon.isDeleted) return false;
      if (coupon.validFrom && new Date(`${coupon.validFrom}T00:00:00`).getTime() > now) return false;
      if (coupon.validUntil && new Date(`${coupon.validUntil}T23:59:59`).getTime() < now) return false;
      if (coupon.usageLimit > 0 && coupon.usageCount >= coupon.usageLimit) return false;
      return true;
    });
    const cmsCoupon = configuredCoupons.find((coupon) => coupon.code.toUpperCase() === trimmed);
    const found = cmsCoupon
      ? {
          code: cmsCoupon.code,
          description: cmsCoupon.description,
          discountType: cmsCoupon.discountType,
          discountValue: cmsCoupon.discountValue,
          minOrderAmount: cmsCoupon.minSpend,
          maxDiscount: cmsCoupon.maxDiscount,
          expiryDate: cmsCoupon.validUntil,
        }
      : currentCoupons.length === 0
        ? VALID_COUPONS.find((coupon) => coupon.code === trimmed)
        : undefined;

    if (!found) {
      return { success: false, message: `Coupon code "${code}" is invalid or expired.`, discount: 0 };
    }

    if (found.minOrderAmount && subtotal < found.minOrderAmount) {
      return {
        success: false,
        message: `Coupon "${trimmed}" requires a minimum subtotal of ${formatCurrency(found.minOrderAmount, 'LKR')}.`,
        discount: 0,
      };
    }

    if (
      cmsCoupon?.divisionRestriction &&
      cmsCoupon.divisionRestriction !== 'all' &&
      divisionId &&
      (divisionId === 'all' || cmsCoupon.divisionRestriction !== divisionId)
    ) {
      return {
        success: false,
        message: `This coupon is only valid for the ${cmsCoupon.divisionRestriction} division.`,
        discount: 0,
      };
    }

    let discount = found.discountType === 'percentage'
      ? subtotal * found.discountValue / 100
      : found.discountType === 'fixed'
        ? found.discountValue
        : 0;
    if (found.maxDiscount !== undefined) discount = Math.min(discount, found.maxDiscount);
    discount = Math.max(0, Math.min(subtotal, discount));
    return {
      success: true,
      message: `Promo code "${found.code}" applied: ${found.description}`,
      coupon: found,
      discount,
    };
  };

  const applyCoupon = (code: string): { success: boolean; message: string } => {
    const result = validateCoupon(code);
    if (result.success && result.coupon) setAppliedCoupon(result.coupon);
    return { success: result.success, message: result.message };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const openCart = () => setIsCartDrawerOpen(true);
  const closeCart = () => setIsCartDrawerOpen(false);
  const toggleCart = () => setIsCartDrawerOpen((prev) => !prev);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartSummary,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        savedItems,
        saveForLater,
        moveToCart,
        removeSavedItem,
        appliedCoupon,
        validateCoupon,
        applyCoupon,
        removeCoupon,
        isCartDrawerOpen,
        openCart,
        closeCart,
        toggleCart,
        totalQuantity: cartSummary.totalQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
