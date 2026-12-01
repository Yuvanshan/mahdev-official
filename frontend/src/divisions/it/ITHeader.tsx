import React, { useRef, useState } from 'react';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { COMPANY_INFO, getMailtoLink, getTelLink } from '../../config/company';
import { siteIdentity } from './site';
import { useDialog, scrollToSection } from './hooks';
import { otherSites, sectionLinks } from './navLinks';
import { DivisionAccountLink } from '../../components/common/DivisionAccountLink';

interface ITHeaderProps {
  onNavigate: (route: string) => void;
}

/** Fixed glass header: brand, account and booking links, navigation and the glass menu. */
export const ITHeader: React.FC<ITHeaderProps> = ({ onNavigate }) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  useDialog(open, close, menuRef);

  const goTo = (id: string) => { close(); scrollToSection(id); };
  const goRoute = (path: string) => { close(); onNavigate(path); };

  return (
    <>
      <header className="itx-header">
        <a href="/" className="itx-brand" aria-label={`${siteIdentity.name} home`}>
          <img src={siteIdentity.logoPath} alt="" width={40} height={40} />
          <span>{siteIdentity.shortName}</span>
        </a>
        <nav className="itx-nav" aria-label="Primary">
          {sectionLinks.map((link) => (
            <button key={link.id} type="button" onClick={() => goTo(link.id)}>{link.label}</button>
          ))}
        </nav>
        <DivisionAccountLink className="itx-account" />
        <a className="itx-bookings" href="/account/bookings?division=it" aria-label="Bookings" title="Bookings">
          <CalendarDays aria-hidden="true" />
          <span>Bookings</span>
        </a>
        <button type="button" className={`itx-more ${open ? 'is-open' : ''}`} onClick={() => setOpen((v) => !v)} aria-haspopup="dialog" aria-expanded={open} aria-label={open ? 'Close menu' : 'More navigation options'}>
          <span className="itx-more-text">More</span>
          <svg className="itx-more-arrow" viewBox="0 0 30 12" aria-hidden="true"><path d="M0 6h28M23 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
          <span className="itx-bars" aria-hidden="true"><i /><i /><i /></span>
        </button>
      </header>

      {/* Always mounted so the 0.3s fade and the staggered link entrance can play both ways. */}
      <div ref={menuRef} className={`itx-menu ${open ? 'is-open' : ''}`} role="dialog" aria-modal="true" aria-label="Site menu" aria-hidden={!open} tabIndex={-1}>
        <div className="itx-menu-panel">
          <button type="button" className="itx-menu-close" onClick={close} aria-label="Close menu">&times;</button>
          <ul className="itx-menu-list">
            <li className="itx-menu-bookings" style={{ '--i': 1 } as React.CSSProperties}>
              <a href="/account/bookings?division=it"><CalendarDays aria-hidden="true" />Bookings</a>
            </li>
            {sectionLinks.map((link, i) => (
              <li key={link.id} style={{ '--i': i + 2 } as React.CSSProperties}><button type="button" onClick={() => goTo(link.id)}>{link.label}</button></li>
            ))}
            {otherSites.map((site, i) => (
              <li key={site.id} style={{ '--i': i + sectionLinks.length + 2 } as React.CSSProperties}>
                <a href={site.href}>{site.name}<ArrowUpRight aria-hidden="true" /></a>
              </li>
            ))}
          </ul>
          <div className="itx-menu-side">
            <h2>Just say hello</h2>
            <p>Ask us about a project and we will be happy to answer.</p>
            <a href={getMailtoLink(COMPANY_INFO.email)}>{COMPANY_INFO.email}</a>
            <a href={getTelLink(COMPANY_INFO.primaryPhone)}>{COMPANY_INFO.primaryPhone}</a>
            <div className="itx-menu-legal">
              <button type="button" onClick={() => goRoute(siteIdentity.privacyPath)}>Privacy Policy</button>
              <button type="button" onClick={() => goRoute(siteIdentity.termsPath)}>Terms and Conditions</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
