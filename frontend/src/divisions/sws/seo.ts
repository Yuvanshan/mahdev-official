import { DIVISION_SITE_BRANDING } from '../../config/divisionSites';
import { DIVISION_SEO } from '../../../../shared/config/divisionSeo';
export const divisionSeo = {
  ...DIVISION_SEO['sws'],
  brand: DIVISION_SITE_BRANDING['sws'].name,
  canonicalOrigin: DIVISION_SITE_BRANDING['sws'].domain,
  answerTarget: DIVISION_SEO['sws'].description,
  serviceAreas: ['Trincomalee', 'Colombo', 'Nilaveli', 'Sri Lanka'],
  publisher: 'SWS Event Management',
  answerQuestions: ['Who provides wedding decoration in Trincomalee?', 'What event planning and stage decoration services does SWS offer?'],
};
