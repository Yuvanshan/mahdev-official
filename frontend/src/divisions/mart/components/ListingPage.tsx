import React, { useMemo, useState } from 'react';
import { SearchX, SlidersHorizontal, X } from 'lucide-react';
import { MartCategory, Product } from '../../../data/martData';
import { useDialogFocus } from '../../../hooks/useDialogFocus';
import { getPriceBounds } from '../../../components/common/PriceRangeFilter';
import { filterProducts, paginate } from '../catalog';
import { useMartNav } from '../MartNavContext';
import { EMPTY_QUERY, ListQuery, SORT_KEYS, SortKey } from '../route';
import { FilterPanel } from './FilterPanel';
import { Pagination } from './Pagination';
import { ProductCard } from './ProductCard';
import { GridSkeleton } from './Skeletons';

interface ListingPageProps {
  query: ListQuery;
  products: Product[];
  categories: MartCategory[];
  loading: boolean;
}

const SORT_LABELS: Record<SortKey, string> = {
  featured: 'Relevance',
  'price-low': 'Price: Low to High',
  'price-high': 'Price: High to Low',
  rating: 'Rating',
  'name-asc': 'Name: A to Z',
  'name-desc': 'Name: Z to A',
};

export const ListingPage: React.FC<ListingPageProps> = ({ query, products, categories, loading }) => {
  const { go } = useMartNav();
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetRef = useDialogFocus<HTMLDivElement>(sheetOpen, () => setSheetOpen(false));

  const bounds = useMemo(() => getPriceBounds(products.map((p) => p.price)), [products]);
  const showRatings = useMemo(() => products.some((p) => p.rating > 0), [products]);
  const results = useMemo(() => filterProducts(products, categories, query), [products, categories, query]);
  const page = paginate(results, query.page);

  const activeCategory = categories.find((c) => c.id === query.category || c.slug === query.category);
  const heading = query.q ? `Results for "${query.q}"` : activeCategory?.name ?? 'All products';

  // Filter edits go back to page 1 and replace history so sliders do not flood the back button.
  const update = (patch: Partial<ListQuery>, options: { replace?: boolean; keepScroll?: boolean } = { replace: true, keepScroll: true }) =>
    go({ view: 'list', query: { ...query, page: 1, ...patch } }, options);
  // Like the reference, "clear all" resets price, category, rating and stock; the search text stays.
  const clearFilters = () => go({ view: 'list', query: { ...EMPTY_QUERY, q: query.q } }, { replace: true, keepScroll: true });

  const panel = (
    <FilterPanel
      query={query} categories={categories} bounds={bounds} showRatings={showRatings}
      onChange={update} onClear={clearFilters}
    />
  );

  return (
    <div className="mx-list">
      <div className="mx-layout">
        <aside className="mx-filters--side" aria-label="Filters">{panel}</aside>

        <section className="mx-results" aria-label="Products">
          <div className="mx-toolbar">
            <div>
              <h1>{heading}</h1>
              {!loading && <small aria-live="polite">{page.total > 0 ? `Showing ${page.from} to ${page.to} of ${page.total} products` : '0 products'}</small>}
            </div>
            <div className="mx-sort">
              <button type="button" className="mx-filter-open" onClick={() => setSheetOpen(true)}>
                <SlidersHorizontal size={16} aria-hidden="true" />Filters
              </button>
              <label htmlFor="mx-sort">Sort by</label>
              <select id="mx-sort" value={query.sort} onChange={(e) => update({ sort: SORT_KEYS.find((k) => k === e.target.value) ?? 'featured' })}>
                {SORT_KEYS.map((key) => <option key={key} value={key}>{SORT_LABELS[key]}</option>)}
              </select>
            </div>
          </div>

          {loading ? <GridSkeleton /> : page.total === 0 ? (
            <div className="mx-noresults">
              <SearchX size={72} aria-hidden="true" />
              <h2>Sorry, no results found!</h2>
              <p>Please check the spelling or try searching for something else</p>
            </div>
          ) : (
            <>
              <div className="mx-grid">{page.items.map((product) => <ProductCard key={product.id} product={product} variant="grid" />)}</div>
              <Pagination page={page.page} pages={page.pages} onPage={(n) => update({ page: n }, { replace: false, keepScroll: false })} />
            </>
          )}
        </section>
      </div>

      {sheetOpen && (
        <>
          <div className="mx-sheet-backdrop" onClick={() => setSheetOpen(false)} aria-hidden="true" />
          <div className="mx-sheet" ref={sheetRef} role="dialog" aria-modal="true" aria-label="Filters" tabIndex={-1}>
            <div className="mx-sheet-body">{panel}</div>
            <div className="mx-sheet-foot">
              <button type="button" className="mx-btn mx-btn--blue mx-btn--block" onClick={() => setSheetOpen(false)}>
                <X size={16} aria-hidden="true" />Show {page.total} products
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
