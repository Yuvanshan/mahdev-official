import React from 'react';
import { Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { COMPANY_INFO, getMailtoLink, getTelLink } from '../../config/company';
import { getDivisionWhatsAppUrl } from '../../utils/whatsapp';
import { SWS_BUSINESS } from '../../data/swsLocalSeo';
import { ListingLayout } from './Listing';
import { PAGE_LABELS, pageHref } from './nav';

const ABOUT_SERVICES = [
  'Event Management & Planning',
  'Wedding Decorations',
  'Birthday Decorations',
  'Cradle Ceremony Decorations',
  'Puberty Ceremony Decorations',
  'Baby Shower Decorations',
  'Engagement & Registration Decorations',
  'Mehendi Event Decorations',
  'Surprise Party Decorations',
  'Huts & Canopy Decorations',
  'Buffet & Event Setup',
  'Chair & Table Arrangements',
  'Photography Services',
  'Custom Backdrop & Name Board Designs',
  'Event Styling & Theme Decorations',
];

const ABOUT_APPROACH = [
  { number: '01', title: 'Understand', text: 'We start by understanding your event, your expectations, your preferred style, and your budget.' },
  { number: '02', title: 'Plan', text: 'Our team develops a suitable event concept and plans the decoration, setup, requirements, and timeline.' },
  { number: '03', title: 'Create', text: 'We carefully prepare and arrange every element needed to bring your chosen concept to life.' },
  { number: '04', title: 'Celebrate', text: 'On the day of your event, our team focuses on the details so you can relax, enjoy the occasion, and create memories with the people who matter most.' },
];

const ABOUT_STRENGTHS = [
  { title: 'Creative & Personalized', text: 'We don’t believe every event should look the same. We create setups based on your occasion and personal style.' },
  { title: 'Complete Event Support', text: 'From decoration and setup to photography and event arrangements, we help bring multiple requirements together in one place.' },
  { title: 'Attention to Detail', text: 'Small details can make a big difference. We focus on presentation, coordination, and finishing touches.' },
  { title: 'Professional Service', text: 'We aim to provide clear communication, reliable coordination, and professional service throughout your event journey.' },
  { title: 'Local Expertise', text: 'With offices in Trincomalee and Colombo, we understand local venues and event requirements while serving customers across Sri Lanka.' },
];

export const AboutPage: React.FC<{ onQuote: () => void }> = ({ onQuote }) => (
  <ListingLayout title="About SWS Event Management" crumb="About" categories={[]} className="sws-listing--about">
    <article className="sws-prose sws-about-content">
      <section className="sws-about-intro">
        <h2>Creating Moments. Capturing Memories.</h2>
        <p>Welcome to <strong>SWS Event Management</strong>, a professional event management and decoration service with offices in <strong>Trincomalee and Colombo, Sri Lanka</strong>.</p>
        <p>We believe every celebration deserves to be meaningful, beautiful, and memorable. From intimate family gatherings to grand weddings and special occasions, we help turn your ideas into beautifully planned experiences.</p>
        <p>As a division of <strong>MAHDEV Pvt Ltd</strong>, SWS Event Management brings together creativity, event planning, decoration, photography, and reliable on-site coordination to make your special moments truly unforgettable.</p>
      </section>

      <section className="sws-about-section">
        <h2>Who We Are</h2>
        <p>SWS Event Management was created with a simple goal — <strong>to make every celebration special without making the planning stressful</strong>.</p>
        <p>Our team works closely with each client to understand their vision, preferences, budget, venue, and event requirements. We then transform those ideas into a carefully planned and professionally executed event.</p>
        <p>Whether you are planning a birthday celebration, wedding, baby shower, cradle ceremony, puberty ceremony, engagement, surprise party, Mehendi function, registration ceremony, or another special occasion, we are here to help from planning to completion.</p>
      </section>

      <section className="sws-about-section">
        <h2>What We Do</h2>
        <p>We provide complete event solutions tailored to your occasion, including:</p>
        <ul className="sws-about-services">
          {ABOUT_SERVICES.map((service) => <li key={service}>{service}</li>)}
        </ul>
        <p>We can also create customized setups based on your preferred <strong>theme, colors, venue, occasion, and budget</strong>.</p>
      </section>

      <section className="sws-about-section">
        <h2>Our Approach</h2>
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
        <h2>Why Choose SWS?</h2>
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
        <h2>Our Experience</h2>
        <p>Over the years, SWS Event Management has been involved in creating memorable celebrations for families and customers across different occasions.</p>
        <p>From elegant birthday setups and beautiful wedding decorations to meaningful family ceremonies, every project gives us an opportunity to create something unique.</p>
        <p><strong>Every event is different. Every celebration matters.</strong></p>
      </section>

      <section className="sws-about-section">
        <h2>Part of MAHDEV Pvt Ltd</h2>
        <p>SWS Event Management operates as a division of <strong>MAHDEV Pvt Ltd</strong>, a Sri Lankan company providing services across multiple areas including event management, photography, IT solutions, travel, and online retail.</p>
        <p>This connection allows us to provide a broader range of services while maintaining the creativity and personal attention that SWS is known for.</p>
      </section>

      <div className="sws-about-purpose">
        <section className="sws-about-card">
          <h2>Our Mission</h2>
          <p>Our mission is to make professional event services more accessible, creative, and reliable for families, individuals, and businesses across Sri Lanka.</p>
          <p>We aim to create celebrations that are not only beautiful to look at, but also meaningful to experience.</p>
        </section>
        <section className="sws-about-card">
          <h2>Our Vision</h2>
          <p>To become a trusted and recognized event management brand in Sri Lanka, known for <strong>creative concepts, quality execution, professional service, and memorable experiences</strong>.</p>
        </section>
      </div>

      <section className="sws-about-cta">
        <h2>Let’s Create Your Next Celebration</h2>
        <p>Planning something special?</p>
        <p>Whether you already have a complete idea or simply know that you want something beautiful, our team can help you turn your vision into reality.</p>
        <p><strong>Tell us about your event, and let’s create a moment worth remembering.</strong></p>
        <button type="button" className="sws-cta" onClick={onQuote}>Request a Quote</button>
      </section>

      <address className="sws-about-contact">
        <strong>SWS Event Management</strong>
        <span>Trincomalee office: {SWS_BUSINESS.trincomalee.full}</span>
        <span>Colombo office: {SWS_BUSINESS.colombo.full}</span>
        <a href={getTelLink(COMPANY_INFO.primaryPhone)}>Phone: 075 092 8078</a>
        <a href={pageHref('home')}>Website: sws-events.vercel.app</a>
        <strong>SWS Event Management — by MAHDEV Pvt Ltd</strong>
      </address>
    </article>
  </ListingLayout>
);

/** Contact: phone, email, WhatsApp, both offices and opening hours. */
export const ContactPage: React.FC<{ onQuote: () => void }> = ({ onQuote }) => {
  const items = [
    { icon: Phone, title: 'Phone', lines: [{ label: COMPANY_INFO.primaryPhone, href: getTelLink(COMPANY_INFO.primaryPhone) }] },
    { icon: Mail, title: 'Email', lines: [{ label: COMPANY_INFO.email, href: getMailtoLink() }] },
    { icon: MessageCircle, title: 'WhatsApp', lines: [{ label: 'Chat with SWS', href: getDivisionWhatsAppUrl('sws'), external: true }] },
    { icon: MapPin, title: 'Trincomalee Office', lines: [{ label: SWS_BUSINESS.trincomalee.full, href: SWS_BUSINESS.trincomalee.mapsUrl, external: true }] },
    { icon: MapPin, title: 'Colombo Office', lines: [{ label: SWS_BUSINESS.colombo.full, href: SWS_BUSINESS.colombo.mapsUrl, external: true }] },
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
