import React from 'react';
import { Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { COMPANY_INFO, getMailtoLink, getMapSearchUrl, getTelLink } from '../../config/company';
import { getDivisionWhatsAppUrl } from '../../utils/whatsapp';
import { SWS_SERVICE_AREA_SUMMARY, SWS_SERVICE_HIGHLIGHTS } from '../../data/swsLocalSeo';
import { ListingLayout } from './Listing';
import { PAGE_LABELS } from './nav';
import { legalPages, siteIdentity } from './site';

/** About: the division's description and service area, from the existing site data. */
export const AboutPage: React.FC<{ onQuote: () => void }> = ({ onQuote }) => (
  <ListingLayout title={legalPages.about.title} crumb="About" categories={[]} className="sws-listing--about">
    <div className="sws-prose">
      <p>{siteIdentity.description}</p>
      <p>{SWS_SERVICE_AREA_SUMMARY}</p>
      <section className="sws-about-highlights" aria-labelledby="sws-about-highlights-title">
        <h2 id="sws-about-highlights-title">Events we plan, style and support</h2>
        <div className="sws-about-highlights__grid">
          {SWS_SERVICE_HIGHLIGHTS.map(({ heading, body }) => (
            <article key={heading}>
              <h3>{heading}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="sws-about-offices" aria-labelledby="sws-about-offices-title">
        <h2 id="sws-about-offices-title">Based in Trincomalee and Colombo</h2>
        <p>Our offices are in {COMPANY_INFO.offices.trincomalee.address} and {COMPANY_INFO.offices.colombo.address}. Share your event date, venue and ideas with the team to discuss a suitable setup.</p>
      </section>
      <button type="button" className="sws-cta" onClick={onQuote}>Request a Quote</button>
    </div>
  </ListingLayout>
);

/** Contact: phone, email, WhatsApp, both offices and opening hours. */
export const ContactPage: React.FC<{ onQuote: () => void }> = ({ onQuote }) => {
  const { colombo, trincomalee } = COMPANY_INFO.offices;
  const items = [
    { icon: Phone, title: 'Phone', lines: [{ label: COMPANY_INFO.primaryPhone, href: getTelLink(COMPANY_INFO.primaryPhone) }] },
    { icon: Mail, title: 'Email', lines: [{ label: COMPANY_INFO.email, href: getMailtoLink() }] },
    { icon: MessageCircle, title: 'WhatsApp', lines: [{ label: 'Chat with SWS', href: getDivisionWhatsAppUrl('sws'), external: true }] },
    { icon: MapPin, title: trincomalee.name, lines: [{ label: trincomalee.address, href: getMapSearchUrl(trincomalee.mapQuery), external: true }] },
    { icon: MapPin, title: colombo.name, lines: [{ label: colombo.address, href: getMapSearchUrl(colombo.mapQuery), external: true }] },
    { icon: Clock3, title: 'Office hours', lines: [{ label: COMPANY_INFO.workingHours.weekdays }, { label: COMPANY_INFO.workingHours.weekends }] },
    { icon: Clock3, title: 'Event support', lines: [{ label: COMPANY_INFO.workingHours.support }] },
  ];
  return (
    <ListingLayout title={PAGE_LABELS.contact} crumb="Contact" categories={[]} className="sws-listing--contact">
      <div className="sws-info">
        {items.map(({ icon: Icon, title, lines }) => (
          <div key={title} className="sws-info__item">
            <Icon aria-hidden="true" />
            <h2>{title}</h2>
            {lines.map((line) => (
              'href' in line && line.href
                ? <a key={line.label} href={line.href} {...('external' in line && line.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{line.label}</a>
                : <p key={line.label}>{line.label}</p>
            ))}
          </div>
        ))}
      </div>
      <div className="sws-prose"><button type="button" className="sws-cta" onClick={onQuote}>Request a Quote</button></div>
    </ListingLayout>
  );
};
