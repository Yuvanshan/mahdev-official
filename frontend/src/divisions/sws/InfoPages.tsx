import React from 'react';
import { Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { COMPANY_INFO, getMailtoLink, getTelLink } from '../../config/company';
import { getDivisionWhatsAppUrl } from '../../utils/whatsapp';
import { SWS_BUSINESS } from '../../data/swsLocalSeo';
import { SWSContactForm } from '../../components/sws/SWSContactForm';
import { ListingLayout } from './Listing';
import { PAGE_LABELS, pageHref } from './nav';

const ABOUT_SERVICES = [
  'Event planning and decoration',
  'Wedding, engagement and registration decoration',
  'Birthday, children’s party and surprise-party decoration',
  'Cradle, puberty ceremony and Mehendi decoration',
  'Baby shower and other family celebration decoration',
  'Stage, backdrop and event styling',
  'Huts, canopies and venue setup',
  'Buffet, catering, chair and table arrangements',
  'Event equipment rentals and photography',
];

const ABOUT_APPROACH = [
  { number: '01', title: 'Tell us about your event', text: 'Share the occasion, preferred date, venue, style and the services you need.' },
  { number: '02', title: 'Discuss the plan', text: 'SWS discusses suitable decoration and event setup options and prepares a quotation for your requirements.' },
  { number: '03', title: 'Confirm the details', text: 'Once the date and scope are agreed, the team coordinates the setup requirements and timing with you.' },
  { number: '04', title: 'Event-day setup', text: 'The SWS team arranges the agreed decoration and setup at the event location.' },
];

const ABOUT_STRENGTHS = [
  { title: 'Creative and personal', text: 'SWS discusses the occasion, preferred style and venue with you so the setup can reflect your celebration.' },
  { title: 'Coordinated event support', text: 'Decoration, styling, rentals and other requested arrangements can be discussed together for your event.' },
  { title: 'Attention to detail', text: 'The decoration plan and setup are shaped around the agreed requirements, venue and event timing.' },
  { title: 'Local contact', text: 'SWS has listed offices in Trincomalee and Colombo and discusses coverage for nearby areas and other locations.' },
];

export const AboutPage: React.FC<{ onQuote: () => void }> = ({ onQuote }) => (
  <ListingLayout title="About SWS Event Management" crumb="About" categories={[]} className="sws-listing--about">
    <article className="sws-prose sws-about-content">
      <section className="sws-about-intro">
        <h2>Creating Moments. Capturing Memories.</h2>
        <p><strong>SWS Event Management</strong> plans and decorates weddings, birthdays, family ceremonies, corporate events and other celebrations, with offices in <strong>Trincomalee and Colombo, Sri Lanka</strong>.</p>
        <p>Our work includes event decoration, stage styling and setup, with event rentals and photography available as listed by SWS. Each enquiry is discussed around the occasion, venue, date and requested services.</p>
        <p><strong>SWS Event Management is a division of MAHDEV (Pvt) Ltd.</strong></p>
      </section>

      <section className="sws-about-section">
        <h2>What SWS Does</h2>
        <p>SWS Event Management helps customers plan and decorate weddings, birthdays, family ceremonies, surprise parties and corporate functions. The team discusses your occasion, preferred style, venue, requirements and budget before preparing a suitable event plan.</p>
        <p>From custom backdrops and stage styling to canopies, buffet arrangements, chairs and tables, available options depend on the event scope and date. Photography and rentals can also be discussed with SWS.</p>
      </section>

      <section className="sws-about-section">
        <h2>Event Services</h2>
        <p>Services listed by SWS include:</p>
        <ul className="sws-about-services">
          {ABOUT_SERVICES.map((service) => <li key={service}>{service}</li>)}
        </ul>
        <p>Decoration concepts can be discussed around your preferred theme, colours, venue and budget.</p>
      </section>

      <section className="sws-about-section">
        <h2>How SWS Works</h2>
        <div className="sws-about-steps">
          {ABOUT_APPROACH.map(({ number, title, text }) => (
            <article key={number} className="sws-about-card">
              <span className="sws-about-card__number">{number}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="sws-about-section">
        <h2>Our Approach</h2>
        <div className="sws-about-strengths">
          {ABOUT_STRENGTHS.map(({ title, text }) => (
            <article key={title} className="sws-about-card">
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="sws-about-section">
        <h2>Where SWS Operates</h2>
        <p>SWS has offices in Trincomalee and Colombo. The team also lists service coverage in Nilaveli, Uppuveli, Kanniya, Kinniya, Mutur, Kantale and Greater Colombo. Ask SWS about availability for other locations.</p>
      </section>

      <div className="sws-about-purpose">
        <section className="sws-about-card">
          <h2>Our Mission</h2>
          <p>To help families and businesses bring their event ideas to life with thoughtful planning, decoration and coordinated setup.</p>
        </section>
        <section className="sws-about-card">
          <h2>Our Vision</h2>
          <p>To be a trusted event management and decoration choice for celebrations and business events in the communities SWS serves.</p>
        </section>
      </div>

      <section className="sws-about-cta">
        <h2>Let’s Create Your Next Celebration</h2>
        <p>Planning something special?</p>
        <p>Whether you already have a complete idea or simply know that you want something beautiful, our team can help you turn your vision into reality.</p>
        <p><strong>Share your event date, venue and requirements to discuss a quotation.</strong></p>
        <button type="button" className="sws-cta" onClick={onQuote}>Request a Quote</button>
      </section>

      <address className="sws-about-contact">
        <strong>SWS Event Management</strong>
        <span>Trincomalee office: {SWS_BUSINESS.trincomalee.full}</span>
        <span>Colombo office: {SWS_BUSINESS.colombo.full}</span>
        <a href={getTelLink(COMPANY_INFO.primaryPhone)}>Phone: 075 092 8078</a>
        <a href={pageHref('home')}>SWS Event Management website</a>
        <strong>A division of MAHDEV (Pvt) Ltd.</strong>
      </address>
    </article>
  </ListingLayout>
);

/** Contact: phone, email, WhatsApp, both offices and opening hours. */
export const ContactPage: React.FC<{ onQuote: () => void }> = ({ onQuote }) => {
  const items = [
    { icon: Phone, title: 'Phone', lines: [{ label: COMPANY_INFO.primaryPhone, href: getTelLink(COMPANY_INFO.primaryPhone) }] },
    { icon: Mail, title: 'Email', lines: [{ label: COMPANY_INFO.email, href: getMailtoLink() }] },
    { icon: MessageCircle, title: 'WhatsApp', lines: [{ label: 'Chat with SWS', href: getDivisionWhatsAppUrl('sws', 'I would like to enquire about your event decoration services.'), external: true }] },
    { icon: MapPin, title: 'Trincomalee Office', lines: [{ label: SWS_BUSINESS.trincomalee.full, href: SWS_BUSINESS.trincomalee.mapsUrl, external: true }] },
    { icon: MapPin, title: 'Colombo Office', lines: [{ label: SWS_BUSINESS.colombo.full, href: SWS_BUSINESS.colombo.mapsUrl, external: true }] },
    { icon: Clock3, title: 'Office hours', lines: [{ label: COMPANY_INFO.workingHours.weekdays }, { label: COMPANY_INFO.workingHours.weekends }] },
    { icon: Clock3, title: 'Event enquiries', lines: [{ label: 'Contact SWS to check event-date availability and discuss your requirements.' }] },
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
      <SWSContactForm className="mt-8" title="Send SWS an enquiry" />
    </ListingLayout>
  );
};
