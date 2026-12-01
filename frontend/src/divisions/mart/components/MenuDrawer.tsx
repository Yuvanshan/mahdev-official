import React from 'react';
import { ExternalLink, Heart, LogIn, ShoppingBag, User, X } from 'lucide-react';
import { MartCategory } from '../../../data/martData';
import { useDialogFocus } from '../../../hooks/useDialogFocus';
import { SITE_LINKS } from '../siteLinks';
import { legalPages } from '../site';
import { useMartNav } from '../MartNavContext';
import { EMPTY_QUERY } from '../route';

interface MenuDrawerProps {
  open: boolean;
  onClose: () => void;
  categories: MartCategory[];
  account: { href: string; label: string; signedIn: boolean };
}

/** Mobile slide-in menu. */
export const MenuDrawer: React.FC<MenuDrawerProps> = ({ open, onClose, categories, account }) => {
  const { go, navigateApp } = useMartNav();
  const ref = useDialogFocus<HTMLDivElement>(open, onClose);
  if (!open) return null;

  const run = (action: () => void) => () => { onClose(); action(); };

  return (
    <>
      <div className="mx-drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <div id="mx-mobile-menu" className="mx-drawer" ref={ref} role="dialog" aria-modal="true" aria-label="Menu" tabIndex={-1}>
        <div className="mx-drawer-head">
          <span>Menu</span>
          <button type="button" onClick={onClose} aria-label="Close menu"><X aria-hidden="true" /></button>
        </div>
        <button type="button" className="mx-drawer-item" onClick={run(() => navigateApp(account.href))}>
          {account.signedIn ? <User size={18} aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />}{account.label}
        </button>
        <button type="button" className="mx-drawer-item" onClick={run(() => navigateApp('/account/orders?division=mart'))}>
          <ShoppingBag size={18} aria-hidden="true" />My Orders
        </button>
        <button type="button" className="mx-drawer-item" onClick={run(() => go({ view: 'wishlist' }))}>
          <Heart size={18} aria-hidden="true" />Wishlist
        </button>
        {categories.length > 0 && <div className="mx-drawer-label">Categories</div>}
        {categories.map((category) => (
          <button key={category.id} type="button" className="mx-drawer-item" onClick={run(() => go({ view: 'list', query: { ...EMPTY_QUERY, category: category.id } }))}>
            {category.name}
          </button>
        ))}
        <div className="mx-drawer-label">Our sites</div>
        {SITE_LINKS.map((site) => <a key={site.id} href={site.href}><ExternalLink size={16} aria-hidden="true" />{site.label}</a>)}
        <div className="mx-drawer-label">Policies</div>
        <button type="button" className="mx-drawer-item" onClick={run(() => navigateApp(legalPages.privacy.path))}>Privacy Policy</button>
        <button type="button" className="mx-drawer-item" onClick={run(() => navigateApp(legalPages.terms.path))}>Terms and Conditions</button>
      </div>
    </>
  );
};
