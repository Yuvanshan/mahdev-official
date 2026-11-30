import { useMemo } from 'react';
import { useFirestoreDataContext } from '../context/FirestoreDataContext';
import { isSameDivision } from '../services/firestore/divisions';
import { resolveHeroMedia } from '../utils/heroMedia';
import type { HeroMedia } from '../types/firestore';

/** Admin-set hero media for one division (see AdminDivisionsView), or null while loading or when none is set. */
export function useDivisionHeroMedia(divisionId: string): HeroMedia | null {
  const { divisions } = useFirestoreDataContext();
  return useMemo(
    () => resolveHeroMedia(divisions?.find((d) => isSameDivision(d.id || d.slug, divisionId))),
    [divisions, divisionId],
  );
}
