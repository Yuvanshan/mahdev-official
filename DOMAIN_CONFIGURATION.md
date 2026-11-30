# Mahdev websites and division domains

The Mahdev parent website is the corporate portfolio. Each division has its own Vercel subdomain, page design, source folder, logo/favicon identity, and SEO profile. The subdomains are routed to the matching division view while keeping the division hostname in the browser.

| Site | Host | Source |
|---|---|---|
| Mahdev portfolio | `https://mahdev-official.vercel.app/` | `frontend/src/views/PortfolioView.tsx` |
| SWS Event Management | `https://sws-events.vercel.app/` | `frontend/src/divisions/sws/` |
| U1 Studio | `https://u1-studio.vercel.app/` | `frontend/src/divisions/u1/` |
| Mahdev IT Solutions | `https://mahdev-it.vercel.app/` | `frontend/src/divisions/it/` |
| Mahdev Travels | `https://mahdev-travels.vercel.app/` | `frontend/src/divisions/travels/` |
| Mahdev Online Mart | `https://mahdev-mart.vercel.app/` | `frontend/src/divisions/mart/` |

The five subdomains currently resolve through the same Vercel project and deployment, so they share the Mahdev backend, Firebase project, customer records, and login credentials. Cart contents, saved-for-later items, and wishlists are kept separately for each division in that browser. Their visual pages and SEO profiles are independently organized under `frontend/src/divisions/<id>/`. Each directory contains its page, SEO profile, and division-specific legal identity. The division pages also use shared service and layout components under `frontend/src/components/`.

Firebase's browser session is isolated by hostname. The app now bridges signed-in customers between Mahdev hosts using a short-lived, one-use ticket stored in the shared Turso database. The source site verifies the Firebase ID token; the destination redeems that ticket through the shared backend and signs into the same Firebase UID. Raw Firebase tokens and passwords are never placed in redirect URLs. This works across the current separate `*.vercel.app` origins and does not depend on a shared parent-domain cookie.

## Domain and SEO settings

Vercel host rules in `vercel.json` route each division hostname to its division page without sending visitors to the corporate domain. `shared/config/divisionSites.ts` defines each domain, brand name, logo, favicon, and legal routes. Override a domain for a custom domain or Vercel project alias with `VITE_SWS_SITE_URL`, `VITE_U1_SITE_URL`, `VITE_IT_SITE_URL`, `VITE_TRAVELS_SITE_URL`, or `VITE_MART_SITE_URL`.

The browser SEO layer uses the active division hostname as the canonical origin, removes the internal division path from canonical URLs, and applies that division's favicon and social site name. `frontend/src/divisions/<id>/seo.ts` is the division-specific search profile; add its own service coverage and answer-focused questions as that division's content is refined.

For production domain changes, add each host to Vercel and Firebase Authentication's authorized domains, update DNS, and set `VITE_SITE_URL`, `VITE_SWS_SITE_URL`, `VITE_U1_SITE_URL`, `VITE_IT_SITE_URL`, `VITE_TRAVELS_SITE_URL`, and `VITE_MART_SITE_URL` consistently for the frontend build and backend runtime. The bridge endpoint also needs the existing `FIREBASE_SERVICE_ACCOUNT_JSON` and shared Turso credentials so it can mint Firebase custom tokens and consume tickets. Redeploy after changing these values.

## Shared account, booking, and confirmation services

Every division uses the same Firebase customer identity and Mahdev database. Bookings and design/order confirmations remain in the shared backend collections and retain their `divisionId`, so each branded frontend can submit and display its own requests while Mahdev can manage them centrally. Customer cart and wishlist state stays division-scoped. Division-specific page code and UI live under `frontend/src/divisions/<id>/`; shared account, booking, confirmation, and backend operations remain in the common app and service layers.
