import React from 'react';
import { COMPANY_INFO, getMailtoLink, getTelLink } from '../../config/company';
import { SWS_BUSINESS } from '../../data/swsLocalSeo';
import { getDivisionWhatsAppUrl } from '../../utils/whatsapp';
import { DivisionSocialLinks } from '../../components/common/DivisionSocialLinks';
import { useSwsServices } from './data';
import { NAV_PAGES, PAGE_LABELS, pageHref, swsSiteHref } from './nav';
import { legalPages, siteIdentity } from './site';

const TOP_SERVICE_COUNT = 5;
/** Cream footer: about (5 cols), links (2), top services (2), contact (3), then the copyright strip. */
export const Footer: React.FC = () => {
  const services = useSwsServices().slice(0, TOP_SERVICE_COUNT);

  return (
    <footer className="sws-footer">
      <div className="sws-container sws-footer__top">
        <div className="sws-footer__about">
          <a className="sws-footer__logo" href={pageHref('home')}>
            <img src={siteIdentity.logoPath} alt="" width={40} height={40} />
            <span>{siteIdentity.name}</span>
          </a>
          <p>{siteIdentity.description}</p>
          <p className="sws-footer__parent">A division of MAHDEV (Pvt) Ltd.</p>
          <DivisionSocialLinks
            divisionId="sws"
            brandName="SWS Event Management"
            fallbackSocials={{
              facebook: 'https://www.facebook.com/SWSEventsManagement/',
              instagram: 'https://www.instagram.com/sws_event_management/',
              youtube: 'https://www.youtube.com/@sws_event_management',
              tiktok: 'https://www.tiktok.com/@sws_event_management',
            }}
            navClassName="sws-footer__social"
            linkClassName=""
          />
        </div>

        <div className="sws-footer__links">
          <h2>Useful Links</h2>
          <ul>
            {NAV_PAGES.map((page) => <li key={page}><a href={pageHref(page)}>{PAGE_LABELS[page]}</a></li>)}
            <li><a href={pageHref('rentals')}>Event Rentals</a></li>
          </ul>
        </div>

        <div className="sws-footer__links">
          <h2>Our Top Services</h2>
          <ul>
            {services.map((service) => (
              <li key={service.id}>
                <a href={service.pagePath ? swsSiteHref(service.pagePath) : `${pageHref('services')}?search=${encodeURIComponent(service.name)}`}>
                  {service.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="sws-footer__contact">
          <h2>Contact Us</h2>
          <p><strong>Trincomalee:</strong> {SWS_BUSINESS.trincomalee.full}</p>
          <p><strong>Colombo:</strong> {SWS_BUSINESS.colombo.full}</p>
          <p><strong>Phone:</strong> <a href={getTelLink(COMPANY_INFO.primaryPhone)}>{COMPANY_INFO.primaryPhone}</a></p>
          <p><strong>WhatsApp:</strong> <a href={getDivisionWhatsAppUrl('sws', 'I would like to enquire about your event decoration services.')} target="_blank" rel="noopener noreferrer">Chat with SWS Event Management</a></p>
          <p><strong>Email:</strong> <a href={getMailtoLink()}>{COMPANY_INFO.email}</a></p>
        </div>
      </div>

      <div className="sws-container sws-footer__copy">
        <p>{legalPages.copyright}</p>
        <nav aria-label="Legal">
          <a href={swsSiteHref(legalPages.privacy.path)}>Privacy Policy</a>
          <a href={swsSiteHref(legalPages.terms.path)}>Terms &amp; Conditions</a>
        </nav>
      </div>
    </footer>
  );
};
