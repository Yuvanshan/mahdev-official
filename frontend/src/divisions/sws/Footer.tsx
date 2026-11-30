import React from 'react';
import { Facebook, Globe, Instagram, Linkedin, Youtube, type LucideIcon } from 'lucide-react';
import { COMPANY_INFO, SOCIAL_PROFILES, getMailtoLink, getTelLink } from '../../config/company';
import { useSwsServices } from './data';
import { NAV_PAGES, PAGE_LABELS, SISTER_SITES, pageHref } from './nav';
import { legalPages, siteIdentity } from './site';

const TOP_SERVICE_COUNT = 5;
const SOCIAL_ICONS: Record<string, LucideIcon> = { Facebook, Instagram, LinkedIn: Linkedin, YouTube: Youtube };

/** Cream footer: about (5 cols), links (2), top services (2), contact (3), then the copyright strip. */
export const Footer: React.FC = () => {
  const services = useSwsServices().slice(0, TOP_SERVICE_COUNT);
  const office = COMPANY_INFO.offices.trincomalee;

  return (
    <footer className="sws-footer">
      <div className="sws-container sws-footer__top">
        <div className="sws-footer__about">
          <a className="sws-footer__logo" href={pageHref('home')}>
            <img src={siteIdentity.logoPath} alt="" width={40} height={40} />
            <span>{siteIdentity.name}</span>
          </a>
          <p>{siteIdentity.description}</p>
          <nav className="sws-footer__social" aria-label="Social media">
            {SOCIAL_PROFILES.map(({ label, url }) => {
              const Icon = SOCIAL_ICONS[label] ?? Globe;
              return (
                <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`}>
                  <Icon aria-hidden="true" />
                </a>
              );
            })}
          </nav>
        </div>

        <div className="sws-footer__links">
          <h2>Useful Links</h2>
          <ul>
            {NAV_PAGES.map((page) => <li key={page}><a href={pageHref(page)}>{PAGE_LABELS[page]}</a></li>)}
            {SISTER_SITES.map((site) => <li key={site.href}><a href={site.href}>{site.label}</a></li>)}
          </ul>
        </div>

        <div className="sws-footer__links">
          <h2>Our Top Services</h2>
          <ul>
            {services.map((service) => <li key={service.id}><a href={pageHref('services')}>{service.name}</a></li>)}
          </ul>
        </div>

        <div className="sws-footer__contact">
          <h2>Contact Us</h2>
          <p>{office.address}</p>
          <p><strong>Phone:</strong> <a href={getTelLink(COMPANY_INFO.primaryPhone)}>{COMPANY_INFO.primaryPhone}</a></p>
          <p><strong>Email:</strong> <a href={getMailtoLink()}>{COMPANY_INFO.email}</a></p>
        </div>
      </div>

      <div className="sws-container sws-footer__copy">
        <p>{legalPages.copyright}</p>
        <nav aria-label="Legal">
          <a href={legalPages.privacy.path}>Privacy Policy</a>
          <a href={legalPages.terms.path}>Terms &amp; Conditions</a>
        </nav>
      </div>
    </footer>
  );
};
