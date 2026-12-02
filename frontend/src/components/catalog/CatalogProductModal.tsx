import React, { useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Star,
  CheckCircle2,
  AlertTriangle,
  Infinity as InfinityIcon,
  ShieldCheck,
  Truck,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Cpu,
  Layers,
  Camera,
  Compass,
  ArrowRight,
  Download,
  Layers as LayersIcon,
  Check,
  Share2,
  ShoppingCart,
  MessageCircle,
} from 'lucide-react';
import { CatalogProduct, ProductVariantOption } from '../../types/catalog';
import { catalogService } from '../../services/catalogService';
import { useCart } from '../../context/CartContext';
import { ProductReviews } from '../shop/ProductReviews';
import { openWhatsAppInquiry } from '../../utils/whatsapp';
import { formatCurrency } from '../../utils/currency';
import { ImageWithShimmer } from '../ui/ImageWithShimmer';
import { ImageZoomFrame } from '../common/ImageZoomFrame';
import { getImageAltForPhoto, getRecordImageAlt } from '../../config/imageAlt';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

interface CatalogProductModalProps {
  product: CatalogProduct | null;
  onClose: () => void;
  onSelectRelated: (product: CatalogProduct) => void;
}

export const CatalogProductModal: React.FC<CatalogProductModalProps> = ({
  product,
  onClose,
  onSelectRelated,
}) => {
  if (!product) return null;

  return (
    <CatalogProductModalContent
      key={product.id}
      product={product}
      onClose={onClose}
      onSelectRelated={onSelectRelated}
    />
  );
};

const CatalogProductModalContent: React.FC<
  Omit<CatalogProductModalProps, 'product'> & { product: CatalogProduct }
> = ({ product, onClose, onSelectRelated }) => {
  const { addToCart, openCart } = useCart();
  const [selectedImage, setSelectedImage] = useState(product.imageUrl);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantOption | undefined>(
    undefined
  );
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (product.optionGroups || []).map((group) => [group.name, ''])
    )
  );
  const [quantity, setQuantity] = useState(1);
  const [actionSuccess, setActionSuccess] = useState(false);
  const titleId = useId();
  const dialogRef = useDialogFocus<HTMLDivElement>(true, onClose);
  useBodyScrollLock(true);

  const relatedProducts = catalogService.getRelatedProducts(product, 3);
  const missingVariantSelection = Boolean(product.variants?.options.length && !selectedVariant);
  const missingOptionSelection = (product.optionGroups || []).some(
    (group) => !selectedOptions[group.name]
  );
  const missingRequiredSelection = missingVariantSelection || missingOptionSelection;

  const currentPrice = (product.price + (selectedVariant?.priceModifier || 0)) * quantity;

  const handleAddToCart = () => {
    if (missingRequiredSelection) return;
    addToCart(product, selectedVariant, quantity, undefined, selectedOptions);
    setActionSuccess(true);
    setTimeout(() => {
      setActionSuccess(false);
    }, 2500);
  };

  const handleBuyNow = () => {
    if (missingRequiredSelection) return;
    addToCart(product, selectedVariant, quantity, undefined, selectedOptions);
    onClose();
    openCart();
  };

  // Portalled to <body> and above every site header (the SWS header is z-997), so a transformed or
  // stacked parent can never put the bar and its close button underneath the page chrome.
  return createPortal(
    <AnimatePresence>
      <div className="sws-themed sws-popup-backdrop fixed inset-0 z-[1100] overflow-y-auto overscroll-contain bg-neutral-950/70 backdrop-blur-sm flex items-start justify-center p-2 pt-[max(.5rem,env(safe-area-inset-top))] pb-[max(.5rem,env(safe-area-inset-bottom))] sm:items-center sm:p-6 sm:pt-[max(1.5rem,env(safe-area-inset-top))] lg:p-8 lg:pt-[max(2rem,env(safe-area-inset-top))]">
        <motion.div
          ref={dialogRef}
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 20 }}
          transition={{ duration: 0.25 }}
          className="relative my-2 bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[calc(100dvh-1rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] overflow-hidden flex flex-col border border-neutral-200 sm:my-0 sm:max-h-[min(90dvh,calc(100dvh-3rem))]"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
        >
          {/* Top Bar with SKU & Close Button: never scrolls away, the button always keeps its width */}
          <div className="shrink-0 px-4 py-3 sm:px-6 sm:py-4 border-b border-neutral-100 flex items-center justify-between gap-3 bg-neutral-50">
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-xs font-mono font-bold text-neutral-500 bg-neutral-200/80 px-2.5 py-1 rounded">
                SKU: {selectedVariant ? selectedVariant.sku : product.sku}
              </span>
              <span className="text-xs text-neutral-400">|</span>
              <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                {product.divisionName}
              </span>
              <span className="text-xs text-neutral-500 font-medium hidden sm:inline">
                {product.categoryName}
              </span>
            </div>

            <button
              onClick={onClose}
              className="shrink-0 inline-flex h-10 w-10 items-center justify-center rounded-lg text-neutral-500 hover:text-neutral-800 hover:bg-neutral-200/60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#861F31]"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Content Scrollable Area */}
          <div className="min-h-0 overflow-y-auto overscroll-contain p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6 sm:pb-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left Column: Gallery */}
              <div className="space-y-4">
                <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200">
                  <ImageZoomFrame
                    imageKey={selectedImage}
                    label={product.name}
                    className="absolute inset-0 rounded-xl"
                  >
                    <ImageWithShimmer
                      src={selectedImage}
                      alt={getRecordImageAlt(product)}
                      className="absolute inset-0"
                      imageFit="contain"
                      fallbackClassName="bg-[#FFFCF7]"
                    />
                  </ImageZoomFrame>
                  {product.discountPercent && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 text-xs font-bold bg-red-600 text-white rounded-md">
                      -{product.discountPercent}% OFF
                    </span>
                  )}
                </div>

                {/* Thumbnails */}
                {product.gallery && product.gallery.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {product.gallery.map((imgUrl, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(imgUrl)}
                        className={`relative w-20 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                          selectedImage === imgUrl
                            ? 'border-amber-600 ring-2 ring-amber-500/30'
                            : 'border-neutral-200 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <ImageWithShimmer src={imgUrl} alt={getImageAltForPhoto(getRecordImageAlt(product), index, product.gallery.length)} className="absolute inset-0" imageFit="contain" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Assurance Points */}
                <div className="pt-4 border-t border-neutral-100 space-y-2.5 text-xs text-neutral-600">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Certified Genuine Mahdev Verified Quality Guarantee</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Express Island-Wide & Global Air Courier Shipping</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Product Info & Configuration */}
              <div className="flex flex-col justify-between space-y-6">
                <div>
                  {/* Brand & Type */}
                  <div className="text-xs text-neutral-400 uppercase tracking-wider font-semibold mb-1">
                    {product.brand} • <span className="text-neutral-700 capitalize">{product.productType ? String(product.productType).replace(/_/g, ' ') : 'Product'}</span>
                  </div>

                  {/* Title */}
                  <h2 id={titleId} className="text-2xl font-serif text-neutral-900 mb-2 font-medium leading-tight">
                    {product.name}
                  </h2>
                  {product.color && (
                    <p className="mb-3 text-xs text-neutral-600">
                      Color: <span className="font-semibold text-neutral-900">{product.color}</span>
                    </p>
                  )}

                  {/* Rating & Stock Summary */}
                  <div className="flex items-center gap-4 mb-4">
                    {product.reviewsCount > 0 && product.rating > 0 ? (
                      <div className="flex items-center gap-1.5">
                        <div className="flex text-amber-400">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < Math.floor(product.rating)
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-neutral-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-bold text-neutral-800">{product.rating}</span>
                        <span className="text-xs text-neutral-400">({product.reviewsCount} customer reviews)</span>
                      </div>
                    ) : (
                      <span className="text-xs text-neutral-500">No customer reviews yet</span>
                    )}
                  </div>

                  {/* Pricing */}
                  <div className="flex items-baseline gap-3 mb-4 p-3.5 bg-neutral-50 rounded-xl border border-neutral-200/80">
                    <span className="text-3xl font-bold text-neutral-900">
                      {formatCurrency(currentPrice, 'LKR')}
                    </span>
                    {product.originalPrice && (
                      <span className="text-sm text-neutral-400 line-through">
                        {formatCurrency(product.originalPrice * quantity, 'LKR')}
                      </span>
                    )}
                    <span className="text-xs text-neutral-500 font-mono ml-auto">
                      Currency: LKR
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-neutral-600 leading-relaxed mb-6">
                    {product.description}
                  </p>

                  {/* Variants Selector if present */}
                  {product.variants && (
                    <div className="space-y-2 mb-6">
                      <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                        Select {product.variants.type}:
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {product.variants.options.map((opt) => {
                          const isSelected = selectedVariant?.id === opt.id;
                          return (
                            <button
                              key={opt.id}
                              onClick={() => setSelectedVariant(opt)}
                              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                                isSelected
                                  ? 'bg-neutral-900 text-white border-neutral-900 shadow-xs'
                                  : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-300'
                              }`}
                            >
                              <span>{opt.name}</span>
                              {opt.priceModifier ? (
                                <span className="ml-1 opacity-80">(+{formatCurrency(opt.priceModifier, 'LKR')})</span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {product.optionGroups?.map((group) => (
                    <label key={group.id} className="mb-4 block space-y-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
                        Select {group.name}
                      </span>
                      <select
                        value={selectedOptions[group.name] || ''}
                        onChange={(event) =>
                          setSelectedOptions((previous) => ({
                            ...previous,
                            [group.name]: event.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                      >
                        <option value="" disabled>Choose {group.name}</option>
                        {group.options.map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </label>
                  ))}

                  {/* Quantity Selector for physical products */}
                  {product.productType === 'physical' && (
                    <div className="flex items-center gap-3 mb-6">
                      <span className="text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                        Quantity:
                      </span>
                      <div className="inline-flex items-center border border-neutral-200 rounded-lg bg-neutral-50">
                        <button
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="px-3 py-1.5 text-neutral-600 hover:bg-neutral-200/70 rounded-l-lg transition-colors font-bold text-sm"
                        >
                          -
                        </button>
                        <span className="px-4 py-1 text-sm font-semibold text-neutral-800 font-mono">
                          {quantity}
                        </span>
                        <button
                          onClick={() => setQuantity(quantity + 1)}
                          className="px-3 py-1.5 text-neutral-600 hover:bg-neutral-200/70 rounded-r-lg transition-colors font-bold text-sm"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-xs text-neutral-400">
                        Available Stock: <strong>{product.stockQuantity}</strong> units
                      </span>
                    </div>
                  )}
                </div>

                {/* Primary CTA & Interactive Feedback */}
                <div className="space-y-2">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      onClick={handleAddToCart}
                      disabled={missingRequiredSelection}
                      className="flex-1 w-full py-3.5 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white cursor-pointer min-h-[44px]"
                    >
                      {actionSuccess ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Added to Cart!</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4 shrink-0" />
                          <span>Add to Cart ({formatCurrency(currentPrice, 'LKR')})</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleBuyNow}
                      disabled={missingRequiredSelection}
                      className="py-3.5 px-5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition-all bg-[#861F31] hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white cursor-pointer min-h-[44px] shrink-0"
                    >
                      <ShoppingCart className="w-4 h-4 shrink-0" />
                      <span>Order Now</span>
                    </button>
                  </div>


                  {/* Direct WhatsApp Instant Inquiry */}
                  <button
                    type="button"
                    onClick={() => {
                      openWhatsAppInquiry({
                        title: product.name,
                        sku: product.sku || product.id,
                        productId: product.id,
                        category: product.categoryName,
                        divisionName: product.divisionId === 'sws' ? 'SWS Event Management' : product.divisionId === 'u1' ? 'U1 Studio' : 'Mahdev Online Mart',
                        price: currentPrice,
                        description: product.shortDescription || product.description,
                        type: 'product',
                      });
                    }}
                    className="w-full py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Inquire via WhatsApp</span>
                  </button>

                </div>
              </div>
            </div>

            {/* Product Specifications Section */}
            {Array.isArray(product.specifications) && product.specifications.length > 0 && (
              <div className="pt-6 border-t border-neutral-200">
                <h3 className="text-base font-semibold text-neutral-900 mb-4 flex items-center gap-2">
                  <LayersIcon className="w-4 h-4 text-amber-600" />
                  <span>Technical Specifications & Metadata</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {product.specifications.map((spec, index) => (
                    <div
                      key={index}
                      className="flex justify-between p-3 bg-neutral-50 rounded-lg border border-neutral-200/70"
                    >
                      <span className="font-medium text-neutral-500">{spec.label}</span>
                      <span className="font-semibold text-neutral-900 text-right ml-4">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 border-t border-neutral-200 pt-6">
              <ProductReviews productId={product.id} />
            </div>

            {/* Related Products from Master Catalog */}
            {relatedProducts.length > 0 && (
              <div className="pt-6 border-t border-neutral-200">
                <h3 className="text-base font-semibold text-neutral-900 mb-4">
                  Related Catalog Products & Services
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {relatedProducts.map((rel) => (
                    <div
                      key={rel.id}
                      onClick={() => onSelectRelated(rel)}
                      className="group p-3 rounded-xl border border-neutral-200 hover:border-neutral-300 hover:shadow-xs transition-all cursor-pointer bg-neutral-50/50 flex flex-col justify-between"
                    >
                      <div className="relative aspect-16/10 rounded-lg overflow-hidden mb-2 bg-neutral-200">
                        <ImageWithShimmer src={rel.imageUrl} alt={getRecordImageAlt(rel)} className="absolute inset-0" imageClassName="transition-transform duration-300 group-hover:scale-105" />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-amber-700 tracking-wider">
                          {rel.divisionName}
                        </span>
                        <h4 className="text-xs font-medium text-neutral-900 line-clamp-1 group-hover:text-amber-600 transition-colors">
                          {rel.name}
                        </h4>
                        <p className="text-xs font-bold text-neutral-900 mt-1">
                          {formatCurrency(rel.price, 'LKR')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};
