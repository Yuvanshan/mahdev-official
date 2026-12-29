/**
 * Public route metadata shared by the build-time prerender step
 * (scripts/prerender-seo.ts) and the HTML route function (api /page-shell).
 *
 * Prerendered pages give crawlers the correct title, description, canonical
 * URL and a real <h1> in the initial HTML, instead of every route inheriting
 * the home page's head. The React app still takes over in the browser.
 */

import { CANONICAL_SITE_ORIGIN, SITE_NAME } from '../../shared/config/site.js';
import { DIVISION_SEO } from '../../shared/config/divisionSeo.js';
import { getPageTitle } from '../../shared/config/pageTitles.js';
import { withServiceArea } from '../../shared/config/itemSeo.js';
import { CAREERS_PAGE_SEO } from '../../shared/config/careerSeo.js';
import { getFaqStructuredData, getSwsStructuredData, SWS_BUSINESS, SWS_FAQS, SWS_PRIMARY_HEADING, SWS_SERVICE_AREA_SUMMARY, SWS_SERVICE_HIGHLIGHTS } from '../../shared/data/swsLocalSeo.js';
import { getSiteFaqStructuredData, SITE_FAQS } from '../../shared/data/siteFaqs.js';
import { U1_PRIMARY_HEADING, U1_SERVICE_AREA_SUMMARY, U1_SERVICE_HIGHLIGHTS } from '../../shared/data/u1LocalSeo.js';
import { getCanonicalPublicUrl, getDivisionSiteUrl } from '../../shared/config/divisionSites.js';
import { SWS_LANDING_PAGES } from '../../shared/data/swsLandingPages.js';
import { COMPANY_INFO, OFFICE_LIST } from '../../shared/config/company.js';

export const SITE_ORIGIN = CANONICAL_SITE_ORIGIN;

export interface RouteSeo {
  path: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  /** Section headings written as crawlable <h2>s under the <h1>. */
  subheadings?: readonly string[];
  /** 1200x630 share image (path) for Facebook/WhatsApp/X; defaults to the site image. */
  ogImage?: string;
  /** Optional brand for social previews on a distinct division landing page. */
  siteName?: string;
  /** Keep a deliberately exact social description without adding the default service-area suffix. */
  preserveDescription?: boolean;
  /** Extra JSON-LD blocks added to this page's prerendered <head>. */
  structuredData?: Array<Record<string, unknown>>;
  keywords?: readonly string[];
  /** Plain text content rendered in the crawlable fallback for CMS articles. */
  articleContent?: Array<{ heading?: string; text: string; imageUrl?: string }>;
}

// Same "Careers - Mahdev (Pvt) Ltd" title the app shows in the browser tab.
const titleFor = (path: string) => getPageTitle(path) ?? SITE_NAME;

/**
 * BreadcrumbList for a division page ("Mahdev (Pvt) Ltd > SWS Event Management"),
 * which Google can show in place of the bare URL path.
 */
function divisionBreadcrumb(key: keyof typeof DIVISION_SEO): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: DIVISION_SEO[key].name, item: getDivisionSiteUrl(key) },
    ],
  };
}

/**
 * The division as a service of the Mahdev organisation that serves Trincomalee and
 * Colombo, so local searches ("photography colombo") can match it. Branch addresses
 * live on the Organization in index.html and on SWS's own LocalBusiness listing.
 */
function divisionService(key: Exclude<keyof typeof DIVISION_SEO, 'sws'>, type: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    name: DIVISION_SEO[key].name,
    description: DIVISION_SEO[key].description,
    url: getDivisionSiteUrl(key),
    parentOrganization: { '@id': `${SITE_ORIGIN}/#organization` },
    areaServed: [
      { '@type': 'City', name: 'Trincomalee' },
      { '@type': 'City', name: 'Colombo' },
      { '@type': 'Country', name: 'Sri Lanka' },
    ],
  };
}

const ROUTES: RouteSeo[] = [
  {
    path: '/divisions',
    title: titleFor('/divisions'),
    description: 'Mahdev Group is the parent company of five divisions in Sri Lanka: SWS Event Management, U1 Studio, Mahdev IT Solutions, Mahdev Travels and Mahdev Online Mart.',
    heading: 'Mahdev divisions',
    intro: 'Explore Mahdev Group’s specialist divisions and services, with additional divisions joining the group as it grows.',
  },
  {
    path: '/sws',
    siteName: 'SWS Event Management',
    ogImage: '/assets/og/og-sws.jpg',
    title: DIVISION_SEO.sws.title,
    description: DIVISION_SEO.sws.description,
    heading: SWS_PRIMARY_HEADING,
    articleContent: SWS_SERVICE_HIGHLIGHTS.map(({ heading, body }) => ({ heading, text: body })),
    intro: `${SWS_SERVICE_AREA_SUMMARY} ${SWS_BUSINESS.displayName}. Trincomalee: ${SWS_BUSINESS.trincomalee.full}. Colombo: ${SWS_BUSINESS.colombo.full}. Hotline / WhatsApp: ${SWS_BUSINESS.phoneDisplay}.`,
    structuredData: [...getSwsStructuredData(), getFaqStructuredData(), divisionBreadcrumb('sws')],
  },
  {
    path: '/sws/explore-events',
    siteName: 'SWS Event Management',
    ogImage: '/assets/og/og-sws.jpg',
    title: 'Explore Events | SWS Event Management',
    description: 'Browse SWS event services, gallery projects and rentals in one place.',
    heading: 'Explore SWS events',
    intro: 'Browse event services, gallery projects and rentals from SWS Event Management.',
    structuredData: [divisionBreadcrumb('sws')],
  },
  {
    path: '/sws/services',
    siteName: 'SWS Event Management',
    ogImage: '/assets/og/og-sws.jpg',
    title: 'Event Decoration Services | SWS Event Management',
    description: 'Explore event decoration, planning and production services from SWS Event Management in Trincomalee, Nilaveli, Uppuveli and Colombo, Sri Lanka.',
    heading: 'SWS Event Services',
    intro: SWS_SERVICE_AREA_SUMMARY,
    subheadings: SWS_SERVICE_HIGHLIGHTS.map(({ heading }) => heading),
    structuredData: [divisionBreadcrumb('sws')],
  },
  {
    path: '/sws/gallery',
    siteName: 'SWS Event Management',
    ogImage: '/assets/og/og-sws.jpg',
    title: 'Event Decoration Gallery | SWS Event Management',
    description: 'Explore completed wedding, birthday, cradle ceremony and special event decoration projects by SWS Event Management.',
    heading: 'SWS Event Gallery',
    intro: 'Browse event styling, decoration and production work by SWS Event Management.',
    structuredData: [divisionBreadcrumb('sws')],
  },
  {
    path: '/sws/projects',
    siteName: 'SWS Event Management',
    ogImage: '/assets/og/og-sws.jpg',
    title: 'Our Projects | SWS Event Management',
    description: 'View published event decoration and styling projects from SWS Event Management in Trincomalee, Colombo and nearby areas.',
    heading: 'SWS Event Management Projects',
    intro: 'Browse published examples of SWS event decoration and styling work. Project details are shown only when available in the SWS gallery.',
    structuredData: [divisionBreadcrumb('sws')],
  },
  {
    path: '/sws/blog',
    siteName: 'SWS Event Management',
    ogImage: '/assets/og/og-sws.jpg',
    title: 'Blog | SWS Event Management',
    description: 'Event planning and decoration guides from SWS Event Management.',
    heading: 'SWS Blog',
    intro: 'Read event planning and decoration guides published by SWS Event Management.',
    structuredData: [divisionBreadcrumb('sws')],
  },
  {
    path: '/sws/reviews',
    siteName: 'SWS Event Management',
    ogImage: '/assets/og/og-sws.jpg',
    title: 'Customer Reviews | SWS Event Management',
    description: 'Read published customer reviews for SWS Event Management.',
    heading: 'SWS Customer Reviews',
    intro: 'Customer reviews displayed here are drawn from public review and testimonial records published for SWS Event Management.',
    structuredData: [divisionBreadcrumb('sws')],
  },
  {
    path: '/sws/faq',
    siteName: 'SWS Event Management',
    ogImage: '/assets/og/og-sws.jpg',
    title: 'FAQs | SWS Event Management',
    description: 'Answers about SWS event decoration services, quotations, booking, locations, photography and event rentals.',
    heading: 'SWS Event Management FAQs',
    intro: 'Find answers to common questions about planning and booking event decoration and related services with SWS.',
    articleContent: SWS_FAQS.map((faq) => ({ heading: faq.question, text: faq.answer })),
    structuredData: [getFaqStructuredData(), divisionBreadcrumb('sws')],
  },
  {
    path: '/sws/rentals',
    siteName: 'SWS Event Management',
    ogImage: '/assets/og/og-sws.jpg',
    title: 'Event Rentals | SWS Event Management',
    description: 'Browse event equipment and rental options from SWS Event Management in Sri Lanka.',
    heading: 'SWS Event Rentals',
    intro: 'Explore event equipment available to support celebrations, weddings and corporate events.',
    structuredData: [divisionBreadcrumb('sws')],
  },
  {
    path: '/sws/about',
    siteName: 'SWS Event Management',
    ogImage: '/assets/og/og-sws.jpg',
    title: 'About SWS Event Management',
    description: 'Learn about SWS Event Management and its event decoration, planning and production services in Sri Lanka.',
    heading: 'About SWS Event Management',
    intro: `${SWS_SERVICE_AREA_SUMMARY} Trincomalee: ${SWS_BUSINESS.trincomalee.full}. Colombo: ${SWS_BUSINESS.colombo.full}.`,
    articleContent: SWS_SERVICE_HIGHLIGHTS.map(({ heading, body }) => ({ heading, text: body })),
    structuredData: [...getSwsStructuredData(), divisionBreadcrumb('sws')],
  },
  {
    path: '/sws/contact',
    siteName: 'SWS Event Management',
    ogImage: '/assets/og/og-sws.jpg',
    title: 'Contact SWS Event Management',
    description: `Contact SWS Event Management in Trincomalee or Colombo. Call or WhatsApp ${SWS_BUSINESS.phoneDisplay} to discuss your event.`,
    heading: 'Contact SWS Event Management',
    intro: `Call or WhatsApp ${SWS_BUSINESS.phoneDisplay}, or visit our Trincomalee or Colombo office to discuss your event.`,
    articleContent: [
      { heading: 'Trincomalee', text: SWS_BUSINESS.trincomalee.full },
      { heading: 'Colombo', text: SWS_BUSINESS.colombo.full },
      { heading: 'Call or WhatsApp', text: SWS_BUSINESS.phoneDisplay },
    ],
    structuredData: [divisionBreadcrumb('sws')],
  },
  {
    path: '/sws/privacy-policy',
    siteName: 'SWS Event Management',
    ogImage: '/assets/og/og-sws.jpg',
    title: 'Privacy Policy | SWS Event Management',
    description: 'Privacy information for customers and visitors using SWS Event Management services and website.',
    heading: 'SWS Event Management Privacy Policy',
    intro: 'Read how personal information is handled when you use SWS Event Management services and website.',
  },
  {
    path: '/sws/terms-and-conditions',
    siteName: 'SWS Event Management',
    ogImage: '/assets/og/og-sws.jpg',
    title: 'Terms & Conditions | SWS Event Management',
    description: 'Terms and conditions for using the SWS Event Management website and event services.',
    heading: 'SWS Event Management Terms and Conditions',
    intro: 'Review the terms that apply when using the SWS Event Management website and services.',
  },
  ...SWS_LANDING_PAGES.map((page): RouteSeo => ({
    path: `/sws/${page.slug}`,
    siteName: 'SWS Event Management',
    ogImage: '/assets/og/og-sws.jpg',
    title: page.title,
    description: page.description,
    heading: page.heading,
    intro: page.paragraphs[0],
    articleContent: page.paragraphs.slice(1).map((text) => ({ text })),
    structuredData: [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: page.heading,
        description: page.description,
        url: getDivisionSiteUrl('sws', `/${page.slug}`),
        provider: { '@id': `${SWS_BUSINESS.url}#trincomalee` },
        areaServed: [
          { '@type': 'City', name: 'Trincomalee' },
          { '@type': 'City', name: 'Colombo' },
          { '@type': 'Country', name: 'Sri Lanka' },
        ],
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: DIVISION_SEO.sws.name, item: getDivisionSiteUrl('sws') },
          { '@type': 'ListItem', position: 3, name: page.heading, item: getDivisionSiteUrl('sws', `/${page.slug}`) },
        ],
      },
    ],
  })),
  {
    path: '/u1',
    siteName: 'U1 Studio',
    ogImage: '/assets/og/og-u1.jpg',
    title: DIVISION_SEO.u1.title,
    description: DIVISION_SEO.u1.description,
    heading: U1_PRIMARY_HEADING,
    subheadings: U1_SERVICE_HIGHLIGHTS.map((service) => service.heading),
    intro: U1_SERVICE_AREA_SUMMARY,
    structuredData: [divisionService('u1', 'ProfessionalService'), divisionBreadcrumb('u1')],
  },
  {
    path: '/it',
    siteName: 'Mahdev IT Solutions',
    title: DIVISION_SEO.it.title,
    description: DIVISION_SEO.it.description,
    heading: 'Mahdev IT Solutions',
    intro: 'Enterprise software, cloud and AI engineered for scale, with ongoing support and maintenance.',
    structuredData: [divisionService('it', 'ProfessionalService'), divisionBreadcrumb('it')],
  },
  {
    path: '/travels',
    siteName: 'Mahdev Travels',
    title: DIVISION_SEO.travels.title,
    description: DIVISION_SEO.travels.description,
    heading: 'Mahdev Travels',
    intro: 'Mahdev Travels is preparing curated journeys across Sri Lanka. Contact the team for launch updates.',
    structuredData: [divisionBreadcrumb('travels')],
  },
  {
    path: '/mart',
    siteName: 'Mahdev Online Mart',
    title: DIVISION_SEO.mart.title,
    description: DIVISION_SEO.mart.description,
    heading: 'Mahdev Online Mart',
    intro: 'Curated event and home decor, ambient lighting and smart tech, delivered across Sri Lanka.',
    structuredData: [divisionService('mart', 'OnlineStore'), divisionBreadcrumb('mart')],
  },
  {
    path: '/services',
    title: titleFor('/services'),
    description: 'Explore Mahdev services across event management, photography, IT, travel and production equipment in Sri Lanka.',
    heading: 'Explore Mahdev services',
    intro: 'Find event, studio, technology and travel services from across the Mahdev divisions.',
  },
  {
    path: '/gallery',
    title: titleFor('/gallery'),
    description: 'Explore event, photography, and project gallery work from all Mahdev divisions in Sri Lanka.',
    heading: 'Mahdev project gallery',
    intro: 'Discover visual work from Mahdev events, photography, cinema and creative projects.',
  },
  {
    path: '/blog',
    title: titleFor('/blog'),
    description: 'Practical event planning, wedding decoration, photography, technology and travel guides from the Mahdev teams in Sri Lanka.',
    heading: 'Mahdev Blog',
    intro: 'Read practical event planning, decoration and project guides published by Mahdev teams across Sri Lanka.',
  },
  {
    path: '/catalog',
    title: titleFor('/catalog'),
    description: 'Browse Mahdev services, event and studio gallery projects, and products from every division in Sri Lanka.',
    heading: 'Mahdev services, gallery and product catalog',
    intro: 'Search services, gallery projects and products across the Mahdev divisions in one place.',
  },
  {
    path: '/book',
    title: titleFor('/book'),
    description: 'Book Mahdev event, studio, IT and travel services online in a few simple steps.',
    heading: 'Book a service',
    intro: 'Choose a service and request a booking with the Mahdev team.',
  },
  {
    path: '/about',
    title: titleFor('/about'),
    description: 'Learn about Mahdev (Pvt) Ltd, our vision, mission, business divisions, journey and services across Sri Lanka.',
    heading: 'About Mahdev',
    intro: 'Creating moments, capturing memories and delivering innovation across Sri Lanka since 2022.',
  },
  {
    path: '/portfolio',
    title: titleFor('/portfolio'),
    description: 'Explore Mahdev projects and case studies across events, studio production, technology and travel.',
    heading: 'Portfolio',
    intro: 'Selected projects and case studies from across the Mahdev group.',
  },
  {
    path: '/milestones',
    title: titleFor('/milestones'),
    description: 'Explore the Mahdev journey from its 2022 foundation to island-wide expansion and hundreds of delivered projects.',
    heading: 'Our milestones',
    intro: 'Key moments in the growth of Mahdev (Pvt) Ltd.',
  },
  {
    path: '/testimonials',
    title: titleFor('/testimonials'),
    description: 'Read verified Google reviews and client feedback for Mahdev across our Trincomalee and Colombo branches.',
    heading: 'Client reviews',
    intro: 'What our clients say about working with Mahdev.',
  },
  {
    path: '/careers',
    title: titleFor('/careers'),
    description: CAREERS_PAGE_SEO.description,
    heading: CAREERS_PAGE_SEO.heading,
    intro: CAREERS_PAGE_SEO.intro,
    subheadings: ['Open positions in Trincomalee and Colombo', 'Apply online with your CV', 'Check your application status'],
    // Each published opening's JobPosting is added in the browser (src/views/CareersView.tsx).
    structuredData: [{
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Careers', item: `${SITE_ORIGIN}/careers` },
      ],
    }],
  },
  {
    path: '/clients',
    title: titleFor('/clients'),
    description: 'Discover the enterprises, brands and institutions that trust Mahdev for events, cinematography, technology, travel and equipment.',
    heading: 'Partners and clients',
    intro: 'Organisations that work with the Mahdev group.',
  },
  {
    path: '/contact',
    title: titleFor('/contact'),
    description: 'Contact Mahdev for events, photography, IT, travel and equipment enquiries. Call or WhatsApp 075 092 8078 in Trincomalee or Colombo, Sri Lanka.',
    heading: 'Contact Mahdev',
    intro: 'Send an enquiry to the Mahdev team and we will get back to you.',
    // Crawlable name, address and phone, kept identical to the Google Business Profile listing.
    articleContent: [
      { heading: 'Call or WhatsApp', text: `${COMPANY_INFO.primaryPhone} (WhatsApp: ${COMPANY_INFO.socials.whatsapp}). Email: ${COMPANY_INFO.email}.` },
      ...OFFICE_LIST.map((office) => ({ heading: office.name, text: office.fullAddress })),
      { heading: 'Opening hours', text: `${COMPANY_INFO.workingHours.weekdays}. ${COMPANY_INFO.workingHours.weekends}.` },
    ],
  },
  {
    path: '/faq',
    title: titleFor('/faq'),
    description: 'Answers to common questions about Mahdev services, event planning, photography, online orders and contacting our teams.',
    heading: 'Frequently asked questions',
    intro: 'Find answers about our services, bookings, products and locations.',
    articleContent: SITE_FAQS.map((faq) => ({ heading: faq.question, text: faq.answer })),
    structuredData: [getSiteFaqStructuredData()],
  },
  {
    path: '/promotions',
    title: titleFor('/promotions'),
    description: 'Current promotions and special offers across Mahdev events, studio, IT, travel and online mart.',
    heading: 'Promotions',
    intro: 'Current offers from across the Mahdev group.',
  },
  {
    path: '/privacy-policy',
    title: titleFor('/privacy-policy'),
    description: 'How MAHDEV Pvt Ltd collects, uses, shares and protects personal information.',
    heading: 'Privacy policy',
    intro: 'How we handle and protect your personal information.',
  },
  {
    path: '/terms-and-conditions',
    title: titleFor('/terms-and-conditions'),
    description: 'Terms and Conditions for using the MAHDEV Pvt Ltd website and booking events, studio, IT, travel and Online Mart services.',
    heading: 'Terms and conditions',
    intro: 'The terms that apply to our websites and services.',
  },
  {
    path: '/refund-policy',
    title: titleFor('/refund-policy'),
    description: 'How MAHDEV Pvt Ltd handles cancellations, refunds, returns and replacements across its services and Online Mart.',
    heading: 'Refund and cancellation policy',
    intro: 'How refunds and cancellations work.',
  },
  {
    path: '/shipping-policy',
    title: titleFor('/shipping-policy'),
    description: 'Delivery and collection arrangements for products sold through MAHDEV Online Mart.',
    heading: 'Shipping and delivery policy',
    intro: 'How and when we deliver your orders.',
  },
  {
    path: '/cookie-policy',
    title: titleFor('/cookie-policy'),
    description: 'How MAHDEV Pvt Ltd may use cookies and similar technologies on its website.',
    heading: 'Cookie policy',
    intro: 'How we use cookies on our websites.',
  },
];

// Every description names the Trincomalee and Colombo branches (src/config/itemSeo.ts),
// matching what SEOHead sets once the app runs.
export const PRERENDERED_ROUTES: RouteSeo[] = ROUTES.map((route) => ({
  ...route,
  description: withServiceArea(route.description),
}));

/**
 * First path segments the React app routes itself. A URL whose first segment
 * is not listed here, and is not a published CMS page slug, is a 404.
 * Kept deliberately broad so no valid page is ever answered with a 404.
 */
export const APP_ROUTE_SEGMENTS = new Set([
  '', 'about', 'about-us', 'account', 'admin-yuvan1709', 'articles', 'auth', 'blog', 'book', 'bookings', 'careers', 'cart',
  'catalog', 'catelog', 'checkout', 'cinema', 'clients', 'companies', 'company', 'confirm-order', 'contact', 'cookie-policy', 'decor',
  'decorations', 'division', 'divisions', 'event-management', 'events', 'events-management', 'featured-services',
  'faq', 'forgot-password', 'gallery', 'insights', 'it', 'it-services', 'it-solutions', 'jobs', 'journey', 'login',
  'mahdev-it', 'mahdev-mart', 'mahdev-travels', 'mart', 'media', 'milestones', 'online-mart', 'order', 'orders',
  'partners', 'photography', 'portfolio', 'post', 'posts', 'privacy-policy', 'product', 'products', 'project',
  'projects', 'promotion', 'promotions', 'refund-policy', 'register', 'rentals', 'reviews', 'service', 'services',
  'shipping-policy', 'shop', 'software', 'solutions', 'store', 'studio', 'sws', 'sws-event', 'sws-event-management',
  'sws-events', 'terms-and-conditions', 'testimonials', 'tourism', 'tours', 'track-order', 'travel', 'travels',
  'u1', 'u1-cinema', 'u1-studio', 'work',
]);

/**
 * Signed-in, checkout and one-time-link pages: served normally but marked noindex in
 * the HTML itself, so crawlers that do not run JavaScript keep them out of results too.
 */
export const PRIVATE_ROUTE_SEGMENTS = new Set([
  'account', 'admin-yuvan1709', 'auth', 'bookings', 'cart', 'checkout', 'confirm-order', 'forgot-password', 'login', 'order', 'orders',
  'register', 'track-order',
]);

/** Retired admin entry points: always a 404, never a redirect. */
export const RETIRED_ADMIN_SEGMENTS = new Set(['admin', 'admin-login', 'adminlogin', 'adminportal', 'admin-portal']);
