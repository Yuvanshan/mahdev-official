import React from 'react';
import { Camera, FolderTree, Gift, Headphones, Home, Laptop, Lightbulb, LucideIcon, Monitor, Package, ShoppingBag, Smartphone, Sparkles, Tag, Zap } from 'lucide-react';
import { MartCategory } from '../../../data/martData';
import { useMartNav } from '../MartNavContext';
import { EMPTY_QUERY } from '../route';

const ICONS: Record<string, LucideIcon> = {
  Camera,
  FolderTree,
  Gift,
  Headphones,
  Home,
  Laptop,
  Lightbulb,
  Monitor,
  Package,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tag,
  Zap,
};

interface CategoryStripProps {
  categories: MartCategory[];
  loading: boolean;
}

/** Home-page category navigation; the row scrolls horizontally on narrow screens. */
export const CategoryStrip: React.FC<CategoryStripProps> = ({ categories, loading }) => {
  const { route, go, hrefFor } = useMartNav();
  const active = route.view === 'list' ? route.query.category : null;

  if (loading) {
    return (
      <div className="mx-cats" aria-hidden="true">
        <div className="mx-cats-inner">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="mx-cat"><span className="mx-cat-ico mx-skel" /><span className="mx-skel mx-skel-line" style={{ width: 56 }} /></div>
          ))}
        </div>
      </div>
    );
  }
  if (categories.length === 0) return null;

  return (
    <nav className="mx-cats" aria-label="Categories">
      <div className={`mx-cats-inner${categories.length < 6 ? ' mx-cats-inner--few' : ''}`}>
        {categories.map((category) => {
          const Icon = ICONS[category.iconName] ?? Package;
          const target = { view: 'list', query: { ...EMPTY_QUERY, category: category.id } } as const;
          return (
            <a
              key={category.id}
              className="mx-cat"
              href={hrefFor(target)}
              aria-current={active === category.id || active === category.slug ? 'true' : undefined}
              onClick={(event) => { event.preventDefault(); go(target); }}
            >
              <span className="mx-cat-ico">
                {category.imageUrl ? <img src={category.imageUrl} alt="" loading="lazy" decoding="async" /> : <Icon size={40} aria-hidden="true" />}
              </span>
              <span className="mx-cat-name">{category.name}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
};
