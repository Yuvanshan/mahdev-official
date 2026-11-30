// Mart in-site routing: state lives in the query string so every page is linkable and the App router is untouched.

export const SORT_KEYS = ['featured', 'price-low', 'price-high', 'rating', 'name-asc', 'name-desc'] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export const PAGE_SIZE = 12;

export interface ListQuery {
  category: string | null;
  q: string;
  sort: SortKey;
  min: number | null;
  max: number | null;
  /** Minimum star rating, 0 = any. */
  rating: number;
  inStock: boolean;
  page: number;
}

export const EMPTY_QUERY: ListQuery = {
  category: null,
  q: '',
  sort: 'featured',
  min: null,
  max: null,
  rating: 0,
  inStock: false,
  page: 1,
};

export type MartRoute =
  | { view: 'home' }
  | { view: 'list'; query: ListQuery }
  | { view: 'product'; id: string }
  | { view: 'cart' }
  | { view: 'wishlist' };

const MAX_TEXT = 120;

// Numeric params are untrusted: accept only finite numbers inside [min, max].
const readNumber = (value: string | null, min: number, max: number): number | null => {
  if (value === null || value.trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : null;
};

const readText = (value: string | null): string => (value ?? '').trim().slice(0, MAX_TEXT);

const decodeSegment = (segment: string): string => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return '';
  }
};

export function parseRoute(pathname: string, search: string): MartRoute {
  const params = new URLSearchParams(search);

  // Legacy path links (/mart/product/<id>, /mart/category/<id>) keep working.
  const legacyProduct = pathname.match(/^\/mart\/product\/([^/]+)/);
  if (legacyProduct) {
    const id = decodeSegment(legacyProduct[1]).slice(0, MAX_TEXT);
    if (id) return { view: 'product', id };
  }

  const view = params.get('view');
  if (view === 'cart') return { view: 'cart' };
  if (view === 'wishlist') return { view: 'wishlist' };

  const productId = readText(params.get('product') || params.get('sku') || params.get('id'));
  if (productId) return { view: 'product', id: productId };

  const legacyCategory = pathname.match(/^\/mart\/category\/([^/]+)/);
  const category = readText(params.get('category')) || (legacyCategory ? decodeSegment(legacyCategory[1]).slice(0, MAX_TEXT) : '');
  const sortParam = params.get('sort');
  const query: ListQuery = {
    category: category || null,
    q: readText(params.get('search')),
    sort: SORT_KEYS.find((key) => key === sortParam) ?? 'featured',
    min: readNumber(params.get('min'), 0, 1e9),
    max: readNumber(params.get('max'), 0, 1e9),
    rating: readNumber(params.get('rating'), 0, 5) ?? 0,
    inStock: params.get('instock') === '1',
    page: Math.floor(readNumber(params.get('page'), 1, 10000) ?? 1),
  };

  const isList = view === 'list' || query.category !== null || query.q !== '' || query.min !== null ||
    query.max !== null || query.rating > 0 || query.inStock || query.sort !== 'featured';
  return isList ? { view: 'list', query } : { view: 'home' };
}

export function buildSearch(route: MartRoute): string {
  const params = new URLSearchParams();
  if (route.view === 'cart' || route.view === 'wishlist') params.set('view', route.view);
  if (route.view === 'product') params.set('product', route.id);
  if (route.view === 'list') {
    const { query } = route;
    params.set('view', 'list');
    if (query.category) params.set('category', query.category);
    if (query.q) params.set('search', query.q);
    if (query.sort !== 'featured') params.set('sort', query.sort);
    if (query.min !== null) params.set('min', String(query.min));
    if (query.max !== null) params.set('max', String(query.max));
    if (query.rating > 0) params.set('rating', String(query.rating));
    if (query.inStock) params.set('instock', '1');
    if (query.page > 1) params.set('page', String(query.page));
  }
  const text = params.toString();
  return text ? `?${text}` : '';
}

/** Legacy path links collapse to the site root so new links stay query-based. */
const basePath = (pathname: string) => (/^\/mart\/(product|category)\//.test(pathname) ? '/mart' : pathname);

export function routeHref(route: MartRoute, pathname: string): string {
  return `${basePath(pathname)}${buildSearch(route)}`;
}
