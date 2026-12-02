import React from 'react';
import { Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { COMPANY_INFO, getMailtoLink, getMapSearchUrl, getTelLink } from '../../config/company';
import { getDivisionWhatsAppUrl } from '../../utils/whatsapp';
import { SWS_SERVICE_AREA_SUMMARY } from '../../data/swsLocalSeo';
import { ListingLayout } from './Listing';
import { PAGE_LABELS } from './nav';
import { legalPages, siteIdentity } from './site';

/** About: the division's description and service area, from the existing site data. */
export const AboutPage: React.FC<{ onQuote: () => void }> = ({ onQuote }) => (
  <ListingLayout title={legalPages.about.title} crumb="About" categories={[]} className="sws-listing--about">
    <div className="sws-prose">
      <p>{siteIdentity.description}</p>
      <p>{SWS_SERVICE_AREA_SUMMARY}</p>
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
    { icon: Clock3, title: 'Hours', lines: [{ label: COMPANY_INFO.workingHours.weekdays }, { label: COMPANY_INFO.workingHours.weekends }] },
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
