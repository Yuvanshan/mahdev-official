# Mahdev websites and division domains

The Mahdev parent website is the corporate portfolio. Each division has its own Vercel subdomain, page design, source folder, logo/favicon identity, and SEO profile. The subdomains are routed to the matching division view while keeping the division hostname in the browser.

| Site | Production host | Source |
|---|---|---|
| Mahdev portfolio | `https://mahdev.lk/` (`www.mahdev.lk` redirects here) | `frontend/src/views/PortfolioView.tsx` |
| SWS Event Management | `https://sws-events.mahdev.lk/` | `frontend/src/divisions/sws/` |
| U1 Studio | `https://studio-u1.mahdev.lk/` | `frontend/src/divisions/u1/` |
| Mahdev IT Solutions | `https://it.mahdev.lk/` | `frontend/src/divisions/it/` |
| Mahdev Travels | `https://travels.mahdev.lk/` | `frontend/src/divisions/travels/` |
| Mahdev Online Mart | `https://mart.mahdev.lk/` | `frontend/src/divisions/mart/` |

All six production hosts resolve through the same Vercel project and deployment, so they share the Mahdev backend, Firebase project, customer records, and login credentials. The stable production `*.vercel.app` aliases redirect to their matching custom domains, and `www.mahdev.lk` redirects to `mahdev.lk`. Cart contents, saved-for-later items, and wishlists are kept separately for each division in that browser. Division pages and SEO profiles are organized under `frontend/src/divisions/<id>/`; they also share service and layout components under `frontend/src/components/`.

On `sws-events.mahdev.lk`, public SWS routes use clean URLs such as `/services`, `/rentals`, and `/gallery/wedding`; Vercel rewrites map those requests internally to the existing `/sws/...` files. Visitors do not need to include `/sws/` in the address. The other division hosts keep their own hostnames and load their matching division views.

Firebase's browser session is isolated by hostname. The app now bridges signed-in customers between Mahdev hosts using a short-lived, one-use ticket stored in the shared Turso database. The source site verifies the Firebase ID token; the destination redeems that ticket through the shared backend and signs into the same Firebase UID. Raw Firebase tokens and passwords are never placed in redirect URLs. This works across the current custom-domain origins and does not depend on a shared parent-domain cookie.

## Domain and SEO settings

Vercel host rules in `vercel.json` route each division hostname to its division page without sending visitors to the corporate domain. `shared/config/divisionSites.ts` defines each origin, brand name, logo, favicon, and legal routes. Set production `VITE_SITE_URL` to `https://mahdev.lk` and each `VITE_*_SITE_URL` to the matching host in the table above. Keep preview origins separate. Attach each hostname to this Vercel project, use the DNS records Vercel recommends, and verify HTTPS and page responses before directing visitors to it.

The browser SEO layer uses the active division hostname as the canonical origin, removes the internal division path from canonical URLs, and applies that division's favicon and social site name. `frontend/src/divisions/<id>/seo.ts` is the division-specific search profile; add its own service coverage and answer-focused questions as that division's content is refined.

For production domain changes, add each hostname to Vercel and Firebase Authentication's authorized domains, configure DNS, and verify HTTPS and page responses. Set the corporate and division `VITE_*_SITE_URL` values consistently for frontend builds and backend runtime so canonical URLs and cross-site sign-in use the custom hosts. The bridge endpoint also needs the existing `FIREBASE_SERVICE_ACCOUNT_JSON` and shared Turso credentials so it can mint Firebase custom tokens and consume tickets. Redeploy after changing these values.

## Shared account, booking, and confirmation services

Every division uses the same Firebase customer identity and Mahdev database. Bookings and design/order confirmations remain in the shared backend collections and retain their `divisionId`, so each branded frontend can submit and display its own requests while Mahdev can manage them centrally. Customer cart and wishlist state stays division-scoped. Division-specific page code and UI live under `frontend/src/divisions/<id>/`; shared account, booking, confirmation, and backend operations remain in the common app and service layers.
