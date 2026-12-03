# Mahdev Pvt Ltd — Enterprise Multi-Division Digital Platform

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0+-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-4.0+-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Turso](https://img.shields.io/badge/Turso-libSQL-4FF8D2?logo=turso&logoColor=black)](https://turso.tech/)
[![License](https://img.shields.io/badge/License-Proprietary-red.svg)](#license)

Mahdev Pvt Ltd is a premier Sri Lankan multinational conglomerate operating five integrated business divisions. This repository contains the unified, enterprise-grade web application, e-commerce catalog, booking engine, administrative portal, and secure backend microservices.

---

## 🏛️ Business Divisions

1. **SWS Media & Entertainment (Sound & Wave Systems)**
   - Concert audio engineering, DMX intelligent stage lighting, LED video walls, and luxury wedding event production.
2. **U1 Photography & Cinematography Studio**
   - High-end commercial cinematography, editorial studio sessions, aerial drone coverage, and color grading.
3. **Mahdev Travels & Destination Concierge**
   - Bespoke luxury Sri Lankan itineraries, VIP chauffeur logistics, tea estate retreats, and cultural expeditions.
4. **Mahdev IT & Cloud Solutions**
   - Enterprise software engineering, cloud migration, cybersecurity audits, and full-stack DevOps architectures.
5. **Mahdev Online Mart & Agro Exports**
   - Global export of Ceylon Single-Estate artisanal teas, Grade ALBA organic cinnamon, and authentic spices.

---

## 🌐 Company and division websites

The project is intentionally deployed as one Vercel application with one shared backend and database. The corporate portfolio stays at the main host, while SWS Event Management is served at `https://sws-events.vercel.app/`. SWS public routes use clean paths such as `/services` and `/rentals`; Vercel rewrites them internally, so visitors do not need `/sws/...` in the URL. The requested custom host is `sws-events.mahdev.lk` and must have valid DNS and Vercel domain configuration before public use. Division sites retain separate navigation and themes, while the admin, API, customer data, bookings, and orders remain shared.

See [DOMAIN_CONFIGURATION.md](DOMAIN_CONFIGURATION.md) for the rollout checklist and [VERCEL_DEPLOYMENT.md](VERCEL_DEPLOYMENT.md) for the `VITE_*_SITE_URL` settings. Set each public site origin to a hostname that is attached to the project and has working DNS before deploying it as a canonical URL.

---

## 🧱 Repository Architecture

The repository is organized as a modular monolith with separate browser and server code:

```text
frontend/
  src/
    components/       Reusable UI
    views/            Route-level pages
    context/          Application state providers
    services/         Client-side domain/API services
    hooks/            Reusable React hooks
    config/ data/     Frontend and public-site configuration/content
  public/             Static files served by Vite
backend/
  api/                HTTP routes and request handlers
  auth/ db/ security/ Server infrastructure
  services/
    booking/          Booking documents and PDFs
    communication/    Email, notifications, WhatsApp
    invoices/         Invoice generation
    media/            Secure media upload
    orders/           Order validation and signing
shared/
  domain/             Framework-independent domain rules
  config/ types/      Public configuration and cross-layer contracts
api/                  Thin Vercel function adapters to backend handlers
scripts/              Build, migration, and maintenance tooling
```

Keep HTTP transport concerns in route/handler modules and business/service work in the corresponding service module. Vercel adapters remain at the repository root because that is where Vercel discovers functions; they delegate to the same backend handlers used by the Express server. The root package manifest and deployment configuration coordinate both applications.

Frontend CI and backend CI are separate reusable workflows under `.github/workflows/`; the production deployment workflow calls both and runs only after both validations pass. Framework-independent domain rules, shared public configuration, and cross-layer contracts belong in `shared/`. Service responsibilities are catalogued in [backend/services/README.md](backend/services/README.md) and [frontend/src/services/README.md](frontend/src/services/README.md).

---

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons.
- **Backend & APIs**: Node.js, Express, Vercel function adapters, ESBuild CommonJS bundler.
- **Data & Storage**: Turso (libSQL) collection tables, Firebase Authentication, Firebase Storage, Firebase App Check (reCAPTCHA Enterprise).
- **Payments & IPG**: LankaPay National Payment Network, Stripe IPG, Bank Direct Transfer, HMAC-SHA256 verification.
- **Security & Integrity**: Sub-second velocity filtering, Honeypot traps, Rate limiting, Cryptographic invoice signing.

---

## 🌍 Languages (English, Tamil, Sinhala)

The public site is English by default. Visitors can switch to Tamil (`ta`) or Sinhala (`si`) with the language button (header, mobile menu and footer). The choice is kept in `localStorage` (`mahdev_lang`). Server-rendered HTML and crawlers always get English, and the admin portal always stays English.

How text is translated (code in `frontend/src/i18n/`):

1. **Admin content** (services, products, divisions, FAQs, homepage text and so on): when an admin saves, the server translates the fields listed in `shared/config/translatableFields.ts` and stores them on the record (`translations.ta`, `translations.si`). This needs `GEMINI_API_KEY`. The public site shows the stored text through `applyTranslations`; a field with no translation stays English.
2. **Fixed interface text**: a DOM translator (`domTranslator.ts`) changes the text of the page in place, so no component needs editing. It looks each string up in the bundled dictionaries `dictionaries/ta.ts` and `si.ts`, then in the cache of earlier results, and last asks `POST /api/translate` for unknown strings. If that fails the English text stays.
3. Text inside `data-no-translate`, code, numbers, emails, links and the brand name is never translated. Pages with personal data (`/account`, `/checkout`, `/login`, `/register`) use the dictionaries only and send nothing to the server.

To add or fix a string: copy the exact English text into a new key in both `dictionaries/ta.ts` and `dictionaries/si.ts` (the values should be reviewed by a native speaker). Keep both dictionaries on the same keys. For text in your own component that should stay English, add `data-no-translate` to its element.

## 🚀 Getting Started (Local Development)

### Prerequisites
- Node.js `18.x` or `20.x` LTS
- npm `9.x` or higher

### 1. Clone the Repository
```bash
git clone https://github.com/mahdev-pvt-ltd/mahdev-core-platform.git
cd mahdev-core-platform
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in the connection URL and auth token for the existing Turso database named `mahdev`, plus the Firebase Authentication/Storage, Payments, and Admin settings. Keep Turso tokens server-side and do not expose them as `VITE_` variables. The application creates collection tables inside this database; it never creates Turso databases and rejects remote URLs for other database names.

### 4. Start the Frontend and Backend
Start the backend in one terminal:
```bash
npm run dev:backend
```
Start the frontend in a second terminal:
```bash
npm run dev:frontend
```
Open the Vite URL shown in the frontend terminal. Its `/api` proxy forwards requests to the backend at `http://localhost:4000`.

---

## 📜 Development & Build Commands

| Command | Purpose |
| :--- | :--- |
| `npm run dev:frontend` | Starts the Vite frontend; `/api` calls proxy to port 4000 |
| `npm run dev:backend` | Starts the Express backend on port 4000 |
| `npm run build` | Builds frontend assets and compiles the backend server to `dist/backend.cjs` |
| `npm run start` | Starts the compiled backend server |
| `npm run db:migrate` | Connects to Turso, provisions the application schema, and verifies the connection |
| `npm run migrate:turso` | Imports a selected legacy JSON backup into Turso without overwriting existing IDs by default |
| `npm run seed:mart-birthday` | Adds the 100 birthday-party starter products as editable drafts; existing IDs are skipped |
| `npm run lint` | Runs TypeScript static analysis and linter (`tsc --noEmit`) |

### Mart product choices and birthday starter catalog

The admin product editor supports multiple customer-selectable option groups (for example **Number** and **Color**) in addition to product color and specifications. Selected choices are saved with the cart and order. Inventory and price currently apply to the whole product rather than each option combination.

The birthday catalog seed adds 100 products and a Birthday Party Supplies category to the configured Turso database. It is idempotent and skips existing IDs. The starter records are drafts with zero stock and illustrative reference photos; review product details, replace images with the exact items, set actual prices/stock, and activate them in Admin before publishing.

---

## 🔐 Environment Variables Reference

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Server | Google AI Studio Gemini API key for intelligent assistance |
| `STRIPE_SECRET_KEY` | Server | Stripe Secret API key (`sk_live_...` or `sk_test_...`) |
| `PAYMENT_WEBHOOK_SECRET` | Server | HMAC-SHA256 secret for verifying payment gateway callbacks |
| `PAYMENT_GATEWAY_ENV` | Server | `sandbox` or `production` |
| `ADMIN_SECRET_SALT` | Server | Cryptographic salt for signing administrative session tokens |
| `ORDER_SIGNATURE_SECRET` | Server | Salt for generating immutable order hashes |
| `INVOICE_SIGNING_SALT` | Server | Salt for signing fiscal enterprise invoices |
| `NOTIFICATION_SECRET_SALT`| Server | Salt for securing multi-channel notifications |
| `TURSO_DATABASE_URL` | Server | Connection URL for the existing `mahdev` database (`libsql://mahdev-<organization>.turso.io`) |
| `TURSO_AUTH_TOKEN` | Server | Private Turso database authentication token |
| `VITE_TURSO_DATABASE_NAME` | Client | Optional public display label for admin diagnostics |
| `VITE_FIREBASE_*` | Client | Public Firebase project keys (`apiKey`, `projectId`, `appId`, etc.) |
| `VITE_FIREBASE_RECAPTCHA_SITE_KEY` | Client | reCAPTCHA v3 / Enterprise site key for App Check |

---

## 🗄️ Turso Database Setup

1. Create/select a database in the Turso dashboard and copy its database URL from the database connection details. Generate an auth token for the database.
2. Put the existing `mahdev` database's `TURSO_DATABASE_URL` and matching `TURSO_AUTH_TOKEN` in the server environment (root `.env` locally; deployment secrets in production). Never use a `VITE_` prefix for either value.
3. Run `npm run db:migrate` to provision/verify the Turso schema. The backend provisions one physical SQL table per application collection, plus `turso_collections` and `turso_migrations`; new collections are provisioned on first access.
4. If historical records still need importing, run `npm run migrate:turso` or `npm run migrate:turso -- path/to/backup.json`. Existing document IDs are skipped by default, and inserted/overwritten/skipped totals are reported. Only pass `--overwrite` after verifying a backup and intentionally approving replacement of matching IDs. The backend does not seed demo users or products.

Firebase remains in use for Authentication, Storage, and App Check; no Firebase Firestore SDK is used for application records, which are stored in Turso. App Check initializes in `src/App.tsx` with environment-sensitive debug attestation in development and reCAPTCHA v3 in production.

---

## 🌿 Branching & Git Workflow

We adhere to standard Git Flow:

- `main`: Production-ready, deployed release branch.
- `development`: Active integration and staging branch.
- `feature/*`: New functional units (e.g. `feature/sws-booking-calculator`).
- `fix/*`: Bug fixes (e.g. `fix/cart-currency-conversion`).
- `hotfix/*`: Urgent production patches.

### Conventional Commit Standards
All commits must use semantic commit prefixes:
```bash
feat: add SWS service package tier selection
fix: resolve customer booking phone number validation
perf: optimize Firestore product catalog query indexing
security: implement HMAC SHA-256 webhook signature verification
docs: update API documentation for invoice generation
chore: update npm dependencies
```

---

## 🚀 Deployment (Vercel & Cloud Run)

The repository is configured for automated CI/CD deployment via **Vercel** and container deployment via **Google Cloud Run**:

- **Vercel Deployment**: See [VERCEL_DEPLOYMENT.md](VERCEL_DEPLOYMENT.md) for full configuration, preview branch deployments, and domain setup.
- **Environment & Secrets Matrix**: See [ENV_VARIABLES.md](ENV_VARIABLES.md) for detailed variable documentation.

---

## 🛡️ Security Architecture & Anti-Abuse

- **Honeypot Traps**: Invisible input traps embedded in Registration, Booking Wizard, and Contact forms.
- **Velocity Validation**: Rejects sub-second programmatic bot submissions.
- **Disposable Email Defense**: Blocks temporary burner email domains on checkout and account creation.
- **Server Rate Limiting**: IP-based sliding window rate limiting on all API routes (`/api/orders/*`, `/api/invoices/*`, `/api/payment/*`).
- **Server-Authoritative Pricing**: Cart items and discounts are recalculated against the master server catalog to prevent client tampering.

---

## 📄 License & Proprietary Notice

Copyright © 2026 Mahdev Pvt Ltd. All rights reserved.  
Unauthorized copying, reverse engineering, or redistribution of this software is strictly prohibited.
