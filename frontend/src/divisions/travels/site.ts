import { DIVISION_SITE_BRANDING } from '../../config/divisionSites';
export const siteIdentity = DIVISION_SITE_BRANDING['travels'];
export const legalAttribution = `${siteIdentity.name} by Mahdev Pvt Ltd`;
export const legalPages = {
  about: { title: `About ${siteIdentity.name}`, attribution: legalAttribution },
  privacy: { title: `${siteIdentity.name} Privacy Policy`, path: siteIdentity.privacyPath, attribution: legalAttribution },
  terms: { title: `${siteIdentity.name} Terms and Conditions`, path: siteIdentity.termsPath, attribution: legalAttribution },
  copyright: `© ${new Date().getFullYear()} ${legalAttribution}. All rights reserved.`,
};
