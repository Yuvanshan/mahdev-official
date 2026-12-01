import React, { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { DIVISION_SITE_BRANDING, DIVISION_SITE_IDS, getDivisionSiteHref } from '../../config/divisionSites';
import { DivisionAccountLink } from '../../components/common/DivisionAccountLink';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { pageHref, useEscape, useScrolled, type U1Page } from './hooks';
import { siteIdentity } from './site';
import { Pill } from './ui';

const NAV: ReadonlyArray<{ page: U1Page; label: string }> = [
  { page: 'home', label: 'Home' },
  { page: 'services', label: 'Services' },
  { page: 'gallery', label: 'Gallery' },
  { page: 'about', label: 'About' },
  { page: 'contact', label: 'Contact' },
];

/** The other Mahdev sites, linked through the shared host helper (shown in the mobile menu). */
const OTHER_SITES = DIVISION_SITE_IDS.filter((id) => id !== 'u1').map((id) => ({
  id,
  name: DIVISION_SITE_BRANDING[id].name,
  href: getDivisionSiteHref(id),
}));

/** Sticky header: 20px padding at rest, 12px with a blurred white bar once scrolled past 20px. */
export const Header: React.FC<{ page: U1Page; onBook: () => void }> = ({ page, onBook }) => {
  const scrolled = useScrolled(20);
  const [open, setOpen] = useState(false);
  useEscape(open, () => setOpen(false));

  // Shared lock: stays correct when the menu and another overlay overlap.
  useBodyScrollLock(open);

  return (
    <header className={`u1-header ${open ? 'is-open' : scrolled ? 'is-scrolled' : ''}`}>
      <div className="u1-bleed u1-header__bar">
        <a href={pageHref('home')} className="u1-logo" aria-label={`${siteIdentity.name} home`}>
          <img src={siteIdentity.logoPath} alt="" height={44} />
        </a>
        <nav className="u1-nav" aria-label="Primary">
          {NAV.map((item) => (
            <a key={item.page} href={pageHref(item.page)} aria-current={page === item.page ? 'page' : undefined}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="u1-header__cta">
          <DivisionAccountLink className="u1-account" />
          <a className="u1-header__bookings" href="/account/bookings?division=u1">My Bookings</a>
          <Pill label="Book a Session" size="sm" onClick={onBook} />
        </div>
        <div className="u1-header__mobile">
          <button type="button" className="u1-mini" onClick={onBook}>Book</button>
          <DivisionAccountLink className="u1-account u1-account--compact" />
          <button
            type="button"
            className="u1-burger"
            aria-expanded={open}
            aria-controls="u1-drawer"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
      <div id="u1-drawer" className="u1-drawer" hidden={!open}>
        <nav aria-label="Mobile">
          {NAV.map((item) => (
            <a key={item.page} href={pageHref(item.page)} aria-current={page === item.page ? 'page' : undefined} onClick={() => setOpen(false)}>
              <span>{item.label}</span>
              <ArrowRight aria-hidden="true" />
            </a>
          ))}
        </nav>
        <div className="u1-drawer__foot">
          <DivisionAccountLink className="u1-drawer__account" />
          <a className="u1-drawer__account" href="/account/bookings?division=u1" onClick={() => setOpen(false)}>
            My Studio Bookings
          </a>
          <button
            type="button"
            className="u1-drawer__book"
            onClick={() => {
              setOpen(false);
              onBook();
            }}
          >
            Book a Session
          </button>
          <div className="u1-drawer__sites">
            {OTHER_SITES.map((site) => (
              <a key={site.id} href={site.href}>{site.name}</a>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};
