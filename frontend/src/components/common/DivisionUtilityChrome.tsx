import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import {
  DIVISION_SITE_BRANDING,
  type DivisionSiteId,
} from '../../config/divisionSites';

interface DivisionUtilityChromeProps {
  divisionId: DivisionSiteId;
  onNavigate: (path: string) => void;
  position?: 'both' | 'header' | 'footer';
}

export const DivisionUtilityChrome: React.FC<DivisionUtilityChromeProps> = ({
  divisionId,
  onNavigate,
  position = 'both',
}) => {
  const brand = DIVISION_SITE_BRANDING[divisionId];
  const homeHref = brand.domain;

  const header = (
    <header className={`division-utility division-utility__header division-utility--${divisionId}`}>
        <div className="division-utility__header-inner">
          <a className="division-utility__brand" href={homeHref} aria-label={`${brand.name} home`}>
            <img src={brand.logoPath} alt="" />
            <span>{brand.shortName}</span>
          </a>
          <nav className="division-utility__nav" aria-label={`${brand.shortName} utility navigation`}>
            <a href={homeHref}>
              <ArrowLeft aria-hidden="true" />
              <span>Back to home</span>
            </a>
            <button type="button" onClick={() => onNavigate('/account')} aria-label="Open account">
              Account
            </button>
          </nav>
        </div>
      </header>
  );

  const footer = (
      <footer className={`division-utility division-utility__footer division-utility--${divisionId}`}>
        <div className="division-utility__footer-inner">
          <a className="division-utility__footer-brand" href={homeHref}>
            <img src={brand.logoPath} alt="" />
            <span>{brand.name}</span>
          </a>
          <nav aria-label="Legal">
            <button type="button" onClick={() => onNavigate('/privacy-policy')}>Privacy Policy</button>
            <button type="button" onClick={() => onNavigate('/terms-and-conditions')}>Terms &amp; Conditions</button>
          </nav>
          <p>
            <ShieldCheck aria-hidden="true" />
            Secured by Mahdev
          </p>
        </div>
      </footer>
  );

  if (position === 'header') return header;
  if (position === 'footer') return footer;
  return <>{header}{footer}</>;
};
