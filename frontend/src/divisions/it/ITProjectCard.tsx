import React from 'react';
import { OptimizedImage } from '../../components/ui/OptimizedImage';
import type { ITProject } from './useITProjects';

/** One project card. The whole card is one link (or button) via a stretched "view project" label. */
export const ITProjectCard: React.FC<{ project: ITProject; onOpen: (project: ITProject) => void }> = ({ project, onOpen }) => (
  <div className="itx-card-cell">
    <article className="itx-card">
      <OptimizedImage className="itx-card-img" src={project.cover} alt="" loading="lazy" sizes="(min-width: 992px) 25vw, (min-width: 576px) 50vw, 100vw" />
      <div className="itx-card-view">
        {project.liveUrl ? (
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`View project: ${project.title}`}>view project</a>
        ) : (
          <button type="button" onClick={() => onOpen(project)} aria-label={`View project: ${project.title}`}>view project</button>
        )}
      </div>
      <div className="itx-card-body">
        <span className="itx-card-cat">{project.category}</span>
        <h3 className="itx-card-title">{project.title}</h3>
      </div>
    </article>
  </div>
);
