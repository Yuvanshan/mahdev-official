// Pure catalogue helpers: derive Mart products and categories, then filter, sort and paginate them.
import {
  MartCategory,
  Product,
  mapFirestoreCategoryToMart,
  mapFirestoreProductToMart,
  productInMartCategory,
} from '../../data/martData';
import type { FirestoreDataContextValue } from '../../context/FirestoreDataContext';
import { isSameDivision } from '../../services/firestore/divisions';
import { matchesFilterSearch } from '../../components/common/DivisionFilter';
import { ListQuery, PAGE_SIZE } from './route';

type RawProducts = FirestoreDataContextValue['products'];
type RawCategories = FirestoreDataContextValue['categories'];
type DivisionMeta = { division?: string; divisionId?: string; status?: string; isPublished?: boolean };

/** Newest listed first, then featured first (same default order the old catalogue used). */
const compareDefault = (a: Product, b: Product): number => {
  const aListed = a.listedAt ? Date.parse(a.listedAt) || 0 : 0;
  const bListed = b.listedAt ? Date.parse(b.listedAt) || 0 : 0;
  if (aListed || bListed) return bListed - aListed;
  return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
};

/** Published Mart products only: nothing is invented, the list is exactly what was added. */
export function selectMartProducts(rawProducts: RawProducts, rawCategories: RawCategories): Product[] {
  return (rawProducts || [])
    .filter((raw) => {
      const p = raw as unknown as DivisionMeta;
      return (!p.division || p.division === 'mart' || p.divisionId === 'mart') &&
        p.isPublished !== false && !['draft', 'archived'].includes(String(p.status || '').toLowerCase());
    })
    .map((raw) => mapFirestoreProductToMart(raw, rawCategories));
}

/** Mart categories that hold at least one product, with live item counts. */
export function selectMartCategories(rawCategories: RawCategories, products: Product[]): MartCategory[] {
  const used = new Set(products.map((p) => p.category));
  return (rawCategories || [])
    .filter((raw) => {
      const c = raw as unknown as DivisionMeta & { id: string; slug?: string };
      return isSameDivision(c.division, 'mart') || isSameDivision(c.divisionId, 'mart') ||
        (!c.division && !c.divisionId && (used.has(c.id) || (!!c.slug && used.has(c.slug))));
    })
    .map(mapFirestoreCategoryToMart)
    .map((category) => ({
      ...category,
      itemCount: products.filter((p) => productInMartCategory(p.category, category)).length,
    }))
    .filter((category) => category.itemCount > 0);
}

export function sortProducts(products: Product[], sort: ListQuery['sort']): Product[] {
  const sorted = [...products];
  switch (sort) {
    case 'price-low': return sorted.sort((a, b) => a.price - b.price);
    case 'price-high': return sorted.sort((a, b) => b.price - a.price);
    case 'rating': return sorted.sort((a, b) => b.rating - a.rating);
    case 'name-asc': return sorted.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
    case 'name-desc': return sorted.sort((a, b) => b.name.localeCompare(a.name, undefined, { sensitivity: 'base' }));
    default: return sorted.sort(compareDefault);
  }
}

export function filterProducts(products: Product[], categories: MartCategory[], query: ListQuery): Product[] {
  const selected = query.category
    ? categories.find((c) => c.id === query.category || c.slug === query.category) ?? { id: query.category }
    : undefined;
  const filtered = products.filter((p) => {
    if (selected && !productInMartCategory(p.category, selected)) return false;
    if (query.q && !matchesFilterSearch(query.q, [p.name, p.description, p.brand, p.categoryName, ...p.tags].join(' '))) return false;
    if (query.inStock && !p.inStock) return false;
    if (query.min !== null && p.price < query.min) return false;
    if (query.max !== null && p.price > query.max) return false;
    if (query.rating > 0 && p.rating < query.rating) return false;
    return true;
  });
  return sortProducts(filtered, query.sort);
}

export interface Page<T> {
  items: T[];
  page: number;
  pages: number;
  total: number;
  from: number;
  to: number;
}

/** Out-of-range pages clamp to the last page so a stale URL never shows an empty grid. */
export function paginate<T>(items: T[], page: number, size = PAGE_SIZE): Page<T> {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * size;
  const slice = items.slice(start, start + size);
  return { items: slice, page: current, pages, total: items.length, from: items.length ? start + 1 : 0, to: start + slice.length };
}

/** Page numbers to show: first, last, and a window around the current page (0 marks a gap). */
export function pageWindow(current: number, pages: number): number[] {
  const wanted = new Set([1, pages, current - 1, current, current + 1].filter((n) => n >= 1 && n <= pages));
  const sorted = [...wanted].sort((a, b) => a - b);
  const out: number[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push(0);
    out.push(n);
  });
  return out;
}

/** Product id used in links: slug when present, else id. Lookup accepts id, slug or sku. */
export function findProduct(products: Product[], key: string): Product | undefined {
  const clean = key.trim().toLowerCase();
  const exact = products.find((p) => p.id.toLowerCase() === clean || p.slug?.toLowerCase() === clean || p.sku?.toLowerCase() === clean);
  // Old shared links matched by name text, so keep that as a last resort.
  return exact ?? (clean.length >= 3 ? products.find((p) => p.name.toLowerCase().includes(clean)) : undefined);
}
