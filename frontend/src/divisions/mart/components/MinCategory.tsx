import React from 'react';
import { ChevronDown } from 'lucide-react';
import { MartCategory } from '../../../data/martData';
import { useMartNav } from '../MartNavContext';
import { EMPTY_QUERY } from '../route';

/** Slim text category bar shown under the header on every page except home (hidden on phones). */
export const MinCategory: React.FC<{ categories: MartCategory[] }> = ({ categories }) => {
  const { route, go, hrefFor } = useMartNav();
  const active = route.view === 'list' ? route.query.category : null;
  if (categories.length === 0) return null;

  return (
    <nav className="mx-mincat" aria-label="Categories">
      <div className="mx-mincat-inner">
        {categories.map((category) => {
          const target = { view: 'list', query: { ...EMPTY_QUERY, category: category.id } } as const;
          return (
            <a
              key={category.id}
              href={hrefFor(target)}
              aria-current={active === category.id || active === category.slug ? 'true' : undefined}
              onClick={(event) => { event.preventDefault(); go(target); }}
            >
              {category.name}<ChevronDown size={16} aria-hidden="true" />
            </a>
          );
        })}
      </div>
    </nav>
  );
};
