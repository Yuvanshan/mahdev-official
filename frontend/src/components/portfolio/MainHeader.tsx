import React, { useEffect, useRef, useState } from 'react';
import { Menu, Moon, Phone, Sun, User, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';
import { scrollToSection, useActiveSection, useScrolled } from './useMainSite';

interface MainHeaderProps {
  onNavigate: (route: string) => void;
}

// Section links scroll in place; Contact leaves for its own page.
const SECTIONS = [
  { id: '', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'divisions', label: 'Divisions' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'journey', label: 'Journey' },
] as const;
const SECTION_IDS = SECTIONS.map((s) => s.id).filter(Boolean);

// Fixed, translucent header in the reference's style; shrinks and gains a shadow after 20px of scroll.
export const MainHeader: React.FC<MainHeaderProps> = ({ onNavigate }) => {
  const scrolled = useScrolled(20);
  const active = useActiveSection(SECTION_IDS);
  const { isAuthenticated } = useAuth();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // The global announcement bar sits above the page; keep the fixed header below it while it is on screen.
  useEffect(() => {
    const place = () => {
      const bar = document.querySelector('.public-announcement-bar');
      const bottom = bar ? Math.max(0, bar.getBoundingClientRect().bottom) : 0;
      if (headerRef.current) headerRef.current.style.top = `${bottom}px`;
    };
    place();
    window.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place);
      window.removeEventListener('resize', place);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    scrollToSection(id);
  };
  const leave = (route: string) => {
    setOpen(false);
    onNavigate(route);
  };

  return (
    <header ref={headerRef} className={`mw-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="mw-c">
        <nav className="mw-nav" aria-label="Primary">
          <a href="/" className="mw-logo" onClick={(e) => { e.preventDefault(); go(''); }} aria-label="Mahdev home">
            <span className="mw-logo__mark" aria-hidden="true">M</span>
            <span className="mw-logo__text">
              <span className="mw-logo__name">Mahdev</span>
              <span className="mw-logo__tag">Pvt Ltd · Sri Lanka</span>
            </span>
          </a>

          <div className="mw-links">
            {SECTIONS.map((s) => (
              <a
                key={s.label}
                href={s.id ? `#${s.id}` : '/'}
                className="mw-link"
                aria-current={active === s.id ? 'true' : undefined}
                onClick={(e) => { e.preventDefault(); go(s.id); }}
              >
                {s.label}
              </a>
            ))}
            <a href="/contact" className="mw-link" onClick={(e) => { e.preventDefault(); leave('/contact'); }}>Contact</a>
          </div>

          <div className="mw-actions">
            <div className="mw-lang"><LanguageSwitcher /></div>
            <button
              type="button"
              className="mw-iconbtn"
              onClick={toggle}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={theme === 'dark'}
            >
              {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            </button>
            <a
              href={isAuthenticated ? '/account' : '/login'}
              className="mw-iconbtn"
              aria-label={isAuthenticated ? 'My account' : 'Sign in'}
              onClick={(e) => { e.preventDefault(); leave(isAuthenticated ? '/account' : '/login'); }}
            >
              <User aria-hidden="true" />
            </a>
            <a href="/contact" className="mw-btn mw-btn--primary mw-btn--sm mw-actions__quote" onClick={(e) => { e.preventDefault(); leave('/contact'); }}>
              <Phone aria-hidden="true" /> Contact us
            </a>
            <button
              type="button"
              className="mw-iconbtn mw-menu-btn"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mw-panel"
            >
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </nav>
      </div>

      <div id="mw-panel" className={`mw-panel ${open ? 'is-open' : ''}`}>
        <div className="mw-c mw-panel__inner">
          {SECTIONS.map((s) => (
            <button key={s.label} type="button" className="mw-panel__link" aria-current={active === s.id ? 'true' : undefined} onClick={() => go(s.id)}>
              {s.label}
            </button>
          ))}
          <button type="button" className="mw-panel__link" onClick={() => leave('/contact')}>Contact</button>
          <LanguageSwitcher variant="segmented" />
          <button type="button" className="mw-btn mw-btn--primary" onClick={() => leave('/contact')}>
            <Phone aria-hidden="true" /> Contact us
          </button>
        </div>
      </div>
    </header>
  );
};
