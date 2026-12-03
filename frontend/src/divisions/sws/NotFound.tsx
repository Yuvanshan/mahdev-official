import React from 'react';
import { SEOHead } from '../../components/layout/SEOHead';
import { COMPANY_INFO, getTelLink } from '../../config/company';
import { getDivisionWhatsAppUrl } from '../../utils/whatsapp';
import { PAGE_LABELS, pageHref } from './nav';
import './sws.css';

/** 404 for the standalone SWS site: SWS branding and links only, never group (Mahdev) content. */
export const SWSNotFound: React.FC = () => (
  <div className="sws2 sws-site">
    <SEOHead
      title="Page not found | SWS Event Management"
      description="This page could not be found. Visit SWS Event Management for wedding, birthday and event decoration in Trincomalee and Colombo."
      noIndex={true}
    />
    <section className="sws-container sws-prose" style={{ padding: '9rem 1rem 6rem', textAlign: 'center', display: 'grid', gap: '1.25rem', justifyItems: 'center' }}>
      <h1 style={{ fontSize: 'clamp(2rem, 6vw, 3.25rem)', lineHeight: 1.15, margin: 0 }}>Page not found</h1>
      <p style={{ margin: 0, maxWidth: '36rem' }}>The page you are looking for does not exist or may have moved. Try one of these instead.</p>
      <p style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center', margin: 0 }}>
        <a className="sws-cta" href={pageHref('home')}>Go to home page</a>
        <a className="sws-cta" href={pageHref('services')}>{PAGE_LABELS.services}</a>
        <a className="sws-cta" href={pageHref('gallery')}>{PAGE_LABELS.gallery}</a>
        <a className="sws-cta" href={pageHref('contact')}>{PAGE_LABELS.contact}</a>
      </p>
      <p style={{ margin: 0 }}>
        Need help? Call <a href={getTelLink(COMPANY_INFO.primaryPhone)}>{COMPANY_INFO.primaryPhone}</a> or{' '}
        <a href={getDivisionWhatsAppUrl('sws', 'I would like to enquire about your event decoration services.')} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a>.
      </p>
    </section>
  </div>
);
