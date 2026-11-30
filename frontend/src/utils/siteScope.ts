import { getDivisionSiteForHost, type DivisionSiteId } from '../config/divisionSites';

/** Scope browser-only commerce state to the active division, while accounts remain global. */
export function getCurrentSiteScope(): DivisionSiteId | 'mahdev' {
  if (typeof window === 'undefined') return 'mahdev';
  const hostDivision = getDivisionSiteForHost(window.location.hostname);
  if (hostDivision) return hostDivision;
  return (window.location.pathname.match(/^\/(sws|u1|it|travels|mart)(?:\/|$)/)?.[1] as DivisionSiteId | undefined) || 'mahdev';
}

export function getSiteStorageKey(baseKey: string, scope: DivisionSiteId | 'mahdev'): string {
  return `${baseKey}:${scope}`;
}
