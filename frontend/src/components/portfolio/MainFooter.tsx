import React from 'react';
import { ArrowUpRight, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { COMPANY_INFO, getMailtoLink, getTelLink } from '../../config/company';
import { DIVISION_LIST } from '../../config/divisions';
import { getDivisionSiteHref } from '../../config/divisionSites';
import { useFirestoreDataContext } from '../../context/FirestoreDataContext';
import { scrollToSection } from './useMainSite';

interface MainFooterProps {
  onNavigate: (route: string) => void;
}

const SOCIALS = [
  { key: 'facebook', label: 'Facebook', Icon: Facebook },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
] as const;

// Four-column dark footer in the reference's layout, filled from the company settings.
export const MainFooter: React.FC<MainFooterProps> = ({ onNavigate }) => {
  const { companySettings } = useFirestoreDataContext();
  const email = companySettings?.email || COMPANY_INFO.email;
  const phone = companySettings?.primaryPhone || COMPANY_INFO.primaryPhone;
  const address = COMPANY_INFO.offices.colombo.fullAddress;
  const socials = SOCIALS.filter((s) => COMPANY_INFO.socials[s.key]);

  return (
    <footer className="mw-footer">
      <div className="mw-c mw-footer__grid">
        <div>
          <a href="/" className="mw-logo" onClick={(e) => { e.preventDefault(); scrollToSection(''); }}>
            <span className="mw-logo__mark" aria-hidden="true">M</span>
            <span className="mw-logo__text"><span className="mw-logo__name">Mahdev</span></span>
          </a>
          <p className="mw-footer__about">{COMPANY_INFO.tagline.split('|').map((part) => part.trim()).join(', ')}</p>
          {socials.length > 0 && (
            <div className="mw-socials">
              {socials.map(({ key, label, Icon }) => (
                <a key={key} href={COMPANY_INFO.socials[key]} target="_blank" rel="noopener noreferrer" aria-label={label}>
                  <Icon aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>

        <nav aria-label="Quick links">
          <h4 className="mw-footer__h">Quick links</h4>
          <ul className="mw-footer__list">
            {[['About', 'about'], ['Divisions', 'divisions'], ['Portfolio', 'portfolio'], ['Journey', 'journey']].map(([label, id]) => (
              <li key={id}>
                <button type="button" onClick={() => scrollToSection(id)}>{label}<ArrowUpRight aria-hidden="true" /></button>
              </li>
            ))}
            <li><button type="button" onClick={() => onNavigate('/contact')}>Contact<ArrowUpRight aria-hidden="true" /></button></li>
          </ul>
        </nav>

        <nav aria-label="Divisions">
          <h4 className="mw-footer__h">Divisions</h4>
          <ul className="mw-footer__list">
            {DIVISION_LIST.map((d) => (
              <li key={d.id}><a href={getDivisionSiteHref(d.id)}>{d.name}</a></li>
            ))}
          </ul>
        </nav>

        <div>
          <h4 className="mw-footer__h">Contact us</h4>
          <ul className="mw-footer__contact">
            <li><MapPin aria-hidden="true" /><span>{address}</span></li>
            <li className="is-centered"><Phone aria-hidden="true" /><a href={getTelLink(phone)}>{phone}</a></li>
            <li className="is-centered"><Mail aria-hidden="true" /><a href={getMailtoLink(email)}>{email}</a></li>
          </ul>
        </div>
      </div>

      <div className="mw-footer__bar">
        <div className="mw-c">
          <p>© {new Date().getFullYear()} {COMPANY_INFO.legalName}. All rights reserved.</p>
          <div className="mw-footer__legal">
            <button type="button" onClick={() => onNavigate('/privacy-policy')}>Privacy Policy</button>
            <button type="button" onClick={() => onNavigate('/terms-and-conditions')}>Terms of Service</button>
          </div>
        </div>
      </div>
    </footer>
  );
};
