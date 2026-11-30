import type { FirestoreDivision, HeroMedia } from '../types/firestore';

/**
 * The hero media an admin saved for a division, or null when none is set (callers then keep their built-in visual).
 * Reads the canonical `heroMedia` first, then the older heroVideoUrl / heroImageUrl fields so records saved before it existed still work.
 */
export function resolveHeroMedia(division?: FirestoreDivision | null): HeroMedia | null {
  if (!division) return null;
  const hero = division.hero;
  const image = division.defaultImageUrl || division.heroImageUrl || hero?.defaultImageUrl || hero?.imageUrl || hero?.bgImage || '';
  const video = division.heroVideoUrl || division.videoUrl || hero?.videoUrl || '';
  const saved = division.heroMedia;
  const type = saved?.type ?? division.heroMediaType ?? hero?.mediaType ?? (video ? 'video' : 'image');
  const url = (saved?.url || (type === 'video' ? video : image)).trim();
  if (!url) return null;
  return { type: type === 'video' ? 'video' : 'image', url, poster: (saved?.poster || image).trim() || undefined };
}
