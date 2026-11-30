import { useMemo } from 'react';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';

export interface ITProject {
  id: string;
  title: string;
  category: string;
  summary: string;
  cover: string;
  images: string[];
  liveUrl: string;
}

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';

/** Only http(s) links are ever rendered as external project links. */
const safeUrl = (value: unknown): string => {
  if (!isText(value)) return '';
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
};

/** Published IT projects that have at least one image, plus the loading flags. */
export function useITProjects() {
  const { portfolio, isInitialLoading, isFetching } = useFirestoreDataContext();
  const projects = useMemo<ITProject[]>(() => portfolio
    .filter((project) => {
      const divisionId = String((project as any).divisionId || project.division || '').toLowerCase();
      const images = [project.imageUrl, ...((project as any).images || []), ...(project.galleryImages || [])];
      return ['it', 'it-solutions', 'mahdev-it'].includes(divisionId)
        && (project as any).isPublished !== false
        && !['draft', 'archived', 'inactive'].includes(String((project as any).status || '').toLowerCase())
        && images.some(isText);
    })
    .map((project) => {
      // De-duplicated, cover first.
      const images = Array.from(new Set([project.imageUrl, ...((project as any).images || []), ...(project.galleryImages || [])].filter(isText)));
      return {
        id: project.id,
        title: project.title,
        category: project.category || 'Digital project',
        summary: project.summary || (project as any).description || '',
        cover: images[0],
        images,
        liveUrl: safeUrl(project.liveUrl),
      };
    }), [portfolio]);
  return { projects, loading: isInitialLoading || (isFetching && portfolio.length === 0) };
}
