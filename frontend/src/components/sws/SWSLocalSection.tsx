import React, { useState } from 'react';
import { Baby, Building2, Cake, Clock, Flower2, Heart, MapPin, MessageCircle, PartyPopper, Phone, Sparkles } from 'lucide-react';
import { SectionContainer } from '../ui/SectionContainer';
import { H2, Body } from '../ui/Heading';
import { ScrollReveal } from '../motion/MotionWrappers';
import { SWS_BUSINESS, SWS_PROFILE_SERVICES, SWS_SERVICE_AREA_SUMMARY, SWS_SERVICE_HIGHLIGHTS } from '../../data/swsLocalSeo';
import { FaqSection } from '../common/FaqSection';
import { usePageFaqs } from '../../hooks/usePageFaqs';
import { SWSContactForm } from './SWSContactForm';
import { SWS_LANDING_PAGES } from '../../data/swsLandingPages';
import { getDivisionSiteUrl } from '../../config/divisionSites';

/**
 * Local search section for /sws: keyword service headings, the exact business
 * name/address/phone from the Google Business Profile, selectable maps for
 * both offices and the FAQs (the same list feeds the page's FAQPage data, which must match what is visible). Content comes from src/data/swsLocalSeo.ts,
 * which also feeds the page's structured data.
 */
export const SWSLocalSection: React.FC = () => {
  const faqs = usePageFaqs('sws');
  const [mapOffice, setMapOffice] = useState<'trincomalee' | 'colombo'>('trincomalee');
  const [mapEnabled, setMapEnabled] = useState(false);
  const serviceIcons = [Heart, Cake, Baby, Sparkles, PartyPopper, Baby, Building2, Flower2];
  const office = SWS_BUSINESS[mapOffice];
  const { latitude, longitude } = office;
  const mapEmbedUrl = new URL('https://www.openstreetmap.org/export/embed.html');
  mapEmbedUrl.searchParams.set(
    'bbox',
    [
      (longitude - 0.02).toFixed(5),
      (latitude - 0.015).toFixed(5),
      (longitude + 0.02).toFixed(5),
      (latitude + 0.015).toFixed(5),
    ].join(','),
  );
  mapEmbedUrl.searchParams.set('layer', 'mapnik');
  mapEmbedUrl.searchParams.set('marker', `${latitude},${longitude}`);

  return (
    <>
      <SectionContainer background="white" paddingY="xl" id="sws-event-services">
        <ScrollReveal>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Trincomalee &amp; Colombo</p>
          <p className="font-editorial text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Event decoration and styling services</p>
          <Body className="mt-3 hidden max-w-3xl text-slate-600 sm:block">{SWS_SERVICE_AREA_SUMMARY}</Body>
          <ul className="sws-profile-services mt-5 hidden flex-wrap gap-2 sm:flex" aria-label="SWS Event Management services">
            {SWS_PROFILE_SERVICES.map((name) => (
              <li key={name} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700">{name}</li>
            ))}
          </ul>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {SWS_SERVICE_HIGHLIGHTS.map((service, index) => {
              const Icon = serviceIcons[index % serviceIcons.length];
              return (
              <article key={service.heading} className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                {/* Each service is its own h2 so search engines see the local service keywords. */}
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700" aria-hidden="true">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h2 className="text-lg font-semibold leading-snug text-slate-900">{service.heading}</h2>
                </div>
                <Body className="mt-2 hidden text-slate-600 sm:block">{service.body}</Body>
              </article>
              );
            })}
          </div>
          <nav className="mt-8" aria-label="SWS event service pages">
            <h3 className="text-lg font-semibold text-slate-900">Explore event services</h3>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {SWS_LANDING_PAGES.map((page) => (
                <li key={page.slug}>
                  <a className="text-blue-700 underline underline-offset-2" href={getDivisionSiteUrl('sws', page.slug)}>
                    {page.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </ScrollReveal>
      </SectionContainer>

      <FaqSection
        items={faqs}
        title="Event planning in Trincomalee & Colombo: common questions"
        id="sws-faq"
        background="subtle"
      />

      <SectionContainer background="white" paddingY="xl" id="sws-visit-us">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <ScrollReveal>
            <H2 className="text-slate-900">Visit or contact SWS Event Management</H2>
            <address className="mt-6 space-y-4 not-italic text-slate-700">
              <p className="font-semibold text-slate-900">{SWS_BUSINESS.displayName}</p>
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
                <span><strong>Trincomalee:</strong> {SWS_BUSINESS.trincomalee.full}</span>
              </p>
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
                <span><strong>Colombo:</strong> {SWS_BUSINESS.colombo.full}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
                <span>
                  <strong>Hotline / WhatsApp:</strong>{' '}
                  <a className="text-blue-700 underline" href={`tel:${SWS_BUSINESS.phoneInternational}`}>{SWS_BUSINESS.phoneDisplay}</a>
                </span>
              </p>
              <p className="flex items-center gap-3">
                <Clock className="h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
                <span><strong>Open:</strong> 24 hours, 7 days a week</span>
              </p>
            </address>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={SWS_BUSINESS.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp us
              </a>
            </div>
            <SWSContactForm className="mt-8" title="Send an event enquiry" />
          </ScrollReveal>
          <ScrollReveal>
            <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Choose an office map">
              {(['trincomalee', 'colombo'] as const).map((city) => (
                <button
                  key={city}
                  type="button"
                  aria-pressed={mapOffice === city}
                  onClick={() => setMapOffice(city)}
                  className="sws-office-map-toggle"
                >
                  {city === 'trincomalee' ? 'Trincomalee office map' : 'Colombo office map'}
                </button>
              ))}
            </div>
            <div className="sws-map-frame overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {mapEnabled ? (
                <iframe
                  title={`SWS Event Management, ${office.locality} office on OpenStreetMap`}
                  src={mapEmbedUrl.toString()}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full border-0"
                />
              ) : (
                <div className="flex min-h-[28rem] flex-col items-center justify-center gap-4 p-6 text-center">
                  <p className="max-w-md text-sm text-slate-700">
                    The optional OpenStreetMap embed is an external service. If you load it, the provider may receive your IP address and browser or device information, and may process them outside Sri Lanka.
                  </p>
                  <a
                    className="text-sm text-blue-700 underline"
                    href="https://osmfoundation.org/wiki/Privacy_Policy"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    OpenStreetMap privacy information
                  </a>
                  <button type="button" className="sws-map-link min-h-11 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold hover:bg-slate-50" onClick={() => setMapEnabled(true)}>
                    Allow and load map
                  </button>
                </div>
              )}
            </div>
            <a
              href={office.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sws-map-link mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold hover:bg-slate-50"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" /> Open {office.locality} in Google Maps
            </a>
          </ScrollReveal>
        </div>
      </SectionContainer>

    </>
  );
};
