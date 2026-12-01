import React from 'react';
import { COMPANY_INFO, getMailtoLink, getTelLink } from '../../config/company';
import { DivisionSocialLinks } from '../../components/common/DivisionSocialLinks';
import { siteIdentity, legalPages } from './site';
import { otherSites, sectionLinks } from './navLinks';
import { scrollToSection } from './hooks';

/** Multi-column footer: brand, sections, sister sites, legal and contact. */
export const ITFooter: React.FC<{ onNavigate: (route: string) => void }> = ({ onNavigate }) => (
  <footer className="itx-footer">
    <div className="itx-wrap itx-footer-grid">
      <div>
        <span className="itx-brand"><img src={siteIdentity.logoPath} alt="" width={40} height={40} /><span>{siteIdentity.name}</span></span>
        <p className="itx-footer-note">{siteIdentity.description}</p>
        <DivisionSocialLinks divisionId="it" brandName="Mahdev IT" navClassName="mt-4 flex flex-wrap gap-3" linkClassName="text-slate-300 hover:text-white" />
      </div>
      <nav aria-label="Sections">
        <h2>Explore</h2>
        <ul>{sectionLinks.map((link) => <li key={link.id}><button type="button" onClick={() => scrollToSection(link.id)}>{link.label}</button></li>)}</ul>
      </nav>
      <nav aria-label="Mahdev sites">
        <h2>Mahdev sites</h2>
        <ul>{otherSites.map((site) => <li key={site.id}><a href={site.href}>{site.name}</a></li>)}</ul>
      </nav>
      <div>
        <h2>Contact</h2>
        <ul>
          <li><a href={getMailtoLink(COMPANY_INFO.email)}>{COMPANY_INFO.email}</a></li>
          <li><a href={getTelLink(COMPANY_INFO.primaryPhone)}>{COMPANY_INFO.primaryPhone}</a></li>
          <li><button type="button" onClick={() => onNavigate(legalPages.privacy.path)}>Privacy Policy</button></li>
          <li><button type="button" onClick={() => onNavigate(legalPages.terms.path)}>Terms and Conditions</button></li>
        </ul>
      </div>
    </div>
    <div className="itx-wrap itx-footer-base">{legalPages.copyright}</div>
  </footer>
);
