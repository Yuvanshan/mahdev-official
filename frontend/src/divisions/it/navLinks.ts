import { DIVISION_SITE_BRANDING, DIVISION_SITE_IDS, getDivisionSiteHref } from '../../config/divisionSites';

/** The other Mahdev sites, linked across hosts via getDivisionSiteHref. */
export const otherSites = DIVISION_SITE_IDS
  .filter((id) => id !== 'it')
  .map((id) => ({ id, name: DIVISION_SITE_BRANDING[id].name, href: getDivisionSiteHref(id) }));

/** In-page sections shown in the header, menu and footer. */
export const sectionLinks = [
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];
