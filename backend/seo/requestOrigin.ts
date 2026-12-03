import type { IncomingMessage } from 'node:http';
import { CANONICAL_SITE_ORIGIN } from '../../shared/config/site.js';
import { DIVISION_SITE_BRANDING, getDivisionSiteForHost } from '../../shared/config/divisionSites.js';

export function getRequestSiteOrigin(req: IncomingMessage): string {
  const forwardedHost = req.headers['x-forwarded-host'];
  const host = (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) || req.headers.host;
  if (host) {
    try {
      const hostname = new URL(`https://${host}`).hostname;
      const division = getDivisionSiteForHost(hostname);
      if (division) return DIVISION_SITE_BRANDING[division].domain;
    } catch {
      // Invalid host headers use the configured corporate origin.
    }
  }
  return CANONICAL_SITE_ORIGIN;
}
