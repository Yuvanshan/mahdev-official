import React, { useMemo } from 'react';
import { PackageOpen } from 'lucide-react';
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

  const { featured, rows } = useMemo(() => {
    const newest = sortProducts(products, 'featured');
    const toList = (query: Partial<typeof EMPTY_QUERY>) => () => go({ view: 'list', query: { ...EMPTY_QUERY, ...query } });
    const candidates: Row[] = [
      { title: 'All products', items: newest, viewAll: toList({}) },
      { title: 'Best sellers', items: newest.filter((p) => p.isBestSeller), viewAll: toList({}) },
      { title: 'Trending', items: newest.filter((p) => p.isTrending), viewAll: toList({}) },
      ...categories.map((category) => ({
        title: category.name,
        items: newest.filter((p) => productInMartCategory(p.category, category)),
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
    return {
      featured: newest.filter((p) => p.isFeatured || p.isBestSeller || p.isTrending),
      rows: unique,
    };
  }, [products, categories, go]);

  if (loading) {
    return <div className="mx-home"><RowSkeleton /><RowSkeleton /></div>;
  }
  if (products.length === 0) {
    return <EmptyState icon={<PackageOpen size={40} />} title="No products yet" />;
  }

  return (
    <div className="mx-home">
      <BannerSlider products={featured.length ? featured : products} />
      {rows.map((row) => (
        <ProductRow
          key={`${row.title}-${row.items[0].id}`}
          title={row.title}
          products={row.items.slice(0, ROW_SIZE)}
          onViewAll={row.viewAll}
        />
      ))}
    </div>
  );
};
