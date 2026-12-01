import React from 'react';
import { LogIn, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface DivisionAccountLinkProps {
  className?: string;
}

export const DivisionAccountLink: React.FC<DivisionAccountLinkProps> = ({ className = '' }) => {
  const { isAuthenticated } = useAuth();
  const returnTo = typeof window === 'undefined'
    ? '/'
    : `${window.location.pathname}${window.location.search}`;
  const label = isAuthenticated ? 'Account' : 'Login';

  return (
    <a
      href={isAuthenticated ? '/account' : `/login?redirect=${encodeURIComponent(returnTo)}`}
      className={className}
      aria-label={label}
      title={label}
    >
      {isAuthenticated ? <UserRound aria-hidden="true" /> : <LogIn aria-hidden="true" />}
      <span>{label}</span>
    </a>
  );
};
