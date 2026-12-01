import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SEOHead } from '../../components/layout/SEOHead';
import { divisionSeo } from './seo';
import { findProduct } from './catalog';
import { MartNav, MartNavContext } from './MartNavContext';
import { MartRoute, buildSearch, routeHref } from './route';
import { useMartCatalog } from './useMartCatalog';
import { useMartRoute } from './useMartRoute';
import { CartPage } from './components/CartPage';
import { CategoryStrip } from './components/CategoryStrip';
import { HomePage } from './components/HomePage';
import { ListingPage } from './components/ListingPage';
import { MartFooter } from './components/MartFooter';
import { MartHeader } from './components/MartHeader';
import { MinCategory } from './components/MinCategory';
import { ProductPage } from './components/ProductPage';
import { Toast, ToastData } from './components/Toast';
import { WishlistPage } from './components/WishlistPage';
import { DivisionStatisticsSection } from '../../components/common/DivisionStatisticsSection';
import { DivisionTestimonialsSection } from '../../components/common/DivisionTestimonialsSection';
import './mart.css';

interface MartViewProps {
  onNavigate: (route: string) => void;
}

const TOAST_MS = 3500;

export const MartView: React.FC<MartViewProps> = ({ onNavigate }) => {
  const { route, go } = useMartRoute();
  const { products, categories, loading } = useMartCatalog();
  const [toast, setToast] = useState<ToastData | null>(null);

  // Toast clears itself; a new toast restarts the timer.
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const hrefFor = useCallback((target: MartRoute) => routeHref(target, window.location.pathname), []);
  const notify = useCallback((message: string, action?: ToastData['action']) => setToast({ message, action }), []);
  const nav = useMemo<MartNav>(
    () => ({ route, go, hrefFor, navigateApp: onNavigate, notify }),
    [route, go, hrefFor, onNavigate, notify],
  );

  // Product pages get their own title, description and image; cart and wishlist stay out of search results.
  const product = route.view === 'product' ? findProduct(products, route.id) : undefined;
  const seo = {
    title: product ? `${product.name} | ${divisionSeo.brand}` : divisionSeo.title,
    description: product?.shortDescription || divisionSeo.description,
    canonicalUrl: `${divisionSeo.canonicalOrigin}/${product ? buildSearch({ view: 'product', id: product.slug || product.id }) : ''}`,
    ogImage: product?.imageUrl || undefined,
    noIndex: route.view === 'cart' || route.view === 'wishlist',
  };


  return (
    <MartNavContext.Provider value={nav}>
      <div className="mx mx-root">
        <SEOHead {...seo} />
        <MartHeader categories={categories} />
        {route.view === 'home' ? <CategoryStrip categories={categories} loading={loading} /> : <MinCategory categories={categories} />}

        <section className="mx-main" id="mx-main">
          {route.view === 'home' && (
            <>
              <HomePage products={products} categories={categories} loading={loading} />
              <DivisionStatisticsSection divisionId="mart" />
              <DivisionTestimonialsSection divisionId="mart" title="What our customers say" />
            </>
          )}
          {route.view === 'list' && <ListingPage query={route.query} products={products} categories={categories} loading={loading} />}
          {route.view === 'product' && <ProductPage productKey={route.id} products={products} loading={loading} />}
          {route.view === 'cart' && <CartPage products={products} />}
          {route.view === 'wishlist' && <WishlistPage products={products} />}
        </section>

        <MartFooter categories={categories} />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </MartNavContext.Provider>
  );
};
