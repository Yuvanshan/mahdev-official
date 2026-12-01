import React from 'react';
import { LogIn, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { DIVISION_SITE_BRANDING, DIVISION_SITE_IDS, getDivisionSiteForHost } from '../../config/divisionSites';
import { createAuthBridgeUrl } from '../../services/authBridgeService';

interface DivisionAccountLinkProps {
  className?: string;
}

export const DivisionAccountLink: React.FC<DivisionAccountLinkProps> = ({ className = '' }) => {
  const { isAuthenticated } = useAuth();
  const location = typeof window === 'undefined' ? undefined : window.location;
  const hostDivision = location ? getDivisionSiteForHost(location.hostname) : undefined;
  const pathDivision = location && !hostDivision
    ? DIVISION_SITE_IDS.find((id) => id === location.pathname.split('/').filter(Boolean)[0])
    : undefined;
  const crossDivision = pathDivision && location &&
    new URL(DIVISION_SITE_BRANDING[pathDivision].domain).origin !== location.origin
    ? pathDivision
    : undefined;
  const label = isAuthenticated ? 'Account' : 'Login';
  const accountPath = isAuthenticated ? '/account' : '/login?redirect=%2Faccount';
  const href = crossDivision
    ? `${DIVISION_SITE_BRANDING[crossDivision].domain}${accountPath}`
    : accountPath;

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!crossDivision || !isAuthenticated || !location) return;

    event.preventDefault();
    void createAuthBridgeUrl(crossDivision, '/account')
      .then((url) => window.location.assign(url))
      .catch((error: unknown) => {
        console.error('[Mahdev Auth Bridge] Could not continue sign-in across division sites:', error);
        window.location.assign(href);
      });
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      className={className}
      aria-label={label}
      title={label}
    >
      {isAuthenticated ? <UserRound aria-hidden="true" /> : <LogIn aria-hidden="true" />}
      <span>{label}</span>
    </a>
  );
};
