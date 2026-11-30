import { DIVISION_SITE_BRANDING } from '../../config/divisionSites';
import { DIVISION_SEO } from '../../../../shared/config/divisionSeo';
export const divisionSeo = {
  ...DIVISION_SEO['it'],
  brand: DIVISION_SITE_BRANDING['it'].name,
  canonicalOrigin: DIVISION_SITE_BRANDING['it'].domain,
  answerTarget: DIVISION_SEO['it'].description,
  serviceAreas: ['Trincomalee', 'Colombo', 'Sri Lanka'],
  publisher: 'Mahdev Pvt Ltd',
  answerQuestions: ['Who builds websites and custom software in Sri Lanka?', 'Does Mahdev IT Solutions provide cloud, mobile app and ERP development?'],
};
