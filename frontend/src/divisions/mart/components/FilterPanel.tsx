import React, { useId, useState } from 'react';
import { ChevronDown, ChevronUp, Star } from 'lucide-react';
import { MartCategory } from '../../../data/martData';
import { ListQuery } from '../route';
import { PriceSlider } from './PriceSlider';

interface Bounds { min: number; max: number }

interface FilterPanelProps {
  query: ListQuery;
  categories: MartCategory[];
  bounds: Bounds | null;
  showRatings: boolean;
  onChange: (patch: Partial<ListQuery>) => void;
  onClear: () => void;
}

const RATING_OPTIONS = [4, 3, 2, 1];

/** Collapsible filter block: uppercase title, chevron, radio list. */
const Block: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  const [open, setOpen] = useState(true);
  const id = useId();
  return (
    <div className="mx-fblock">
      <button type="button" className="mx-fhead" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
        <span>{title}</span>{open ? <ChevronUp size={20} aria-hidden="true" /> : <ChevronDown size={20} aria-hidden="true" />}
      </button>
      {open && <div id={id} className="mx-flist">{children}</div>}
    </div>
  );
};

export const FilterPanel: React.FC<FilterPanelProps> = ({ query, categories, bounds, showRatings, onChange, onClear }) => {
  const group = useId();
  const showPrice = bounds !== null && bounds.max > bounds.min;

  return (
    <div className="mx-fcard">
      <div className="mx-filters-head">
        <h2>Filters</h2>
        <button type="button" className="mx-link-btn" onClick={onClear}>clear all</button>
      </div>
      <div className="mx-fbody">
        {showPrice && (
          <div className="mx-fblock">
            <span className="mx-ftitle">Price</span>
            {/* Remount when the URL values change from outside (clear all, back button). */}
            <PriceSlider key={`${query.min}-${query.max}`} bounds={bounds} min={query.min} max={query.max} onCommit={(min, max) => onChange({ min, max })} />
          </div>
        )}

        {categories.length > 0 && (
          <Block title="Category">
            <div role="radiogroup" aria-label="Category">
              {categories.map((category) => (
                <label key={category.id} className="mx-fopt">
                  <input
                    type="radio" name={`${group}-cat`}
                    checked={query.category === category.id || query.category === category.slug}
                    onChange={() => onChange({ category: category.id })}
                  />
                  <span>{category.name} ({category.itemCount})</span>
                </label>
              ))}
            </div>
          </Block>
        )}

        {showRatings && (
          <Block title="Ratings">
            <div role="radiogroup" aria-label="Ratings">
              {RATING_OPTIONS.map((value) => (
                <label key={value} className="mx-fopt">
                  <input type="radio" name={`${group}-rating`} checked={query.rating === value} onChange={() => onChange({ rating: value })} />
                  <span className="mx-fopt-stars">{value}<Star size={12} fill="currentColor" aria-hidden="true" /> &amp; above</span>
                </label>
              ))}
            </div>
          </Block>
        )}

        <div className="mx-fblock">
          <span className="mx-ftitle">Availability</span>
          <label className="mx-fopt">
            <input type="checkbox" checked={query.inStock} onChange={(e) => onChange({ inStock: e.target.checked })} />
            <span>In stock only</span>
          </label>
        </div>
      </div>
    </div>
  );
};
