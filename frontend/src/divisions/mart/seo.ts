import { DIVISION_SITE_BRANDING } from '../../config/divisionSites';
import { DIVISION_SEO } from '../../../../shared/config/divisionSeo';
export const divisionSeo = {
  ...DIVISION_SEO['mart'],
  brand: DIVISION_SITE_BRANDING['mart'].name,
  canonicalOrigin: DIVISION_SITE_BRANDING['mart'].domain,
  answerTarget: DIVISION_SEO['mart'].description,
  serviceAreas: ['Trincomalee', 'Colombo', 'Island-wide delivery in Sri Lanka'],
  publisher: 'Mahdev Pvt Ltd',
  answerQuestions: ['Where can I buy event decor and lighting online in Sri Lanka?', 'Does Mahdev Online Mart deliver island-wide?'],
};
