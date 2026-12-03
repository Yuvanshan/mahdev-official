import React, { useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useDivisionFilter } from '../../components/common/DivisionFilter';
import { ImageWithShimmer } from '../../components/ui/ImageWithShimmer';
import { pageHref, swsGalleryCategoryFromPath, swsGalleryCategoryHref } from './nav';

/** Same normalisation DivisionFilter uses for category ids ("day-tours" and "Day Tours" match). */
export const categoryKey = (label: string) => label.trim().toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ');

export interface CategoryEntry {
  label: string;
  image?: string;
}

/** One entry per distinct category, with the first item's photo as its thumbnail. */
export function buildCategories(items: Array<{ category?: string; image?: string }>): CategoryEntry[] {
  const seen = new Map<string, CategoryEntry>();
  items.forEach(({ category, image }) => {
    const label = (category || '').trim();
    if (label && !seen.has(categoryKey(label))) seen.set(categoryKey(label), { label, image });
  });
  return Array.from(seen.values());
}

interface ListingLayoutProps {
  title: string;
  crumb: string;
  categories: CategoryEntry[];
  children: React.ReactNode;
  className?: string;
  syncGalleryCategoryUrl?: boolean;
}

/** Inner-page frame: breadcrumb, category list on the left (chips on phones), content on the right. */
export const ListingLayout: React.FC<ListingLayoutProps> = ({
  title,
  crumb,
  categories,
  children,
  className,
  syncGalleryCategoryUrl = true,
}) => {
  const filter = useDivisionFilter();
  const setFilter = filter?.setFilter;
  const active = filter?.filter.category ?? 'all';
  useEffect(() => {
    if (!syncGalleryCategoryUrl || crumb.toLowerCase() !== 'gallery' || !setFilter) return;
    const syncCategory = () => {
      const category = swsGalleryCategoryFromPath(window.location.pathname)
        || new URLSearchParams(window.location.search).get('category')
        || '';
      setFilter({ category: category ? categoryKey(category) : 'all' });
    };
    window.addEventListener('popstate', syncCategory);
    return () => window.removeEventListener('popstate', syncCategory);
  }, [crumb, setFilter, syncGalleryCategoryUrl]);
  const select = (key: string) => {
    setFilter?.({ category: key });
    if (!syncGalleryCategoryUrl || crumb.toLowerCase() !== 'gallery') return;
    const nextPath = swsGalleryCategoryHref(key === 'all' ? '' : key);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(window.history.state, '', nextPath);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  return (
    <div className={`sws-listing${className ? ` ${className}` : ''}`}>
      <div className="sws-container">
        <nav className="sws-crumb" aria-label="Breadcrumb">
          <a href={pageHref('home')}>Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{crumb}</span>
        </nav>
        <div className={`sws-listing__row${categories.length > 0 && filter ? ' sws-listing__row--cats' : ''}`}>
          {categories.length > 0 && filter && (
            <aside className={`sws-cats sws-cats--${crumb.toLowerCase()}`} aria-label={`${crumb} categories`}>
              <ul>
                <li>
                  <button type="button" aria-pressed={active === 'all'} onClick={() => select('all')}>
                    <span className="sws-cats__label">All {crumb.toLowerCase()}<small>Show everything</small></span>
                  </button>
                </li>
                {categories.map(({ label, image }) => {
                  const key = categoryKey(label);
                  return (
                    <li key={key}>
                      <button type="button" aria-pressed={active === key} onClick={() => select(key)}>
                        {image && <img src={image} alt="" loading="lazy" width={40} height={40} />}
                        <span className="sws-cats__label">{label}<small>Explore selection</small></span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </aside>
          )}
          <div className="sws-listing__main">
            <h1 className="sws-listing__title">{title}</h1>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

interface ListingCardProps {
  title: string;
  src: string;
  fallbackSources?: string[];
  alt: string;
  onOpen: () => void;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  watermark?: boolean;
  badge?: string;
}

/** Photo card: image eases from 1.05 to 1 on hover, white glass pill with the title and a turning arrow. */
export const ListingCard: React.FC<ListingCardProps> = ({ title, src, fallbackSources, alt, onOpen, loading = 'lazy', fetchPriority, watermark, badge }) => (
  <button type="button" className="sws-lcard" onClick={onOpen} aria-label={`Open ${title}`}>
    <span className="sws-lcard__img">
      <span className="sws-lcard__zoom">
        <ImageWithShimmer
          src={src}
          fallbackSources={fallbackSources}
          alt={alt}
          className="absolute inset-0"
          loading={loading}
          fetchPriority={fetchPriority}
          fallbackClassName="bg-[#FFFCF7]"
          watermarkLabel={watermark ? 'SWS EVENT MANAGEMENT' : undefined}
        />
      </span>
      {badge && <span className="sws-lcard__badge">{badge}</span>}
      <span className="sws-lcard__pill">
        <span className="sws-lcard__title">{title}</span>
        <span className="sws-lcard__icon"><ArrowUpRight aria-hidden="true" /></span>
      </span>
    </span>
  </button>
);

export const ListingSkeleton: React.FC<{ variant?: 'photo' | 'rental' }> = ({ variant = 'photo' }) => (
  <div className="sws-lgrid" aria-busy="true">
    {Array.from({ length: 6 }, (_, index) => (
      <div className="sws-listing-skeleton" key={index}>
        <div className="sws-skeleton" />
        {variant === 'rental' && (
          <>
            <div className="sws-skeleton-line sws-skeleton-line--short" />
            <div className="sws-skeleton-line" />
            <div className="sws-skeleton-button" />
          </>
        )}
      </div>
    ))}
  </div>
);

interface ChipRowProps {
  label: string;
  chips: string[];
  value: string;
  onChange: (value: string) => void;
}

/** Rounded filter chips (the reference's sub-category tabs). "" means all. */
export const ChipRow: React.FC<ChipRowProps> = ({ label, chips, value, onChange }) => {
  if (chips.length === 0) return null;
  return (
    <div className="sws-chips" role="group" aria-label={label}>
      {['', ...chips].map((chip) => (
        <button key={chip || 'all'} type="button" aria-pressed={value === chip} onClick={() => onChange(chip)}>
          {chip || 'All'}
        </button>
      ))}
    </div>
  );
};
