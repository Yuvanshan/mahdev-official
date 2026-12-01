import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { DIVISION_SITE_BRANDING, DIVISION_SITE_IDS, getDivisionSiteHref } from '../../config/divisionSites';
import { COMPANY_INFO, OFFICE_LIST, getMailtoLink, getMapSearchUrl, getTelLink } from '../../config/company';
import { useDivisionContent } from '../../hooks/useDivisionContent';
import { pageHref } from './hooks';
import { legalPages, siteIdentity } from './site';
import { DivisionSocialLinks } from '../../components/common/DivisionSocialLinks';

/** Plain left-click on a legal link goes through the app router; modified clicks keep native behaviour. */
const routeClick = (onNavigate: (route: string) => void, path: string) => (event: React.MouseEvent) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  onNavigate(path);
};

/** Tagline from the admin-edited division record. */
const Tagline: React.FC = () => <p>{useDivisionContent('u1').tagline}</p>;

export const Footer: React.FC<{ serviceNames: string[]; onNavigate: (route: string) => void }> = ({ serviceNames, onNavigate }) => (
  <footer className="u1-footer">
    <div className="u1-bleed u1-footer__inner">
      <div className="u1-footer__grid">
        <div className="u1-footer__brand">
          <a href={pageHref('home')} className="u1-logo" aria-label={`${siteIdentity.name} home`}>
            <img src={siteIdentity.logoPath} alt="" height={44} />
          </a>
          <Tagline />
          <DivisionSocialLinks divisionId="u1" brandName="Studio U1" navClassName="u1-social" linkClassName="" />
        </div>

        <nav aria-label="Services">
          <h2>Our Services</h2>
          <ul>
            {serviceNames.slice(0, 8).map((name) => (
              <li key={name}><a href={pageHref('services')}>{name}</a></li>
            ))}
            {serviceNames.length === 0 && <li><a href={pageHref('services')}>Services</a></li>}
          </ul>
        </nav>

        <div>
          <h2>Studio Location</h2>
          <address className="u1-loc">
            {OFFICE_LIST.map((office) => (
              <div key={office.id}>
                <MapPin aria-hidden="true" />
                <a href={getMapSearchUrl(office.address)} target="_blank" rel="noopener noreferrer">{office.name}: {office.address}</a>
              </div>
            ))}
            <div><Phone aria-hidden="true" /><a href={getTelLink(COMPANY_INFO.primaryPhone)}>{COMPANY_INFO.primaryPhone}</a></div>
            <div><Mail aria-hidden="true" /><a href={getMailtoLink()}>{COMPANY_INFO.email}</a></div>
          </address>
        </div>

        <div>
          <h2>Our Sites</h2>
          <ul>
            {DIVISION_SITE_IDS.filter((id) => id !== 'u1').map((id) => (
              <li key={id}><a href={getDivisionSiteHref(id)}>{DIVISION_SITE_BRANDING[id].name}</a></li>
            ))}
            <li><a href={pageHref('contact')}>Contact</a></li>
          </ul>
        </div>
      </div>
      <div className="u1-footer__bottom">
        <div className="u1-footer__links">
          <a href={legalPages.privacy.path} onClick={routeClick(onNavigate, legalPages.privacy.path)}>Privacy Policy</a>
          <a href={legalPages.terms.path} onClick={routeClick(onNavigate, legalPages.terms.path)}>Terms and Conditions</a>
          <a href={pageHref('about')}>About</a>
        </div>
        <span>{legalPages.copyright}</span>
      </div>
    </div>
  </footer>
);
