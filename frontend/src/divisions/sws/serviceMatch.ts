/** Known spellings map to the SEO category names; any other category keeps its own name. */
export const galleryCategory = (value: string): string => {
  const category = value.trim().toLowerCase();
  if (/^(weddings?|marriage|bridal)( decorations?)?$/.test(category)) return 'Wedding';
  if (/^(birthdays?|kids|children)( decorations?| part(y|ies))?$/.test(category)) return 'Birthday';
  if (/^(cradle|naming)( ceremon(y|ies))?( decorations?)?$/.test(category)) return 'Cradle Ceremony';
  if (/^(puberty|big girl)( ceremon(y|ies))?( decorations?)?$/.test(category)) return 'Puberty Ceremony';
  if (/^(engagements?)( decorations?)?$/.test(category)) return 'Engagement';
  if (/^homecomings?( decorations?)?$/.test(category)) return 'Homecoming';
  if (/^baby showers?( decorations?)?$/.test(category)) return 'Baby Shower';
  if (/^corporate( events?)?( decorations?)?$/.test(category)) return 'Corporate';
  return value.trim() || 'Other Events';
};

const matchKey = (value: string) => (value.trim() ? galleryCategory(value.replace(/[-_]+/g, ' ')).toLowerCase().replace(/s$/, '') : '');

/** Gallery photos and rentals belong to a service when their category is the service's category or its name. */
export function matchesService(itemCategory: string, serviceCategory: string, serviceName: string): boolean {
  const key = matchKey(itemCategory);
  return key !== '' && (key === matchKey(serviceCategory) || key === matchKey(serviceName));
}

const RENTAL_GROUPS: Array<[RegExp, string]> = [
  [/light|neon|lamp/i, 'Lighting'],
  [/arch|backdrop|fence/i, 'Arches & Backdrops'],
  [/couch|chair|bench|sofa|settee|table/i, 'Furniture & Seating'],
  [/statue|pond|vase|prop|decor/i, 'Statues & Decor'],
];

/** Rental group from the item name, for products saved without a category. */
export function rentalGroup(name: string): string | undefined {
  return RENTAL_GROUPS.find(([pattern]) => pattern.test(name))?.[1];
}
