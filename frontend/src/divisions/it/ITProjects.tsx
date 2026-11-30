import React, { useMemo, useState } from 'react';
import { DataLoadingOverlay } from '../../components/common/DataLoadingOverlay';
import { ITProjectCard } from './ITProjectCard';
import { ITProjectLightbox } from './ITProjectLightbox';
import type { ITProject } from './useITProjects';

interface ITProjectsProps {
  projects: ITProject[];
  loading: boolean;
  onNavigate: (route: string) => void;
}

/** Category sections, each a heading over a card grid (the reference's project-page structure). */
export const ITProjects: React.FC<ITProjectsProps> = ({ projects, loading, onNavigate }) => {
  const [active, setActive] = useState<ITProject | null>(null);
  // Group by category, keeping first-seen order.
  const groups = useMemo(() => {
    const map = new Map<string, ITProject[]>();
    projects.forEach((project) => map.set(project.category, [...(map.get(project.category) || []), project]));
    return Array.from(map.entries());
  }, [projects]);

  return (
    <div id="projects" className="itx-projects">
      {loading ? (
        <div className="itx-wrap"><div className="itx-state"><DataLoadingOverlay message="Loading projects" subMessage="Collecting published project work…" /></div></div>
      ) : groups.length > 0 ? (
        groups.map(([category, items]) => (
          <section key={category} className="itx-group" aria-labelledby={`itx-group-${items[0].id}`}>
            <div className="itx-wrap">
              <h2 id={`itx-group-${items[0].id}`} className="itx-h2">{category}</h2>
              <div className="itx-grid">
                {items.map((project) => <ITProjectCard key={project.id} project={project} onOpen={setActive} />)}
              </div>
            </div>
          </section>
        ))
      ) : (
        <div className="itx-wrap">
          <div className="itx-state itx-state--empty">
            <h2>Project work will appear here</h2>
            <p>Add a published IT project with at least one image in the Mahdev project manager.</p>
          </div>
        </div>
      )}
      {active && <ITProjectLightbox project={active} onClose={() => setActive(null)} onNavigate={onNavigate} />}
    </div>
  );
};
