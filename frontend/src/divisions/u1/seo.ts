import { DIVISION_SITE_BRANDING } from '../../config/divisionSites';
import { DIVISION_SEO } from '../../../../shared/config/divisionSeo';
export const divisionSeo = {
  ...DIVISION_SEO['u1'],
  brand: DIVISION_SITE_BRANDING['u1'].name,
  canonicalOrigin: DIVISION_SITE_BRANDING['u1'].domain,
  answerTarget: DIVISION_SEO['u1'].description,
  serviceAreas: ['Trincomalee', 'Colombo', 'Sri Lanka'],
  publisher: 'Mahdev Pvt Ltd',
  answerQuestions: ['Where can I book wedding photography in Trincomalee or Colombo?', 'Does U1 Studio offer wedding films and pre-shoots?'],
};
