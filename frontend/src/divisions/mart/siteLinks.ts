import { DIVISION_SITE_BRANDING, DIVISION_SITE_IDS, getDivisionSiteHref } from '../../config/divisionSites';
import { CANONICAL_SITE_ORIGIN, SITE_NAME } from '../../config/site';

export interface SiteLink {
  id: string;
  label: string;
  href: string;
}

/** The other Mahdev sites (full-page links, they live on their own hosts). */
export const SITE_LINKS: SiteLink[] = [
  ...DIVISION_SITE_IDS.filter((id) => id !== 'mart').map((id) => ({
    id,
    label: DIVISION_SITE_BRANDING[id].name,
    href: getDivisionSiteHref(id),
  })),
  { id: 'mahdev', label: SITE_NAME, href: CANONICAL_SITE_ORIGIN },
];
