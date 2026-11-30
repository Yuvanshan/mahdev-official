import { useMemo } from 'react';
import { useFirestoreDataContext } from '../context/FirestoreDataContext';
import { DIVISIONS } from '../config/divisions';
import { isSameDivision } from '../services/firestore/divisions';
import type { DivisionConfig, DivisionId } from '../../../shared/types/division.js';

const filled = (value?: string) => (value && value.trim() ? value : undefined);

/** Division copy as edited in the admin (AdminDivisionsView), with the built-in text as the default for anything left empty. */
export function useDivisionContent(id: DivisionId): DivisionConfig {
  const { divisions } = useFirestoreDataContext();
  return useMemo(() => {
    const base = DIVISIONS[id];
    const saved = divisions?.find((d) => isSameDivision(d.id || d.slug, id));
    if (!saved) return base;
    return {
      ...base,
      tagline: filled(saved.tagline) ?? base.tagline,
      aboutHeading: filled(saved.aboutHeading) ?? base.aboutHeading,
      aboutText: filled(saved.aboutText) ?? base.aboutText,
      mission: filled(saved.mission) ?? base.mission,
      vision: filled(saved.vision) ?? base.vision,
      stats: saved.stats?.some((s) => s.label && s.value) ? saved.stats : base.stats,
    };
  }, [divisions, id]);
}
