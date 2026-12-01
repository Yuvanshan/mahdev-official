import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, PackageOpen, Sparkles } from 'lucide-react';
import { MartCategory, Product, productInMartCategory } from '../../../data/martData';
import { sortProducts } from '../catalog';
import { useMartNav } from '../MartNavContext';
import { EMPTY_QUERY } from '../route';
import { BannerSlider } from './BannerSlider';
import { EmptyState } from './EmptyState';
import { ProductRow } from './ProductRow';
import { RowSkeleton } from './Skeletons';

interface HomePageProps {
  products: Product[];
  categories: MartCategory[];
  loading: boolean;
}

const ROW_SIZE = 12;

interface Row {
  title: string;
  items: Product[];
  viewAll: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ products, categories, loading }) => {
  const { go } = useMartNav();
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  );
  useEffect(() => {
    const viewport = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobileViewport(viewport.matches);
    update();
    viewport.addEventListener('change', update);
    return () => viewport.removeEventListener('change', update);
  }, []);
  const shopAll = () => go({ view: 'list', query: EMPTY_QUERY });
  const featuredProducts = useMemo(() => sortProducts(products, 'featured'), [products]);

  const rows = useMemo(() => {
    const toList = (query: Partial<typeof EMPTY_QUERY>) => () => go({ view: 'list', query: { ...EMPTY_QUERY, ...query } });
    const candidates: Row[] = [
      { title: 'All products', items: featuredProducts, viewAll: toList({}) },
      { title: 'Best sellers', items: featuredProducts.filter((p) => p.isBestSeller), viewAll: toList({}) },
      { title: 'Trending', items: featuredProducts.filter((p) => p.isTrending), viewAll: toList({}) },
      ...categories.map((category) => ({
        title: category.name,
        items: featuredProducts.filter((p) => productInMartCategory(p.category, category)),
        viewAll: toList({ category: category.id }),
      })),
    ];
    // Drop empty rows and rows that repeat an earlier row exactly.
    const seen = new Set<string>();
    const unique = candidates.filter((row) => {
      const key = row.items.slice(0, ROW_SIZE).map((p) => p.id).join('|');
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return unique;
  }, [featuredProducts, categories, go]);

  return (
    <div className="mx-home">
      <BannerSlider products={featuredProducts} />

      <section className="mx-home-intro">
        <div className="mx-home-intro-copy">
          <span className="mx-home-eyebrow"><Sparkles size={14} aria-hidden="true" /> Mahdev Online Mart</span>
          <h1>Thoughtful finds for home, celebrations and everyday life.</h1>
          <p>Explore event decor, ambient lighting, smart tech and more in one easy-to-browse store.</p>
          <button type="button" className="mx-home-cta" onClick={shopAll}>
            Explore all products <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
        {categories.length > 0 && (
          <div className="mx-home-intro-note" aria-label={`${categories.length} collections available`}>
            <span className="mx-home-intro-note-number">{categories.length.toString().padStart(2, '0')}</span>
            <span className="mx-home-intro-note-label">collections<br />to explore</span>
          </div>
        )}
      </section>

      {loading ? (
        <><RowSkeleton /><RowSkeleton /></>
      ) : products.length === 0 ? (
        <EmptyState
          icon={<PackageOpen size={40} />}
          title="Our collection is getting ready"
          hint="Products will appear here as soon as the store inventory is available."
        />
      ) : (
        (isMobileViewport ? rows.slice(0, 2) : rows).map((row) => (
          <ProductRow
            key={`${row.title}-${row.items[0].id}`}
            title={row.title}
            products={row.items.slice(0, isMobileViewport ? 6 : ROW_SIZE)}
            onViewAll={row.viewAll}
          />
        ))
      )}
    </div>
  );
};
