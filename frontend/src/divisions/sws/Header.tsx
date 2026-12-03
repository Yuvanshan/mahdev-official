import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarCheck, ChevronDown, Menu, ShoppingBag, X } from 'lucide-react';
import type { SWSGalleryItem, SWSService } from '../../data/swsData';
import { useCart } from '../../context/CartContext';
import { DivisionAccountLink } from '../../components/common/DivisionAccountLink';
import { useDrawerLock } from './hooks';
import { NAV_PAGES, PAGE_LABELS, pageHref, swsGalleryCategoryHref, type SwsPage } from './nav';
import { siteIdentity } from './site';

interface HeaderProps {
  page: SwsPage | null;
  services: SWSService[];
  galleryItems: SWSGalleryItem[];
  onOpenService: (service: SWSService) => void;
  onBookNow: () => void;
}

const MENU_SERVICE_COUNT = 8;
const BOOKINGS_HREF = '/account/bookings?division=sws';

/** Floating white pill header: logo, centred nav with hover dropdowns and account/cart actions. */
export const Header: React.FC<HeaderProps> = ({ page, services, galleryItems, onOpenService, onBookNow }) => {
  const { totalQuantity, openCart } = useCart();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const closeDrawer = useCallback((restoreFocus = true) => {
    setDrawerOpen(false);
    if (restoreFocus) window.requestAnimationFrame(() => menuButtonRef.current?.focus());
  }, []);
  useDrawerLock(drawerOpen, closeDrawer);

  const menuServices = services.slice(0, MENU_SERVICE_COUNT);
  const menuCategories = useMemo(
    () => Array.from(new Set(galleryItems.map((item) => item.category))),
    [galleryItems],
  );
  const openService = (service: SWSService) => {
    closeDrawer(false);
    onOpenService(service);
  };
  const current = (target: SwsPage): 'page' | undefined => (page === target ? 'page' : undefined);

  useEffect(() => {
    if (!drawerOpen) return;
    const drawer = drawerRef.current;
    if (!drawer) return;
    const getFocusable = () => Array.from(
      drawer.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden');
    getFocusable()[0]?.focus();
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', trapFocus);
    return () => document.removeEventListener('keydown', trapFocus);
  }, [drawerOpen]);

  return (
    <>
      <header className="sws-header">
        <div className="sws-header__pill">
          <a className="sws-logo" href={pageHref('home')} aria-label={siteIdentity.name}>
            <img src={siteIdentity.logoPath} alt="" width={60} height={60} />
            <span>{siteIdentity.name}</span>
          </a>

          <nav className="sws-nav" aria-label="Primary">
            <ul>
              {NAV_PAGES.map((target) => {
                const hasDropdown = target === 'services'
                  ? menuServices.length > 0
                  : target === 'gallery' && menuCategories.length > 0;
                return (
                  <li key={target} className={hasDropdown ? 'sws-dropdown' : undefined}>
                    <a href={pageHref(target)} aria-current={current(target)}>
                      <span>{PAGE_LABELS[target]}</span>
                      {hasDropdown && <ChevronDown aria-hidden="true" />}
                    </a>
                    {target === 'services' && menuServices.length > 0 && (
                      <ul>
                        {menuServices.map((service) => (
                          <li key={service.id}>
                            <button type="button" onClick={() => openService(service)}>{service.name}</button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {target === 'gallery' && menuCategories.length > 0 && (
                      <ul>
                        {menuCategories.map((category) => (
                          <li key={category}>
                            <a href={swsGalleryCategoryHref(category)}>{category}</a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="sws-header__actions">
            <button type="button" className="sws-nav__book" onClick={onBookNow}>Book Now</button>
            <DivisionAccountLink className="sws-iconbtn sws-account" />
            <a className="sws-iconbtn sws-bookings-icon" href={BOOKINGS_HREF} aria-label="Bookings" title="Bookings">
              <CalendarCheck aria-hidden="true" />
            </a>
            <button type="button" className="sws-iconbtn sws-cart-icon" onClick={openCart} aria-label={`Open cart, ${totalQuantity} items`}>
              <ShoppingBag aria-hidden="true" />
              {totalQuantity > 0 && <span className="sws-iconbtn__count">{totalQuantity}</span>}
            </button>
            <button
              type="button"
              ref={menuButtonRef}
              className="sws-iconbtn sws-burger"
              onClick={() => setDrawerOpen((open) => !open)}
              aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={drawerOpen}
              aria-controls="sws-drawer"
            >
              <Menu aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div className={`sws-overlay ${drawerOpen ? 'is-open' : ''}`} onClick={() => closeDrawer()} aria-hidden="true" />
      <aside
        ref={drawerRef}
        id="sws-drawer"
        className={`sws-drawer ${drawerOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal={drawerOpen}
        aria-hidden={!drawerOpen}
        aria-label="Menu"
      >
        <div className="sws-drawer__head">
          <div className="sws-drawer__brand">
            <img src={siteIdentity.logoPath} alt="" width={40} height={40} />
            <span>{siteIdentity.name}</span>
          </div>
          <button type="button" className="sws-iconbtn" onClick={() => closeDrawer()} aria-label="Close menu"><X aria-hidden="true" /></button>
        </div>
        <nav className="sws-drawer__body" aria-label="Mobile">
          {NAV_PAGES.map((target) => (
            <React.Fragment key={target}>
              {target === 'gallery' && menuCategories.length > 0 ? (
                <DrawerGroup id="gallery" label={PAGE_LABELS.gallery} open={openGroup === 'gallery'} onToggle={setOpenGroup}>
                  <a href={pageHref('gallery')} aria-current={current('gallery')} onClick={() => closeDrawer(false)}>All Gallery</a>
                  {menuCategories.map((category) => (
                    <a key={category} href={swsGalleryCategoryHref(category)} onClick={() => closeDrawer(false)}>{category}</a>
                  ))}
                </DrawerGroup>
              ) : (
                <a className="sws-drawer__link" href={pageHref(target)} aria-current={current(target)} onClick={() => closeDrawer(false)}>
                  {PAGE_LABELS[target]}
                </a>
              )}
            </React.Fragment>
          ))}
          <button type="button" className="sws-drawer__link sws-drawer__book" onClick={() => { closeDrawer(false); onBookNow(); }}>
            Book Now
          </button>
          <a className="sws-drawer__link sws-drawer__bookings" href={BOOKINGS_HREF} onClick={() => closeDrawer(false)}>
            <CalendarCheck aria-hidden="true" />
            <span>Bookings</span>
          </a>
          {menuServices.length > 0 && (
            <DrawerGroup id="services" label="Our services" open={openGroup === 'services'} onToggle={setOpenGroup}>
              {menuServices.map((service) => (
                <button key={service.id} type="button" onClick={() => openService(service)}>{service.name}</button>
              ))}
            </DrawerGroup>
          )}
        </nav>
        <div className="sws-drawer__foot">
          <DivisionAccountLink className="sws-drawer__account" />
        </div>
      </aside>
    </>
  );
};

interface DrawerGroupProps {
  id: string;
  label: string;
  open: boolean;
  onToggle: (id: string | null) => void;
  children: React.ReactNode;
}

/** A collapsible group in the mobile drawer. */
const DrawerGroup: React.FC<DrawerGroupProps> = ({ id, label, open, onToggle, children }) => (
  <div className="sws-group">
    <button type="button" className="sws-group__btn" aria-expanded={open} onClick={() => onToggle(open ? null : id)}>
      <span>{label}</span>
      <i className="sws-chevron" aria-hidden="true" />
    </button>
    {open && <div className="sws-group__items">{children}</div>}
  </div>
);
