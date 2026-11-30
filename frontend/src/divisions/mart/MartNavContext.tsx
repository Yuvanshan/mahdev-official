import { createContext, useContext } from 'react';
import { MartRoute } from './route';

export interface MartNav {
  route: MartRoute;
  go: (route: MartRoute, options?: { replace?: boolean; keepScroll?: boolean }) => void;
  /** Link target for a Mart route, so cards and links work with middle-click. */
  hrefFor: (route: MartRoute) => string;
  /** App-level navigation (account, policies, booking). */
  navigateApp: (path: string) => void;
  notify: (message: string, action?: { label: string; route: MartRoute }) => void;
}

export const MartNavContext = createContext<MartNav | null>(null);

export function useMartNav(): MartNav {
  const value = useContext(MartNavContext);
  if (!value) throw new Error('useMartNav must be used inside the Mart view');
  return value;
}
