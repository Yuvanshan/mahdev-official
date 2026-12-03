export interface SwsGalleryCategorySeo {
  category: string;
  slug: string;
  title: string;
  description: string;
  image: string;
}

const SWS_SHARE_IMAGE = '/assets/og/og-sws.jpg';

export const SWS_GALLERY_CATEGORIES: readonly SwsGalleryCategorySeo[] = [
  {
    category: 'Wedding',
    slug: 'wedding',
    title: 'Wedding Decoration Gallery | SWS Event Management',
    description: 'Explore completed wedding decoration projects and ideas by SWS Event Management in Sri Lanka.',
    image: SWS_SHARE_IMAGE,
  },
  {
    category: 'Birthday',
    slug: 'birthday',
    title: 'Birthday Decoration Gallery | SWS Event Management',
    description: 'Explore birthday decoration ideas and published work by SWS Event Management in Sri Lanka.',
    image: SWS_SHARE_IMAGE,
  },
  {
    category: 'Cradle Ceremony',
    slug: 'cradle-ceremony',
    title: 'Cradle Ceremony Decoration Gallery | SWS Event Management',
    description: 'Explore cradle ceremony decoration ideas and completed projects by SWS Event Management in Sri Lanka.',
    image: '/assets/og/og-sws-cradle.jpg',
  },
  {
    category: 'Puberty Ceremony',
    slug: 'puberty-ceremony',
    title: 'Puberty Ceremony Decoration Gallery | SWS Event Management',
    description: 'Explore puberty ceremony decoration ideas and published work by SWS Event Management in Sri Lanka.',
    image: SWS_SHARE_IMAGE,
  },
  {
    category: 'Engagement',
    slug: 'engagement',
    title: 'Engagement Decoration Gallery | SWS Event Management',
    description: 'Explore engagement decoration ideas and published work by SWS Event Management in Sri Lanka.',
    image: SWS_SHARE_IMAGE,
  },
  {
    category: 'Homecoming',
    slug: 'homecoming',
    title: 'Homecoming Decoration Gallery | SWS Event Management',
    description: 'Explore homecoming decoration ideas and published work by SWS Event Management in Sri Lanka.',
    image: SWS_SHARE_IMAGE,
  },
  {
    category: 'Baby Shower',
    slug: 'baby-shower',
    title: 'Baby Shower Decoration Gallery | SWS Event Management',
    description: 'Explore baby shower decoration ideas and published work by SWS Event Management in Sri Lanka.',
    image: SWS_SHARE_IMAGE,
  },
  {
    category: 'Corporate',
    slug: 'corporate',
    title: 'Corporate Event Decoration Gallery | SWS Event Management',
    description: 'Explore corporate event decoration ideas and published work by SWS Event Management in Sri Lanka.',
    image: SWS_SHARE_IMAGE,
  },
  {
    category: 'Other Events',
    slug: 'other-events',
    title: 'Special Event Decoration Gallery | SWS Event Management',
    description: 'Explore special event decoration ideas and published work by SWS Event Management in Sri Lanka.',
    image: SWS_SHARE_IMAGE,
  },
];

const normalize = (value: string) => value.trim().toLowerCase().replace(/[-_+]+/g, ' ').replace(/\s+/g, ' ');

export function getSwsGalleryCategory(value: string): SwsGalleryCategorySeo | undefined {
  const key = normalize(value);
  return SWS_GALLERY_CATEGORIES.find((category) =>
    normalize(category.category) === key || normalize(category.slug) === key
  );
}
