import { useCallback, useEffect, useState } from 'react';
import { MartRoute, parseRoute, routeHref } from './route';

const readRoute = (): MartRoute => parseRoute(window.location.pathname, window.location.search);

/** Query-string router: pushes history entries, follows back/forward, resets scroll on page changes. */
export function useMartRoute() {
  const [route, setRoute] = useState<MartRoute>(readRoute);

  useEffect(() => {
    const sync = () => setRoute(readRoute());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const go = useCallback((next: MartRoute, options: { replace?: boolean; keepScroll?: boolean } = {}) => {
    const url = routeHref(next, window.location.pathname);
    window.history[options.replace ? 'replaceState' : 'pushState'](window.history.state, '', url);
    setRoute(next);
    if (!options.keepScroll) window.scrollTo({ top: 0 });
  }, []);

  return { route, go };
}
