import type { AdminUser } from '../../shared/types/admin.js';
import type { TursoDocument } from '../db/tursoDatabase.js';

export const DIVISION_SCOPED_ADMIN_COLLECTIONS = new Set([
  'banners',
  'categories',
  'divisions',
  'gallery',
  'googleReviews',
  'heroSections',
  'media_assets',
  'packages',
  'pages',
  'portfolio',
  'products',
  'projects',
  'services',
  'socialLinks',
  'statistics',
  'team',
  'testimonials',
  'trustedCompanies',
  'websiteContent',
]);

const DIVISION_ALIASES: Record<string, string> = {
  'sws-event-management': 'sws',
  'sws-events': 'sws',
  'u1-studio': 'u1',
  'mahdev-it-solutions': 'it',
  'it-solutions': 'it',
  'mahdev-travels': 'travels',
  'mahdev-online-mart': 'mart',
  'online-mart': 'mart',
};

export function normalizeDivisionScope(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const key = value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const division = DIVISION_ALIASES[key] || key;
  return ['sws', 'u1', 'it', 'travels', 'mart'].includes(division) ? division : null;
}

export function adminDivisionScopes(user: AdminUser): Set<string> {
  return new Set((user.divisionAccess || []).flatMap((value) => {
    const division = normalizeDivisionScope(value);
    return division ? [division] : [];
  }));
}

export function documentMatchesAdminScope(
  collection: string,
  document: TursoDocument,
  scopes: Set<string>
): boolean {
  if (collection === 'divisions') {
    return scopes.has(normalizeDivisionScope(document.id) || '');
  }
  const values = [document.data.divisionId, document.data.division]
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0);
  return values.length > 0 && values.every((value) => scopes.has(normalizeDivisionScope(value) || ''));
}

export function documentMatchesPublicDivision(
  collection: string,
  document: TursoDocument,
  divisionId: string
): boolean {
  if (!DIVISION_SCOPED_ADMIN_COLLECTIONS.has(collection)) return true;
  if (collection === 'divisions') {
    return normalizeDivisionScope(document.id) === divisionId;
  }
  const values = [document.data.divisionId, document.data.division]
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0);
  // Blog posts with no division are company-wide, so every division site shows them.
  if (!values.length && collection === 'pages' && document.data.category === 'insights') return true;
  return values.length > 0 && values.every((value) => normalizeDivisionScope(value) === divisionId);
}
