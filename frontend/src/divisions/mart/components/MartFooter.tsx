import React from 'react';
import { Heart, MessageCircle, ShoppingBag, ShoppingCart } from 'lucide-react';
import { DivisionSocialLinks } from '../../../components/common/DivisionSocialLinks';
import { MartCategory } from '../../../data/martData';
import { useSiteSettings } from '../../../context/FirestoreDataContext';
import { getDivisionWhatsAppUrl } from '../../../utils/whatsapp';
import { SITE_LINKS } from '../siteLinks';
import { legalPages } from '../site';
import { useMartNav } from '../MartNavContext';
import { EMPTY_QUERY } from '../route';
import { siteIdentity } from '../site';

interface MartFooterProps {
  categories: MartCategory[];
}

// Same contact details the shared footer falls back to.
const FALLBACK_EMAIL = 'info.mahdev.lk@gmail.com';
const FALLBACK_PHONE = '075 092 8078';

export const MartFooter: React.FC<MartFooterProps> = ({ categories }) => {
  const { go, navigateApp } = useMartNav();
  const { companySettings } = useSiteSettings();
  const email = companySettings?.email || FALLBACK_EMAIL;
  const phone = companySettings?.primaryPhone || FALLBACK_PHONE;
  const colombo = companySettings?.offices?.colombo?.address || '41/22, Pickerings Road, Kotahena, Colombo 13, Sri Lanka';
  const trincomalee = companySettings?.offices?.trincomalee?.address || '95/15, Iluppaikkulam, Kanniya Road, Trincomalee, Sri Lanka';
  const whatsapp = getDivisionWhatsAppUrl('mart');

  const appLink = (path: string) => (event: React.MouseEvent) => { event.preventDefault(); navigateApp(path); };

  return (
    <>
      <footer className="mx-footer">
        <div className="mx-footer-brand" aria-label={`${siteIdentity.name} footer`}>
          <img src={siteIdentity.logoPath} alt="" />
          <span>{siteIdentity.name}</span>
          <p className="mx-footer-copyright">{legalPages.copyright}</p>
        </div>
        <div className="mx-footer-links">
          <nav className="mx-fcol" aria-label="Shop">
            <h2>Shop</h2>
            <button type="button" onClick={() => go({ view: 'list', query: EMPTY_QUERY })}>All products</button>
            {categories.slice(0, 6).map((category) => (
              <button key={category.id} type="button" onClick={() => go({ view: 'list', query: { ...EMPTY_QUERY, category: category.id } })}>{category.name}</button>
            ))}
          </nav>
          <nav className="mx-fcol" aria-label="Our sites">
            <h2>Our sites</h2>
            {SITE_LINKS.map((site) => <a key={site.id} href={site.href}>{site.label}</a>)}
          </nav>
          <nav className="mx-fcol" aria-label="Policies">
            <h2>Policy</h2>
            <a href={legalPages.privacy.path} onClick={appLink(legalPages.privacy.path)}>Privacy Policy</a>
            <a href={legalPages.terms.path} onClick={appLink(legalPages.terms.path)}>Terms and Conditions</a>
          </nav>
          <div className="mx-fcol">
            <h2>Contact</h2>
            <a href={`mailto:${email}`}>{email}</a>
            <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <DivisionSocialLinks divisionId="mart" brandName="Mahdev Mart" navClassName="flex flex-wrap gap-2 pt-2" linkClassName="text-slate-700 hover:text-blue-700" />
          </div>
        </div>
        <div className="mx-footer-rule" aria-hidden="true" />
        <div className="mx-footer-addr">
          <address>
            <h2>Colombo Office:</h2>
            <p>{colombo}</p>
          </address>
          <address>
            <h2>Trincomalee Office:</h2>
            <p>{trincomalee}</p>
          </address>
        </div>
      </footer>
      <div className="mx-footer-bar">
        <button type="button" onClick={() => go({ view: 'list', query: EMPTY_QUERY })}><ShoppingBag size={20} aria-hidden="true" />Shop All</button>
        <button type="button" onClick={() => go({ view: 'wishlist' })}><Heart size={20} aria-hidden="true" />Wishlist</button>
        <button type="button" onClick={() => go({ view: 'cart' })}><ShoppingCart size={20} aria-hidden="true" />Cart</button>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} aria-hidden="true" />WhatsApp</a>
        <span>{legalPages.copyright}</span>
      </div>
    </>
  );
};
