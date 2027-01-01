import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  FileText,
  Clock,
  Printer,
  Share2,
  ChevronRight,
  CheckCircle2,
  ListFilter,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import { SEOHead } from '../components/layout/SEOHead';
import { SectionContainer } from '../components/ui/SectionContainer';
import { H1, H2, H3 } from '../components/ui/Heading';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ScrollReveal } from '../components/motion/MotionWrappers';
import { LegalPolicyType } from '../types';
import { LegalDocument, LegalSection } from '../types/websiteContent';
import { websiteContentService } from '../services/firestore/websiteContent';
import { CANONICAL_SITE_ORIGIN } from '../config/site';
import { LegalDocumentId } from '../data/legalDocuments';
import { DIVISION_SITE_BRANDING, DIVISION_SITE_IDS, getDivisionSiteForHost } from '../config/divisionSites';

interface LegalPageViewProps {
  policyType: LegalPolicyType;
  onNavigate: (route: string) => void;
}

const POLICY_METADATA: Record<
  LegalPolicyType,
  { name: string; route: string; refCode: string; docId: LegalDocumentId; seoTitle: string; seoDescription: string }
> = {
  terms: {
    name: 'Terms & Conditions',
    route: '/terms-and-conditions',
    refCode: 'MDV-LEG-TRM-2026',
    docId: 'termsAndConditions',
    seoTitle: 'Terms and Conditions | MAHDEV Pvt Ltd',
    seoDescription:
      'Terms and Conditions for using the MAHDEV Pvt Ltd website and booking events, studio, IT, travel and Online Mart services.',
  },
  privacy: {
    name: 'Privacy Policy',
    route: '/privacy-policy',
    refCode: 'MDV-LEG-PRV-2026',
    docId: 'privacyPolicy',
    seoTitle: 'Privacy Policy | MAHDEV Pvt Ltd',
    seoDescription: 'How MAHDEV Pvt Ltd collects, uses, shares and protects personal information.',
  },
  refund: {
    name: 'Refund & Cancellation',
    route: '/refund-policy',
    refCode: 'MDV-LEG-RFD-2026',
    docId: 'refundPolicy',
    seoTitle: 'Refund and Cancellation Policy | MAHDEV Pvt Ltd',
    seoDescription:
      'How MAHDEV Pvt Ltd handles cancellations, refunds, returns and replacements across its services and Online Mart.',
  },
  shipping: {
    name: 'Shipping & Delivery',
    route: '/shipping-policy',
    refCode: 'MDV-LEG-SHP-2026',
    docId: 'shippingPolicy',
    seoTitle: 'Shipping and Delivery Policy | MAHDEV Pvt Ltd',
    seoDescription: 'Delivery and collection arrangements for products sold through MAHDEV Online Mart.',
  },
  cookie: {
    name: 'Cookie Policy',
    route: '/cookie-policy',
    refCode: 'MDV-LEG-CKI-2026',
    docId: 'cookiePolicy',
    seoTitle: 'Cookie Policy | MAHDEV Pvt Ltd',
    seoDescription: 'How MAHDEV Pvt Ltd may use cookies and similar technologies on its website.',
  },
};

const NON_SWS_POLICY_SECTIONS = new Set([
  'Photography and Studio Services',
  'IT and Software Services',
  'Travel Services',
  'Online Mart Products',
  'Delivery and Collection',
  'U1 Studio Refunds and Cancellations',
  'IT and Software Project Refunds',
  'MAHDEV Travels Refunds and Cancellations',
  'MAHDEV Online Mart Returns and Refunds',
]);

function scopeSwsLegalSection(section: LegalSection, policyType: LegalPolicyType): LegalSection {
  if (policyType === 'terms' && section.heading === 'About MAHDEV Pvt Ltd') {
    return {
      ...section,
      heading: 'About SWS Event Management',
      content: [
        'SWS Event Management is operated by MAHDEV (Pvt) Ltd and provides event planning, decoration, rentals and related event services.',
        'The services, prices, availability and conditions applicable to an event are set out in the relevant quotation or booking confirmation.',
      ],
    };
  }

  if (policyType === 'privacy' && section.heading === 'International Data Transfers') {
    return {
      ...section,
      content: [
        'The website and SWS services may use hosting, database, email, analytics, mapping or other providers whose systems process personal data outside Sri Lanka. The provider and processing location may depend on the service configuration.',
        'Any transfer of personal data outside Sri Lanka for processing will be made only where permitted by section 26 of the Personal Data Protection Act, No. 9 of 2022, as amended, and the Personal Data Protection (Instruments for Cross-Border Data Flows) Directives No. 1 of 2026, including a qualifying transfer instrument or an applicable statutory exception.',
        'You may contact us to ask about the provider categories and transfer safeguards relevant to your information.',
      ],
    };
  }

  let skipOnlineMart = false;
  let skipNonSwsPaymentTerms = false;
  let skipOtherServiceTerms = false;
  const content = section.content.flatMap((originalLine) => {
    // SWS pages publish one phone number only (075 092 8078).
    let line = originalLine.replace(' / 076 898 8970', '');
    if (policyType === 'privacy' && section.heading === 'Introduction' && line.startsWith('These policies apply to the MAHDEV Pvt Ltd website')) {
      return ['This policy applies to SWS Event Management, a division of MAHDEV Pvt Ltd, and personal information processed in connection with SWS event, decoration, rental and related services.'];
    }
    if (policyType === 'privacy' && section.heading === 'Introduction' && line.startsWith('By using our website or providing personal information')) {
      return ['Providing personal information does not by itself constitute consent where the law requires separate consent; we will request that consent separately.'];
    }

    if (policyType === 'cookie' && section.heading === 'Introduction') {
      line = line.replace(
        /This Cookie Policy explains how .*? may use cookies and similar technologies on its website\./,
        'This Cookie Policy explains how SWS Event Management, a division of MAHDEV Pvt Ltd, may use cookies and similar technologies on its website.',
      );
    }

    if (policyType === 'privacy' && section.heading === 'Information We Collect') {
      if (line === '### Online Mart information') {
        skipOnlineMart = true;
        return [];
      }
      if (line === '### Account information') skipOnlineMart = false;
      if (skipOnlineMart) return [];
      line = line
        .replace('For event management, photography, travel and other services', 'For SWS event management, decoration, rentals and related services')
        .replace('Information necessary to arrange accommodation, transport or other travel services.', 'Information necessary to arrange event equipment transport or rental collection, where applicable.');
      if (/travel services|Online Mart|U1 Studio|MAHDEV IT|MAHDEV Travels/i.test(line)) return [];
      if (line === 'For SWS event management, decoration, rentals and related services, we may collect:') {
        return [
          line,
          'SWS enquiry and booking forms may include the event type, preferred dates, venue or location, estimated guest count, budget range, selected service or rental, and requirements you choose to share.',
        ];
      }
    }

    if (policyType === 'privacy' && section.heading === 'How We Use Personal Information') {
      if (/process orders and arrange deliveries|travel, software and other services/i.test(line)) return [];
      line = line.replace('Provide photography, event, travel, software and other services.', 'Provide SWS event, decoration, rental and related services.');
      line = line.replace('delivery updates', 'event and booking updates');
    }

    if (policyType === 'privacy' && ['Google Services and Other Third Parties', 'Sharing Personal Information'].includes(section.heading)) {
      if (/Travel operators|accommodation providers|travel bookings|Courier companies/i.test(line)) return [];
    }
    if (
      policyType === 'privacy' &&
      section.heading === 'Google Services and Other Third Parties' &&
      line === '• Google Maps.'
    ) {
      return [line, '• OpenStreetMap, when you choose to load the SWS map embed.'];
    }

    if (policyType === 'terms' && section.heading === 'Payments') {
      if (line.startsWith('### ')) {
        skipNonSwsPaymentTerms = line !== '### Event management';
        return skipNonSwsPaymentTerms ? [] : [line];
      }
      if (skipNonSwsPaymentTerms) return [];
    }

    if (policyType === 'terms' && section.heading === 'Service-Specific Booking Terms') {
      if (line === '### SWS Event Management') {
        skipOtherServiceTerms = false;
        return [line];
      }
      if (line.startsWith('### ')) {
        skipOtherServiceTerms = true;
        return [];
      }
      if (skipOtherServiceTerms) return [];
    }

    if (policyType === 'terms' && section.heading === 'Bookings and Confirmation' && line.startsWith('For travel services,')) return [];
    if (policyType === 'terms') {
      line = line
        .replace('These Terms and Conditions govern your access to and use of the MAHDEV Pvt Ltd website and the products and services offered through it.', 'These Terms and Conditions govern your use of the SWS Event Management website and event services operated by MAHDEV Pvt Ltd.')
        .replace('placing an order or confirming a booking', 'confirming an event booking')
        .replace('A booking becomes confirmed when MAHDEV accepts the booking', 'A booking becomes confirmed when SWS Event Management accepts the booking')
        .replace('correct delivery addresses and service locations', 'accurate event venues and service locations')
        .replace('additional products', 'additional event materials or equipment')
        .replace('For travel services, customers must provide accurate passenger, travel-date and destination information.', '');
    }

    if (policyType === 'refund' && section.heading === 'Purpose') {
      line = line
        .replace('This policy explains how cancellations, refunds, returns and replacements are handled for products and services offered by MAHDEV Pvt Ltd.', 'This policy explains how cancellations and refunds are handled for SWS Event Management bookings and related event services.')
        .replace('Different rules apply to event management, studio services, IT projects, travel bookings and online purchases.', 'The applicable terms depend on the event booking, work completed, costs incurred and applicable law.');
    }

    if (policyType === 'refund') {
      line = line
        .replace('booking reference or order number', 'booking reference')
        .replace('materials purchased specifically for the event', 'event materials purchased specifically for the booking')
        .replace('materials purchased specifically for an order', 'event materials purchased specifically for the booking');
    }

    return line.trim() ? [line] : [];
  });

  if (policyType === 'privacy' && section.heading === "Children's Privacy") {
    content.push('For an event enquiry, do not include identifying details about children or other guests unless they are necessary. A parent, guardian or other authorised adult should provide any information required about a child.');
  }

  const subsections = section.subsections?.filter(({ title, text }) =>
    !/U1 Studio|MAHDEV IT|MAHDEV Travels|Online Mart/i.test(`${title} ${text}`)
  );
  return { ...section, content, ...(subsections ? { subsections } : {}) };
}

function scopeSwsLegalDocument(doc: LegalDocument, policyType: LegalPolicyType): LegalDocument {
  const subtitleByPolicy: Partial<Record<LegalPolicyType, string>> = {
    terms: 'Terms for SWS Event Management bookings and event services, operated by MAHDEV Pvt Ltd.',
    privacy: 'How SWS Event Management, a division of MAHDEV Pvt Ltd, handles personal information.',
    refund: 'How cancellations and refunds are handled for SWS Event Management bookings.',
    shipping: 'Delivery, setup and collection arrangements for SWS event services and rental items.',
    cookie: 'How cookies and similar technologies are used on the SWS Event Management website.',
  };

  if (policyType === 'shipping') {
    return {
      ...doc,
      title: 'Event Delivery and Setup',
      subtitle: subtitleByPolicy.shipping!,
      sections: [{
        id: 'sws-event-delivery',
        number: 1,
        heading: 'Event delivery, setup and collection',
        content: [
          'This page covers delivery, setup and collection arrangements for SWS Event Management event services and rental items.',
          'Any transport, setup, dismantling, collection, charges and venue-access requirements are set out in the applicable quotation or booking confirmation.',
          'Customers should provide accurate venue details and ensure agreed access and permissions are available.',
          'For a specific booking, the written quotation and booking confirmation set out the applicable arrangements. Contact SWS Event Management if you need clarification.',
        ],
        order: 1,
      }],
    };
  }

  const excludedSections = new Set(NON_SWS_POLICY_SECTIONS);
  if (policyType === 'terms') {
    excludedSections.add('Photography and Studio Services');
    excludedSections.add('IT and Software Services');
    excludedSections.add('Travel Services');
    excludedSections.add('Online Mart Products');
    excludedSections.add('Delivery and Collection');
  }

  const sections = doc.sections
    .filter((section) => !excludedSections.has(section.heading))
    .map((section) => scopeSwsLegalSection(section, policyType));

  if (policyType === 'privacy') {
    const section: LegalSection = {
      id: 'sws-privacy-data-protection',
      number: 0,
      heading: 'Controller and current Sri Lankan data protection requirements',
      content: [
        'The controller for personal data processed for SWS Event Management is MAHDEV (Pvt) Ltd. SWS Event Management is a division of that company, not a separate legal entity. Contact info.mahdev.lk@gmail.com or 075 092 8078 for a privacy request.',
        'This policy addresses the Personal Data Protection Act, No. 9 of 2022, as amended by the Personal Data Protection (Amendment) Act, No. 22 of 2025.',
        'As at 1 January 2027, Gazette Extraordinary No. 2498/16 brought sections 2 and 3 and Parts I and III of the Act into operation. Commencement is staged; this policy does not represent that every Part of the Act is already in force.',
        'Requests to access, correct, erase or otherwise exercise a data-subject right will be assessed under the provisions in force and other applicable law. Part II rights remain subject to their commencement by Gazette order.',
        'Where section 20 requires a Data Protection Officer for the processing carried out, MAHDEV will designate one and publish the contact details as required by law.',
        'You may also contact the Data Protection Authority of Sri Lanka at info@dpa.gov.lk or www.dpa.gov.lk.',
      ],
      order: 0,
    };
    const transferIndex = sections.findIndex(({ heading }) => heading === 'International Data Transfers');
    sections.splice(transferIndex < 0 ? sections.length : transferIndex, 0, section);
  }

  if (policyType === 'terms') {
    const section: LegalSection = {
      id: 'sws-terms-personal-data',
      number: 0,
      heading: 'Privacy and event media',
      content: [
        'Personal information supplied for an SWS enquiry or booking is handled under the SWS Privacy Policy and applicable Sri Lankan law.',
        'Please provide only information needed for the event and do not share another person’s personal information unless it is necessary and you are authorised to provide it. A parent, guardian or other authorised adult should provide any necessary information about a child.',
        'An event booking does not by itself give SWS permission to publish identifiable photographs or videos of customers or guests for promotion. Where required, SWS will obtain separate permission or rely on another lawful basis before such use.',
        'Nothing in these Terms and Conditions excludes or limits a right or protection that cannot lawfully be excluded or limited.',
      ],
      order: 0,
    };
    const contactIndex = sections.findIndex(({ heading }) => heading === 'Contact Information');
    sections.splice(contactIndex < 0 ? sections.length : contactIndex, 0, section);
  }

  sections.forEach((section, index) => {
    section.number = index + 1;
    section.order = index + 1;
  });

  return {
    ...doc,
    subtitle: subtitleByPolicy[policyType] || doc.subtitle,
    ...(policyType === 'privacy' || policyType === 'terms'
      ? { lastUpdated: '1 January 2027', effectiveDate: '1 January 2027' }
      : {}),
    sections,
  };
}

/**
 * Puts the division's own name in the policy text ("SWS Event Management ("we", "us")")
 * instead of the bare company short name. The legal entity stays named in the contact block.
 */
function nameDivisionInText(text: string, name: string): string {
  return text
    .replace(/MAHDEV Pvt Ltd \("MAHDEV", "we", "us" or "our"\)/g, `${name} ("we", "us" or "our"), a division of MAHDEV Pvt Ltd,`)
    .replace(/^MAHDEV Pvt Ltd\n(Email:)/, `${name}\nA division of MAHDEV Pvt Ltd\n$1`)
    // Bare "MAHDEV" only: product names (MAHDEV IT, Travels, Online Mart) and the company name stay.
    .replace(/\bMAHDEV(?! Pvt| IT| Travels| Online|\w)/g, name);
}

function nameDivisionInDocument(doc: LegalDocument, name: string): LegalDocument {
  const rename = (value: string) => nameDivisionInText(value, name);
  return {
    ...doc,
    sections: doc.sections.map((section) => ({
      ...section,
      content: section.content.map(rename),
      ...(section.subsections
        ? { subsections: section.subsections.map((sub) => ({ ...sub, title: rename(sub.title), text: rename(sub.text) })) }
        : {}),
    })),
  };
}

export const LegalPageView: React.FC<LegalPageViewProps> = ({ policyType, onNavigate }) => {
  const [legalDoc, setLegalDoc] = useState<LegalDocument | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const meta = POLICY_METADATA[policyType] || POLICY_METADATA.terms;
  const divisionId = typeof window !== 'undefined'
    ? getDivisionSiteForHost(window.location.hostname) ||
      DIVISION_SITE_IDS.find((id) =>
        window.location.pathname === `/${id}` || window.location.pathname.startsWith(`/${id}/`)
      )
    : undefined;
  const divisionBrand = divisionId ? DIVISION_SITE_BRANDING[divisionId] : undefined;
  const docId = meta.docId;
  const policyName = divisionId === 'sws' && policyType === 'shipping' ? 'Event Delivery & Setup' : meta.name;
  const policyRefCode = divisionId === 'sws' ? meta.refCode.replace(/^MDV-/, 'SWS-') : meta.refCode;
  const swsSeoDescriptions: Partial<Record<LegalPolicyType, string>> = {
    terms: 'Terms for SWS Event Management bookings and event services, operated by MAHDEV Pvt Ltd.',
    privacy: 'How SWS Event Management, a division of MAHDEV Pvt Ltd, handles personal information.',
    refund: 'How cancellations and refunds are handled for SWS Event Management bookings.',
    shipping: 'Delivery, setup and collection arrangements for SWS event services and rental items.',
    cookie: 'How cookies and similar technologies are used on the SWS Event Management website.',
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    let isMounted = true;
    setIsLoading(true);
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    websiteContentService
      .getLegalDocument(docId, false, navigation?.type === 'reload')
      .then((doc) => {
        if (isMounted) {
          const scoped = divisionId === 'sws' ? scopeSwsLegalDocument(doc, policyType) : doc;
          setLegalDoc(divisionBrand ? nameDivisionInDocument(scoped, divisionBrand.name) : scoped);
          setIsLoading(false);
          setHasError(false);
        }
      })
      .catch((err) => {
        console.warn(`[LegalPageView] Error loading ${docId}:`, err);
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [docId, divisionId, divisionBrand, policyType]);

  // Scroll spy for active section highlight
  useEffect(() => {
    if (!legalDoc?.sections) return;

    const handleScroll = () => {
      const sections = document.querySelectorAll('[data-legal-section]');
      const scrollY = window.scrollY + 140;

      let currentId = '';
      sections.forEach((sec) => {
        const el = sec as HTMLElement;
        if (el.offsetTop <= scrollY) {
          currentId = el.id;
        }
      });

      if (currentId) {
        setActiveSectionId(currentId);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [legalDoc]);

  const handleScrollTo = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      const yOffset = -90;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setActiveSectionId(sectionId);
      setMobileTocOpen(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const currentSections = legalDoc?.sections || [];
  const isSwsLegalPage = divisionId === 'sws';
  const skeletonSurfaceClass = isSwsLegalPage ? 'sws-route-shimmer' : 'bg-white';
  const skeletonLineClass = isSwsLegalPage ? 'sws-route-shimmer' : 'bg-slate-200';
  const skeletonMutedLineClass = isSwsLegalPage ? 'sws-route-shimmer' : 'bg-slate-100';

  return (
    <div className={`legal-page legal-page--${divisionId || 'mahdev'} pt-4 sm:pt-6 pb-20 ${isSwsLegalPage ? 'sws-route-surface' : 'bg-slate-50'} min-h-screen text-slate-900 font-sans`}>
      <SEOHead
        title={divisionBrand ? `${policyName} | ${divisionBrand.legalName}` : meta.seoTitle}
        description={divisionId === 'sws'
          ? swsSeoDescriptions[policyType] || `Policies for ${divisionBrand?.legalName}.`
          : divisionBrand
            ? `${meta.name} for ${divisionBrand.legalName}. ${meta.seoDescription}`
            : meta.seoDescription}
        canonicalUrl={`${divisionBrand?.domain || CANONICAL_SITE_ORIGIN}${meta.route}`}
      />

      {/* Header Banner */}
      <section className="legal-page__banner bg-white border-b border-slate-200 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-[var(--page-gutter)]">
          <ScrollReveal direction="up">
            {divisionBrand && (
              <div className="legal-page__division-label">
                <img src={divisionBrand.logoPath} alt="" />
                <span>{divisionBrand.shortName} policies</span>
              </div>
            )}
            {/* Breadcrumb Navigation */}
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-4">
              <button
                onClick={() => onNavigate('/')}
                className="hover:text-blue-600 transition-colors cursor-pointer"
              >
                Home
              </button>
              <ChevronRight className="w-3.5 h-3.5" />
              <span>Legal Governance</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-slate-900">{policyName}</span>
            </div>

            {/* Quick Policy Switcher Rail */}
            <nav aria-label="Legal policies" className="legal-page__policy-rail mb-6 rounded-2xl border border-slate-200/80 bg-slate-50 p-1.5">
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {(Object.keys(POLICY_METADATA) as LegalPolicyType[]).map((type) => {
                  const item = POLICY_METADATA[type];
                  const isActive = type === policyType;
                  return (
                    <button
                      key={type}
                      onClick={() => onNavigate(item.route)}
                      aria-pressed={isActive}
                      className={`flex min-h-11 w-full items-center justify-center rounded-xl px-2 py-2 text-center text-sm font-bold transition-all cursor-pointer sm:w-auto sm:whitespace-nowrap sm:px-3.5 ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      {divisionId === 'sws' && type === 'shipping' ? 'Event Delivery & Setup' : item.name}
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Header Main Text & Actions */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono text-slate-500">{policyRefCode}</span>
                  {legalDoc?.version && (
                    <span className="text-xs font-mono text-slate-500">
                      • Version {legalDoc.version}
                    </span>
                  )}
                </div>

                <H1 className="text-slate-900 text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight">
                  {divisionBrand ? `${policyName} | ${divisionBrand.legalName}` : legalDoc?.title || policyName}
                </H1>

                <p className="text-sm sm:text-base text-slate-600 mt-2 font-medium max-w-3xl">
                  {legalDoc?.subtitle ||
                    (divisionBrand
                      ? `Policies for ${divisionBrand.legalName}.`
                      : 'Website policies and customer terms of MAHDEV Pvt Ltd.')}
                </p>

                <div className="flex items-center gap-4 text-xs font-mono text-slate-500 mt-4">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    Last Updated:{' '}
                    <strong className="text-slate-800">
                      {legalDoc?.lastUpdated || '27 October 2026'}
                    </strong>
                  </span>
                  {legalDoc?.effectiveDate && (
                    <span>• Effective: {legalDoc.effectiveDate}</span>
                  )}
                </div>
              </div>

              {/* Action Buttons: Print and Share */}
              <div className="flex items-center gap-2 shrink-0 print:hidden">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrint}
                  leftIcon={<Printer className="w-4 h-4" />}
                >
                  Print / PDF
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyLink}
                  leftIcon={
                    copied ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Share2 className="w-4 h-4" />
                    )
                  }
                >
                  {copied ? 'Copied Link' : 'Share'}
                </Button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Main Document Layout */}
      <div className="max-w-7xl mx-auto px-[var(--page-gutter)] py-10 sm:py-12">
        {/* Shimmer Loading Skeleton */}
        {isLoading ? (
          <div
            role="status"
            aria-label={`Loading $            {policyName}`}
            aria-busy="true"
            className={`grid grid-cols-1 lg:grid-cols-12 gap-8${isSwsLegalPage ? '' : ' animate-pulse'}`}
          >
            <div className={`hidden lg:block lg:col-span-4 h-96 ${skeletonSurfaceClass} rounded-2xl border border-slate-200`} />
            <div className="lg:col-span-8 space-y-6">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className={`h-44 ${skeletonSurfaceClass} rounded-2xl border border-slate-200 p-6 space-y-3`}
                >
                  <div className={`h-6 w-1/3 ${skeletonLineClass} rounded`} />
                  <div className={`h-4 w-full ${skeletonMutedLineClass} rounded`} />
                  <div className={`h-4 w-5/6 ${skeletonMutedLineClass} rounded`} />
                </div>
              ))}
            </div>
          </div>
        ) : hasError || currentSections.length === 0 ? (
          /* Error / Empty State */
          <div className="max-w-xl mx-auto py-16 text-center space-y-4 bg-white rounded-2xl p-8 border border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold font-display text-slate-900">
              Document Updating
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              This document is currently being updated in our administrative registry. Please check back shortly or reach out to our legal desk at info.mahdev.lk@gmail.com.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.reload()}
              leftIcon={<RefreshCw className="w-4 h-4" />}
            >
              Reload Page
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Mobile Collapsible Table of Contents */}
            <div className="lg:hidden print:hidden mb-4">
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                <button
                  type="button"
                  onClick={() => setMobileTocOpen(!mobileTocOpen)}
                  className="w-full px-5 py-3.5 flex items-center justify-between text-left text-sm font-bold text-slate-900 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <ListFilter className="w-4 h-4 text-blue-600" />
                    <span>Table of Contents ({currentSections.length} Sections)</span>
                  </div>
                  {mobileTocOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </button>

                {mobileTocOpen && (
                  <div className="p-4 border-t border-slate-100 max-h-72 overflow-y-auto space-y-1">
                    {currentSections.map((sec, idx) => {
                      const secId = `section-${idx + 1}`;
                      const isActive = activeSectionId === secId;
                      return (
                        <button
                          key={sec.id || secId}
                          type="button"
                          onClick={() => handleScrollTo(secId)}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer flex items-center gap-2 ${
                            isActive
                              ? 'bg-blue-50 text-blue-700 font-bold'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <span className="font-mono text-slate-400 shrink-0">
                            {idx + 1}.
                          </span>
                          <span className="truncate">{sec.heading}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Desktop Sticky Table of Contents Sidebar */}
            <aside className="hidden lg:block lg:col-span-4 sticky top-28 print:hidden">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Table of Contents
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">
                    {currentSections.length} Sections
                  </span>
                </div>

                <nav className="max-h-[calc(100vh-220px)] overflow-y-auto pr-1 space-y-0.5 custom-scrollbar">
                  {currentSections.map((sec, idx) => {
                    const secId = `section-${idx + 1}`;
                    const isActive = activeSectionId === secId;
                    return (
                      <button
                        key={sec.id || secId}
                        type="button"
                        onClick={() => handleScrollTo(secId)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all cursor-pointer flex items-start gap-2 ${
                          isActive
                            ? 'bg-blue-600 text-white font-bold shadow-xs'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span
                          className={`font-mono text-[11px] shrink-0 mt-0.5 ${
                            isActive ? 'text-blue-200' : 'text-slate-400'
                          }`}
                        >
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span className="leading-snug">{sec.heading}</span>
                      </button>
                    );
                  })}
                </nav>

                {/* Direct Support Inquiries Footer */}
                <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                  <p className="font-semibold text-slate-700">Need legal clarification?</p>
                  <a
                    href="mailto:info.mahdev.lk@gmail.com"
                    className="text-blue-600 hover:underline block font-mono"
                  >
                    info.mahdev.lk@gmail.com
                  </a>
                </div>
              </div>
            </aside>

            {/* Document Content Sections */}
            <section className="lg:col-span-8 space-y-8">
              {currentSections.map((sec, idx) => {
                const secId = `section-${idx + 1}`;
                return (
                  <article
                    key={sec.id || secId}
                    id={secId}
                    data-legal-section
                    className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-2xs scroll-mt-28 space-y-4"
                  >
                    {/* Section Number & Heading */}
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                      <span className="w-7 h-7 rounded-xl bg-blue-50 text-blue-700 font-mono font-bold text-xs flex items-center justify-center shrink-0 border border-blue-100">
                        {idx + 1}
                      </span>
                      <H2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 tracking-tight">
                        {sec.heading}
                      </H2>
                    </div>

                    {/* Paragraphs and styled bullets */}
                    <div className="space-y-3.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-[72ch]">
                      {sec.content.map((para, pIdx) => {
                        // "### " marks a sub-heading within the section
                        if (para.startsWith('### ')) {
                          return (
                            <H3
                              key={pIdx}
                              className="text-base sm:text-lg font-bold text-slate-900 pt-2"
                            >
                              {para.slice(4)}
                            </H3>
                          );
                        }

                        const isBullet = para.startsWith('•') || para.startsWith('-');
                        if (isBullet) {
                          return (
                            <div key={pIdx} className="flex items-start gap-2.5 pl-2 py-0.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0 mt-2" />
                              <span className="text-slate-700">{para.replace(/^[•\-]\s*/, '')}</span>
                            </div>
                          );
                        }

                        return (
                          <p key={pIdx} className="whitespace-pre-line">
                            {para}
                          </p>
                        );
                      })}
                    </div>

                    {/* Optional Subsections */}
                    {sec.subsections && sec.subsections.length > 0 && (
                      <div className="pt-3 space-y-3 border-t border-slate-100 mt-4">
                        {sec.subsections.map((sub, sIdx) => (
                          <div key={sIdx} className="space-y-1">
                            <h4 className="text-sm font-bold text-slate-900">{sub.title}</h4>
                            <p className="text-sm text-slate-600 leading-relaxed">
                              {sub.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}

              {/* Bottom Document Seal */}
              <div className="p-6 bg-slate-100/80 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-2">
                <div className="flex items-center gap-2 text-slate-900 font-bold">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>{divisionBrand ? `${divisionBrand.name} — policies by MAHDEV Pvt Ltd` : 'MAHDEV Pvt Ltd — Website Policies and Customer Terms'}</span>
                </div>
                <p>
                  Questions about this document can be sent to info.mahdev.lk@gmail.com or 075 092 8078{divisionId === 'sws' ? '' : ' / 076 898 8970'}. Document Ref: {policyRefCode}
                </p>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
