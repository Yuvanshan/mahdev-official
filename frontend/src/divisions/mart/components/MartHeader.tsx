import React, { useState } from 'react';
import { ExternalLink, FileText, Heart, LogOut, Menu, Search, ShieldCheck, ShoppingBag, ShoppingCart, User } from 'lucide-react';
import { MartCategory } from '../../../data/martData';
import { useCart } from '../../../context/CartContext';
import { useWishlist } from '../../../context/WishlistContext';
import { useAuth } from '../../../context/AuthContext';
import { SITE_LINKS } from '../siteLinks';
import { legalPages, siteIdentity } from '../site';
import { useMartNav } from '../MartNavContext';
import { EMPTY_QUERY } from '../route';
import { HeaderMenu } from './HeaderMenu';
import { MenuDrawer } from './MenuDrawer';

interface MartHeaderProps {
  categories: MartCategory[];
}

export const MartHeader: React.FC<MartHeaderProps> = ({ categories }) => {
  const { route, go, hrefFor, navigateApp, notify } = useMartNav();
  const { totalQuantity } = useCart();
  const { wishlistItems } = useWishlist();
  const { isAuthenticated, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const searchText = route.view === 'list' ? route.query.q : '';
  const account = isAuthenticated
    ? { href: '/account', label: 'Account', signedIn: true }
    : { href: `/login?redirect=${encodeURIComponent(`${window.location.pathname}${window.location.search}`)}`, label: 'Login', signedIn: false };
  const firstName = (user?.fullName ?? '').trim().split(/\s+/)[0] || 'Account';

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get('q') ?? '').trim().slice(0, 100);
    go({ view: 'list', query: { ...EMPTY_QUERY, q } });
  };

  const homeClick = (event: React.MouseEvent) => { event.preventDefault(); go({ view: 'home' }); };
  const wishlistLink = hrefFor({ view: 'wishlist' });
  const cartLink = hrefFor({ view: 'cart' });
  const ordersLink = '/account/orders?division=mart';
  const wishCount = <span className="mx-dd-count">{wishlistItems.length}</span>;

  const signOut = async () => {
    await logout();
    notify('Logout Successfully');
  };

  return (
    <header className="mx-header">
      <div className="mx-header-inner">
        <div className="mx-hl">
          <button
            type="button"
            className="mx-menu-btn"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mx-mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu aria-hidden="true" />
          </button>
          <a className="mx-logo" href={hrefFor({ view: 'home' })} onClick={homeClick} aria-label={`${siteIdentity.name} home`}>
            <img src={siteIdentity.logoPath} alt="" width={28} height={28} />
            <span className="mx-logo-text">{siteIdentity.shortName}<small>{siteIdentity.name}</small></span>
          </a>

          <form className="mx-search" role="search" onSubmit={submitSearch}>
            <label className="mx-sr" htmlFor="mx-search-input">Search products</label>
            {/* Keyed so the box follows the URL (back button, cleared filters). */}
            <input key={searchText} id="mx-search-input" name="q" type="search" defaultValue={searchText} maxLength={100} placeholder="Search for products, brands and more" autoComplete="off" />
            <button type="submit" aria-label="Search"><Search size={24} aria-hidden="true" /></button>
          </form>
        </div>

        <nav className="mx-nav" aria-label="Account and cart">
          <a
            className="mx-mobile-login"
            href={account.href}
            onClick={(event) => { event.preventDefault(); navigateApp(account.href); }}
            aria-label={account.label}
            title={account.label}
          >
            <User size={20} aria-hidden="true" />
          </a>
          {isAuthenticated ? (
            <HeaderMenu label={firstName} className="mx-hide-sm">
              {(close) => (
                <>
                  <a className="mx-dd-item" href={account.href} onClick={(e) => { e.preventDefault(); close(); navigateApp(account.href); }}>
                    <User size={18} aria-hidden="true" />My Account
                  </a>
                  <a className="mx-dd-item" href={ordersLink} onClick={(e) => { e.preventDefault(); close(); navigateApp(ordersLink); }}>
                    <ShoppingBag size={18} aria-hidden="true" />My Orders
                  </a>
                  <a className="mx-dd-item" href={wishlistLink} onClick={(e) => { e.preventDefault(); close(); go({ view: 'wishlist' }); }}>
                    <Heart size={18} aria-hidden="true" />Wishlist{wishCount}
                  </a>
                  <a className="mx-dd-item" href={cartLink} onClick={(e) => { e.preventDefault(); close(); go({ view: 'cart' }); }}>
                    <ShoppingCart size={18} aria-hidden="true" />Cart
                  </a>
                  <button type="button" className="mx-dd-item" onClick={() => { close(); void signOut(); }}>
                    <LogOut size={18} aria-hidden="true" />Logout
                  </button>
                </>
              )}
            </HeaderMenu>
          ) : (
            <a className="mx-login mx-hide-sm" href={account.href} onClick={(e) => { e.preventDefault(); navigateApp(account.href); }}>Login</a>
          )}

          <HeaderMenu label="More" className="mx-hide-sm">
            {(close) => (
              <>
                <a className="mx-dd-item" href={wishlistLink} onClick={(e) => { e.preventDefault(); close(); go({ view: 'wishlist' }); }}>
                  <Heart size={18} aria-hidden="true" />Wishlist{wishCount}
                </a>
                <a className="mx-dd-item" href={ordersLink} onClick={(e) => { e.preventDefault(); close(); navigateApp(ordersLink); }}>
                  <ShoppingBag size={18} aria-hidden="true" />My Orders
                </a>
                {SITE_LINKS.map((site) => (
                  <a key={site.id} className="mx-dd-item" href={site.href}><ExternalLink size={18} aria-hidden="true" />{site.label}</a>
                ))}
                <a className="mx-dd-item" href={legalPages.privacy.path} onClick={(e) => { e.preventDefault(); close(); navigateApp(legalPages.privacy.path); }}>
                  <ShieldCheck size={18} aria-hidden="true" />Privacy Policy
                </a>
                <a className="mx-dd-item" href={legalPages.terms.path} onClick={(e) => { e.preventDefault(); close(); navigateApp(legalPages.terms.path); }}>
                  <FileText size={18} aria-hidden="true" />Terms and Conditions
                </a>
              </>
            )}
          </HeaderMenu>

          <a
            className="mx-cart-link"
            href={cartLink}
            onClick={(e) => { e.preventDefault(); go({ view: 'cart' }); }}
            aria-label={`Cart, ${totalQuantity} ${totalQuantity === 1 ? 'item' : 'items'}`}
            title="Cart"
          >
            <ShoppingCart size={24} aria-hidden="true" />
            {totalQuantity > 0 && <span className="mx-badge" aria-hidden="true">{totalQuantity}</span>}
            <span className="mx-cart-label">Cart</span>
          </a>
        </nav>
      </div>
      <MenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} categories={categories} account={account} />
    </header>
  );
};
