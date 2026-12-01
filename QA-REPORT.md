# Mahdev Website QA & UX Report

## Current production audit update — 1 December 2026

### Executive status

This is a read-only live-site spot check plus local fixes, not a completed 72-point production certification. **Production readiness: NOT PRODUCTION READY for a full launch sign-off (readiness remains unverified).** Authentication, booking persistence, orders/payments, admin CRUD, backend authorization, and broad browser/device coverage were not exercised. No staging/test setup is currently available. Mahdev Travels is still explicitly marked “Coming Soon”; whether that is a launch blocker depends on whether travel bookings are in scope.

### Verified live evidence

- The main site and five Vercel division roots returned HTTP 200. At 320px and 390px, the sampled homepages had no horizontal overflow; loaded images in those checks reported no failures.
- Main-host `/`, `/sws`, `/u1`, `/mart`, `/it`, `/travels`, `/account`, and `/terms-and-conditions` were checked at 320px with no horizontal overflow. An unauthenticated `/account` request settled at `/login?redirect=%2Faccount`.
- One published gallery detail, one service category, and one Mart product detail were sampled at 320px. After content settled, the gallery and product showed their item headings; none of the sampled routes overflowed horizontally.
- The prior live check covered `/login` and `/privacy-policy` on all five division hosts at 320px and 375px; the branded logo row fit and those pages had no horizontal overflow.
- The main sitemap exposed 330 page-level `<url><loc>` entries: 230 gallery, 44 service, 16 product, and other corporate/division pages. No duplicate page-level locations were found. This is route discovery only; all 330 pages were not individually journey-tested.
- All six public roots returned these headers: CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, and X-Frame-Options. Each host's robots file disallowed admin/account/checkout paths in the inspected directives. API and authenticated security behavior remain unverified.
- Exploratory performance observations used an unthrottled shared browser with cache effects and inconsistent layout-shift samples; they are not valid Lighthouse/Core Web Vitals scores and are intentionally not used for scoring.

### Findings and local remediation

| ID | Severity | Division / URL | Verified behavior | Remediation / status |
|---|---|---|---|---|
| QA-PROD-001 | P2 | Main `/`, SWS `/`, Mart `/` | Live DOM inspection found two `<main>` landmarks on these three roots; U1, IT, and Travels each exposed one. | Nested page landmarks were changed to sections in the local source, including the portfolio, SWS, Mart, FAQ, and auth-bridge views. Recheck after deployment. |
| QA-PROD-002 | P1 | Main `/sws` → `/login?redirect=%2Fsws` | The path-based SWS login flow opened generic Mahdev login and returned to `/sws`, unlike the dedicated SWS host's branded login. | Local account-link changes now send path-based division login to that division host with `/account` as the destination, use the existing one-time auth bridge for signed-in cross-host users, and make shared navigation sign-in default to `/account`. Real Google sign-in and the bridge were not tested; deploy and verify on all five hosts. |
| QA-PROD-003 | P2 | SWS desktop header | The live SWS header still displayed “Request a Quote,” contrary to the earlier request. | The CTA was removed locally from shared navigation; production still needs deployment and desktop recheck. Quote actions within service content were not removed. |
| QA-PROD-004 | P1 if travel bookings are in launch scope | Travels root | The live site says “Coming Soon”; no travel booking journey is available to verify. | Confirm launch scope. If travel sales are expected, complete the service, inquiry/booking, pricing, and confirmation flow before launch. |
| QA-PROD-005 | P3 | Main `/` hero heading | The DOM text joined the line break as “workmade,” reducing text-extraction clarity. | A separating whitespace node was added locally; verify the rendered and accessible name after deployment. |
| QA-AUTH-001 | P1, unverified | Google sign-in on division hosts | A prior user report described `Auth/unauthorized-domain`. This audit did not authenticate, so current OAuth status is unknown. | Verify Firebase authorized domains for every production host, then run a disposable-account sign-in and confirm the account destination on each division. |
| QA-PERF-001 | P2 | Frontend production build | The build emits a 524.64 kB JavaScript chunk (155.94 kB gzip) and warns about chunks over 500 kB. A CSS chunk is 528.83 kB (59.84 kB gzip). | Profile actual route loading on throttled mobile, then split shared/heavy dependencies where measured; do not infer a Core Web Vitals failure from bundle size alone. |

### Security-review summary

The delegated security review reported no vulnerability in the change set it reviewed. That review was not a repository-wide assessment and preceded the local changes listed above. The public-header spot check is not evidence that Firebase/Turso authorization, API access controls, upload validation, rate limiting, or payment flows are secure.

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| — | — | — | — | No findings were reported in the limited reviewed change set; repository-wide and production authorization testing remain outstanding. | — |

### Current scorecard

Scores are **not rated** rather than guessed. The following required evidence is missing: successful and failed authentication journeys, customer-data isolation, booking/order/payment persistence, admin permission tests, complete accessibility checks, controlled performance runs, and the requested breakpoint/browser matrix.

| Category | Score / 100 | Why not scored |
|---|---:|---|
| QA / Functionality | N/R | Only public smoke checks; no complete user journeys or persistence verification. |
| Security | N/R | Limited change review and passive headers only; no full source/rules/API review. |
| SEO | N/R | Sitemap and metadata spot checks only; no page-by-page canonical/content/indexability validation. |
| GEO | N/R | Entity/site content not comprehensively reviewed across all pages and external profiles. |
| AEO | N/R | Question-answer coverage and answer extraction not tested systematically. |
| UI/UX | N/R | Only selected public pages and paths were inspected. |
| Responsiveness | N/R | Sampled at 320px and 390px; the full matrix from 320px to 3840px is outstanding. |
| Performance | N/R | No controlled Lighthouse, throttling, or field Core Web Vitals run. |
| Accessibility | N/R | Landmark issue identified and fixed locally; keyboard, screen-reader, contrast, zoom, and reduced-motion tests remain. |
| User experience | N/R | Booking, cart, checkout, recovery, and support journeys were not completed. |

### Release gates / next audit steps

1. Deploy the local account routing, landmark, heading, and SWS navigation changes; recheck all five production division hosts.
2. Verify Google OAuth authorized domains and perform controlled test-account signup, sign-in, recovery, logout, session, and cross-host account-bridge journeys. Do not use real customer accounts.
3. Use a staging/test environment to exercise SWS/U1 bookings, Mart cart/checkout/order states, IT enquiries, and Travels inquiries, confirming persistence and admin/customer visibility without creating production transactions.
4. Review Firebase Storage/Turso rules, API authentication/authorization, upload controls, rate limits, payment callbacks, and data exposure with authorized test identities.
5. Run the full responsive/browser/orientation matrix and WCAG 2.2 AA checks, followed by controlled mobile/desktop Lighthouse and Core Web Vitals measurements on representative route types.

**Initial assessment date:** 6 November 2026
**Remediation update:** 9 November 2026
**Environment:** Live Vercel deployment aliases; initial viewport 433 × 454 px; follow-up mobile viewport 390 × 844 px
**Initial assessment:** Preview UX **7.3/10**; production-domain readiness **blocked pending domain decision**

## Executive summary

The corporate site and five division landing pages render on their Vercel aliases. The corporate navigation, SWS service search, and contact form's empty-submit validation behaved as expected during the public smoke checks.

The initial assessment found three form/content defects and misleading Mart ratings. Those code findings have since been fixed and deployed. The remaining release gate is custom-domain availability: the documented `mahdev.lk` hostnames returned DNS `NXDOMAIN` during the initial check, and `www.mahdev.lk` still failed DNS resolution during the follow-up. The Vercel aliases themselves are serving the current deployment.

The initial assessment's product/content findings were:

1. The Mahdev Travels page displays SWS event-management copy.
2. The Travels launch-alert form displays success even when saving the inquiry fails.
3. Corporate inquiry submission displays success before the contact record is saved.

The Mart storefront also labeled products “5 (0)”—a five-star rating with zero reviews—which is misleading. These findings are recorded below with their remediation status.

## Remediation status

The fixes were committed as `61412f5` and deployed to production on 9 November 2026. All six Vercel aliases returned HTTP 200 on their root pages and served the same JavaScript and CSS bundle. The live smoke check also confirmed one public `<main>` landmark per site, correct Travels copy, and event-booking banners hidden on Travels.

| Finding | Status | Change / remaining action |
|---|---|---|
| Custom-domain DNS | **Pending external action** | The six documented custom hosts returned `NXDOMAIN` during the initial assessment; `www.mahdev.lk` also failed DNS during follow-up. Vercel aliases are live. Confirm intended launch hosts and configure DNS outside the application. |
| Travels page uses SWS copy | **Fixed and deployed** | Live Travels page identifies itself as “Coming Soon” and no longer contains the incorrect SWS copy. |
| Travels launch alert reports false success | **Fixed and deployed** | The form confirms only after a successful inquiry write; write failures show a retryable error and preserve form entries. Successful persistence still needs a configured test database. |
| Corporate form reports false success | **Fixed and deployed** | Confirmation follows a successful contact-record write; write failures show an accessible retry message and preserve form entries. Successful persistence still needs a configured test database. |
| Products show five stars with zero reviews | **Fixed and deployed** | Missing ratings map to unrated, and product cards/details show “No reviews” until a real rating and review count exist. |
| Automatic WhatsApp popup obscures mobile content | **Fixed and deployed** | Removed the intrusive popup while restoring a subtle unread badge after 10 seconds. Opening chat clears the badge; the back-to-top button sits above it. |
| Mobile/webview scrolling can feel trapped | **Fixed and deployed; smoke-tested** | Removed mobile-wide `overflow-x: hidden` from every section (which could create nested scroll containers) and use non-scroll-container clipping at the page edge. A mobile-width detail-modal scroll test advanced the content normally. |
| Service/gallery/product images lack direct zoom affordance | **Improved and deployed; interaction-tested before release** | Added shared desktop hover magnification and touch zoom with a focus marker in service/gallery and product detail viewers. The production mobile stylesheet now applies the adjusted 1.4× scale; full live gesture retesting remains open. |
| Home preload warning on division routes | **Fixed and deployed** | Removed the static hero-poster preload from the shared app shell so division hosts no longer request an unused homepage image. The homepage poster is no longer explicitly preloaded either. |
| IT hero text contrast | **Fixed and deployed** | Added an IT-specific background overlay. A mobile-width live screenshot confirmed readable contrast. |
| Duplicate public `<main>` landmarks | **Fixed and deployed; live-smoke-tested** | Replaced nested page-level main landmarks with sections/containers; the six live hosts each rendered one public main landmark. Standalone SSO screens keep their own main landmark. |
| Announcement/banner scope | **Fixed and deployed; live-smoke-tested** | Division-targeted CMS banners respect their division. The 2027 booking banner appears on relevant hosts and is suppressed on Travels. |
| Number foil balloon variation bypass | **Fixed and deployed; live interaction not re-tested** | Number foil balloons without configured choices require a digit from 0–9 in catalog and Mart flows; Mart card quick-add opens product details instead. |
| Product modal keyboard accessibility | **Improved and deployed; live keyboard test not performed** | Product dialogs have labelled dialog semantics, Escape-to-close, focus trapping, initial focus, and focus restoration. |
| Mobile image zoom is excessively cropped | **Fixed and deployed; CSS verified** | Shared touch zoom for gallery, services, and products now uses 1.4× instead of 2.5×; desktop zoom remains unchanged. The production CSS bundle contains the 1.4× mobile rule. |

**Current code quality checks:** TypeScript type-check, production build, Vercel build, and `git diff --check` pass. Public sitemap and robots responses are request-time endpoints; local Turso credentials are required to populate the sitemap with live CMS records.

## SEO, GEO and indexing review

The initial live crawl found that all six Vercel hosts returned the same 269-entry sitemap, including URLs on all six hosts. The division robots files also advertised the corporate sitemap. Cross-host sitemap entries are not a reliable way to submit each independent host, so indexing is now organized per host:

- `/sitemap.xml` and `/robots.txt` remain public URLs served dynamically per verified corporate or division host; only stale static copies were removed so they cannot override host-specific responses. Each sitemap includes canonical public routes, published content and available page-associated image URLs, without duplicate canonical locations or admin/private routes.
- Each host's `/robots.txt` points to its own sitemap and disallows admin, account, checkout, personal booking and API paths.
- Extensionless page requests on the five known division domains are routed through the page-shell handler, which supplies route-specific title, description, canonical, Open Graph, structured data and crawlable heading in the initial response. Static files, API routes and the admin portal bypass that rewrite.
- Admin Analytics groups first-party visitor sessions into readable referrer sources (including Google, Facebook, WhatsApp and Direct) and counts outbound WhatsApp link clicks separately from incoming WhatsApp-attributed visits. Clicks do not imply that a message was sent; DNT/GPC opt-outs remain respected.
- `llms.txt` now points to each division's own canonical host, rather than listing some division pages as corporate subpaths.
- Existing SEO foundations include server-rendered titles, descriptions, canonical links and crawlable page headings; Organization/WebSite, LocalBusiness/Service and Breadcrumb structured data; page-specific metadata for listed services/products/projects/gallery entries; image alt-text guidance; and an image sitemap.
- Admin's internal booking-cost entry panel, dashboard rollup and dedicated cost-update service method were removed. Historic `internalCosts` fields remain in the data model so existing records are preserved; customer-facing booking price/discount/delivery controls are unchanged.

**Remaining SEO actions:** verify all six host properties in Google Search Console and Bing Webmaster Tools, submit each host's sitemap, request indexing of key pages, and monitor impressions/clicks/query relevance. Ensure division alias DNS and canonical links remain valid when moving to `mahdev.lk` subdomains. Strengthen each division with original, useful location/service content and real project examples; maintain accurate Google Business Profiles and local citations. Measure mobile Core Web Vitals and fix field-data issues. Search rank depends on competition, content quality, trust and external signals; no implementation can guarantee a top position.

## Prioritized findings

This table preserves the original 6 November evidence; current remediation status is summarized above.

| # | Priority | Finding | Evidence / impact | Confidence |
|---|---|---|---|---:|
| 1 | **P0 — conditional launch blocker** | Documented custom domains do not resolve. | `mahdev.lk`, `sws.mahdev.lk`, `u1.mahdev.lk`, `it.mahdev.lk`, `travels.mahdev.lk`, and `mart.mahdev.lk` returned DNS `NXDOMAIN`. The corresponding Vercel aliases returned HTTP 200. If the custom domains are the intended production entry points, customers cannot reach the site there. The setup doc describes these domains as pending purchase/configuration, so confirm launch intent before treating this as a regression. See [DOMAIN_CONFIGURATION.md](./DOMAIN_CONFIGURATION.md). | 10/10 |
| 2 | **P1** | Travels landing page contains SWS copy. | The live Travels page says “From luxury wedding mandaps…concert arenas, SWS is Mahdev’s primary flagship division.” This is incorrect for a travel division and is also used as the coming-soon SEO description. The page otherwise correctly identifies Travels as “Coming Soon.” Review the CMS `comingSoonMessage` consumed in [DivisionComingSoonView.tsx](./src/views/DivisionComingSoonView.tsx). | 10/10 |
| 3 | **P1** | Travels launch-alert form can report a false success. | In [DivisionComingSoonView.tsx](./src/views/DivisionComingSoonView.tsx), the catch branch logs an inquiry-save error and still sets `isSubscribed` to true. A failed write therefore appears successful and can silently lose launch leads. | 10/10 |
| 4 | **P1** | Corporate contact form confirms before persistence. | [ContactCorporateSection.tsx](./src/components/corporate/ContactCorporateSection.tsx) sets the success state and creates a reference before the contact save completes; save failures are only logged. The user can receive an “Inquiry Successfully Logged” message even when persistence fails. | 9/10 |
| 5 | **P2** | Mart shows five-star ratings with no reviews. | The live product cards show `5 (0)` for products. [martData.ts](./src/data/martData.ts) defaults a missing rating to `5.0` and a missing review count to `0`, presenting unrated items as five-star products. Display “No reviews”/no rating until a real rating exists. | 9/10 |
| 6 | **P2** | Delayed WhatsApp invitation obscures mobile page content. | The shared invitation appears after 10 seconds and is fixed over the page; screenshots showed it covering hero text on the corporate and division sites, alongside the floating WhatsApp launcher and bottom navigation. See [WhatsAppWidget.tsx](./src/components/common/WhatsAppWidget.tsx). It is dismissible, but its placement competes with the primary content and CTA on a short mobile viewport. | 10/10 |
| 7 | **P3** | Home hero image is preloaded on division pages but reported unused. | The browser logged an unused-preload warning for `/assets/hero_landing_poster.jpg` on several division aliases. [index.html](./index.html) marks this preload as home-only; verify the deployed prerender output removes it on non-home routes to avoid unnecessary priority/bandwidth. | 9/10 |

## UX scorecard and ranking

Scores are heuristic manual scores for the initial, pre-remediation Vercel preview experience, based on page clarity, navigation, content quality, trust, and mobile usability—not Lighthouse or lab performance scores. They have not been comprehensively re-scored after the fixes.

| Rank | Site | Score | UX assessment |
|---:|---|---:|---|
| 1 | Corporate Mahdev | **8.2/10** | Strong group identity, clear division discovery, useful contact path, and a working mobile navigation drawer. The delayed WhatsApp card interrupts the first-screen hero. |
| 2 | SWS Event Management | **7.9/10** | Rich service and rental inventory, useful search/filtering, and strong contact affordances. The 224-item result set is dense, so filtering and information hierarchy matter. Search returned a clear zero-results state and recovered after clearing the query. |
| 3 | U1 Studio | **7.6/10** | Clear photography/cinema positioning and visible portfolio/service content. The mobile page is visually strong, though the fixed WhatsApp invitation competes with the hero and portfolio. |
| 4 | Mahdev IT Solutions | **7.4/10** | Direct enterprise-software positioning and a clear “Explore Services” path. Case studies and proof points should be prominent early so technical claims are backed by examples. |
| 5 | Mahdev Online Mart | **6.8/10** | Product search, categories, price controls, stock, and add-to-cart affordances are visible. The observed six-product catalog is narrow, and `5 (0)` ratings undermine trust. Cart/checkout completion was not verified. |
| 6 | Mahdev Travels | **4.1/10** | The coming-soon status and WhatsApp inquiry path are clear, but SWS copy is a major relevance/trust break and the launch-alert save failure can produce false confirmation. This is not yet a booking-ready travel experience. |

**Initial preview-wide UX score: 7.3/10.** This scorecard reflects the live pages before the local UX fixes above; the fixes have not been deployed or rescored on the public URLs. If the custom domains are expected to be production-ready, domain reachability overrides the preview scores and remains a release gate.

## Test coverage

### Completed

- Probed the corporate and five division Vercel aliases; all returned HTTP 200.
- Loaded and reviewed the corporate homepage, contact page, and the SWS, U1, IT, Travels, and Mart landing pages.
- Opened the corporate mobile navigation and confirmed the expected corporate and division links are present.
- SWS service search: an unmatched query showed a clear zero-results message; clearing it restored the 224-item result count.
- Corporate contact form: an empty submission displayed the expected name, email, and project-detail validation errors; no inquiry was submitted.
- Inspected the Travels launch-alert form fields and confirmed the email field is marked required.
- Checked the six documented custom-domain hostnames via direct requests and Google Public DNS-over-HTTPS; all returned `NXDOMAIN`.
- Reviewed screenshots at the available short mobile viewport. The browser runner did not provide a reliable desktop viewport in this session.
- After the code changes, locally confirmed the Travels fallback copy no longer references SWS and that the WhatsApp invitation does not appear automatically.
- Follow-up mobile-width browser check: the WhatsApp unread badge appeared after its delay; when visible, the back-to-top control was positioned above it. Opening the support chat clears the badge.
- Follow-up mobile-width scroll check: the service detail content scroll position advanced from 0 to 228px without trapping the page.
- Follow-up image interaction check: service detail images magnified around the desktop pointer, showed the focus marker, and toggled magnification on tap at mobile width.
- Follow-up change: reduced shared mobile image zoom to 1.4× across gallery, service, and product viewers while retaining the full-screen image presentation.
- With dummy Firebase configuration and an unavailable local API, exercised both contact and launch-alert failure paths: each displayed a retryable error and neither showed a success confirmation. No real inquiry was created.
- Rechecked empty corporate-form submission locally: inline required-field errors appeared.
- After deployment, all six Vercel aliases returned HTTP 200 on their root pages and served the same JavaScript and CSS bundle.
- The production browser smoke check confirmed one public `<main>` landmark on each host, the expected page titles, no SWS fallback copy on Travels, and no booking banner on Travels.
- Checked the production legal routes (`/terms-and-conditions`, `/privacy-policy`, `/refund-policy`, `/shipping-policy`, and `/cookie-policy`); all returned HTTP 200.
- Checked the production CSS bundle and confirmed mobile image zoom uses `scale(var(--image-mobile-scale, 1.4))`.
- A live IT screenshot at 390 × 844 px confirmed the overlay improves hero text contrast.
- Inspected `/sitemap.xml` and `/robots.txt` across all six hosts before this SEO update; found duplicate cross-host sitemap contents, corrected by the new host-scoped dynamic endpoints.
- Verified the deployed site's homepage, legal routes and division routes return HTTP 200. Full Search Console/Bing ownership verification and index-request actions were not available in this environment.
- Ran `npm run typecheck`, `npm run build`, and `git diff --check` successfully. The local build intentionally has no static sitemap or robots copies; the public URLs are API-backed, and published sitemap inventory requires Turso credentials. The new division-host rewrite and raw HTML metadata still require production deployment and live verification.

### Not covered / limitations

- No successful contact or launch-alert persistence was tested because the local environment has no configured database. No live inquiries, bookings, orders, or payments were created.
- Authentication, account recovery, admin flows, API failure injection, and complete keyboard/screen-reader testing were not performed.
- The browser runner could not stabilize some animated controls for automated clicking. Cart/checkout behavior is therefore **not verified**, not marked failed.
- Some third-party telemetry/reCAPTCHA requests were aborted during browser navigation; these were not counted as product defects.
- No Lighthouse/Core Web Vitals run or cross-device browser matrix was available.
- The current local preview could serve the built shell but could not mount the client application because Firebase client configuration is not available in this environment. The production smoke check does not replace full live testing of add-to-cart validation, touch-hold zoom, or keyboard focus behavior.
- Full success-path verification for contact submission and Travels launch-alert registration still requires a configured test database and mail gateway.

## Remaining release actions

1. Decide whether the custom domains are in scope for launch; if yes, configure DNS/hosting and recheck all six HTTPS hosts.
2. Verify and submit each host-specific sitemap in Search Console and Bing Webmaster Tools.
3. Use a configured test database to verify successful inquiry persistence, confirmation references, and notification/email delivery.
4. Complete end-to-end Mart variant/add-to-cart and touch-hold zoom checks on a real mobile device.
5. Complete desktop/mobile and keyboard/screen-reader testing, followed by a Lighthouse/Core Web Vitals run.
