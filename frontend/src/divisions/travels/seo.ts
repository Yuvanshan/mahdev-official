import { DIVISION_SITE_BRANDING } from '../../config/divisionSites';
import { DIVISION_SEO } from '../../../../shared/config/divisionSeo';
export const divisionSeo = {
  ...DIVISION_SEO['travels'],
  brand: DIVISION_SITE_BRANDING['travels'].name,
  canonicalOrigin: DIVISION_SITE_BRANDING['travels'].domain,
  answerTarget: DIVISION_SEO['travels'].description,
  serviceAreas: ['Trincomalee', 'Colombo', 'Sri Lanka'],
  publisher: 'Mahdev Pvt Ltd',
  answerQuestions: ['Can Mahdev Travels arrange a private Sri Lanka tour?', 'Does Mahdev Travels provide airport transfers and custom itineraries?'],
};
