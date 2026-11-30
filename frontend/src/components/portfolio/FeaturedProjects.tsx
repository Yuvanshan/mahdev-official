import React, { useMemo, useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { DIVISION_LIST } from '../../config/divisions';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { OptimizedImage } from '../ui/OptimizedImage';
import { Reveal } from './MainReveal';
import { SectionHead } from './SectionHead';

interface FeaturedProjectsProps {
  onNavigate: (route: string) => void;
}

const FEATURED_COUNT = 4;

// Four featured works by default; "View all" shows the rest, filterable by division. Tiles open /project/:id.
export const FeaturedProjects: React.FC<FeaturedProjectsProps> = ({ onNavigate }) => {
  const { portfolio } = useFirestoreDataContext();
  const [showAll, setShowAll] = useState(false);
  const [division, setDivision] = useState('all');

  const items = useMemo(
    () => portfolio.filter((p) => p.status !== 'archived' && p.imageUrl?.trim()),
    [portfolio]
  );
  const itemDivision = (p: (typeof items)[number]) => String(p.divisionId || p.division || '');
  // Only offer filters for divisions that actually have works.
  const filters = DIVISION_LIST.filter((d) => items.some((p) => itemDivision(p) === d.id));
  const filtered = division === 'all' ? items : items.filter((p) => itemDivision(p) === division);
  const visible = showAll ? filtered : filtered.slice(0, FEATURED_COUNT);

  if (items.length === 0) return null;

  return (
    <section id="portfolio" className="mw-section" aria-labelledby="portfolio-heading">
      <div className="mw-c">
        <div className="mw-projects-head">
          <Reveal>
            <SectionHead eyebrow="Portfolio" title="Selected work" id="portfolio-heading" align="left" />
          </Reveal>
          {items.length > FEATURED_COUNT && (
            <Reveal delayMs={200}>
              <button type="button" className="mw-btn mw-btn--outline" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
                {showAll ? 'Show fewer' : 'View all projects'} <ArrowRight aria-hidden="true" />
              </button>
            </Reveal>
          )}
        </div>

        {showAll && filters.length > 1 && (
          <div role="group" aria-label="Filter works by division" className="mw-filters">
            {[{ id: 'all', shortName: 'All' }, ...filters].map((f) => (
              <button key={f.id} type="button" className="mw-chip" aria-pressed={division === f.id} onClick={() => setDivision(f.id)}>
                {f.shortName}
              </button>
            ))}
          </div>
        )}

        <div className="mw-tiles">
          {visible.map((p, index) => (
            <Reveal key={p.id} delayMs={(index % 4) * 100 + 300}>
              <a
                href={`/project/${p.id}`}
                className="mw-tile"
                onClick={(e) => { e.preventDefault(); onNavigate(`/project/${p.id}`); }}
              >
                <OptimizedImage src={p.imageUrl.trim()} alt="" sizes="(min-width: 768px) 50vw, 100vw" />
                <div className="mw-tile__shade" />
                <div className="mw-tile__body">
                  <span className="mw-tile__cat">{p.category}</span>
                  <h3 className="mw-tile__title">{p.title}</h3>
                  {(p.location || p.client) && (
                    <div className="mw-tile__where"><MapPin aria-hidden="true" />{p.location || p.client}</div>
                  )}
                </div>
                <div className="mw-tile__go"><ArrowRight aria-hidden="true" /></div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
