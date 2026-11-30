import { useMemo } from 'react';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { selectMartCategories, selectMartProducts } from './catalog';

/** Published Mart products and their categories from the shared data layer. */
export function useMartCatalog() {
  const { products: rawProducts, categories: rawCategories, isProductsLoading, isInitialLoading } = useFirestoreDataContext();
  const products = useMemo(() => selectMartProducts(rawProducts, rawCategories), [rawProducts, rawCategories]);
  const categories = useMemo(() => selectMartCategories(rawCategories, products), [rawCategories, products]);
  // Skeletons only while nothing has arrived yet; a refresh never blanks the page.
  const loading = (isProductsLoading || isInitialLoading) && products.length === 0;
  return { products, categories, loading };
}
