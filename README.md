# Bayview Realty — Real Estate Management Dashboard

Internal admin dashboard for managing properties, leads, customers, sales and scheduled
activities. Single administrator account.

> **Status:** complete **frontend prototype** with realistic demo data in every module —
> Dashboard, Properties, Leads, Customers, Sales, Calendar and Settings. There is no backend yet;
> all data lives in the browser (see [Frontend-only data](#frontend-only-data)). Backend rules for
> properties are specified in [docs/backend/properties.md](docs/backend/properties.md).

## Getting started

Requires **Node.js ≥ 22.12**.

```bash
npm install
npm run dev
```

Sign in with **admin / Admin@12345** on first run, then change the password in **Settings**.

| Script              | Purpose                                     |
| ------------------- | ------------------------------------------- |
| `npm run dev`       | Start the dev server                        |
| `npm run build`     | Type-check and produce a production build   |
| `npm run preview`   | Serve the production build locally          |
| `npm run typecheck` | Type-check only                             |
| `npm run lint`      | Lint (`lint:fix` to auto-fix)               |
| `npm run format`    | Format with Prettier (`format:check` in CI) |

## Tech stack

React 19 · TypeScript 6 (strict) · Vite 8 · Tailwind CSS 4 + SCSS modules · React Router 7 ·
Zustand · TanStack Query · React Hook Form + Zod · Axios · Lucide · Day.js · Recharts ·
Manrope (self-hosted) · ESLint + Prettier.

## Project structure

```
src/
├── app/            Composition root: App, router + route guard, layouts, providers
├── assets/         Bundled images
├── components/     Shared UI — common, feedback, forms, layout, navigation, overlays
├── config/         Validated environment variables
├── constants/      Routes, navigation, brand, storage keys
├── data/           DEMO data store + seed data (the stand-in for the future backend)
├── features/       One folder per module (auth, dashboard, properties, leads, customers,
│                   sales, calendar, settings) — each owns its api/, components/, hooks/,
│                   pages/, schemas/, types/ as needed and exposes only index.ts
├── hooks/          Shared hooks
├── services/
│   ├── api/        Axios client + ApiError (for the future backend)
│   └── local/      TEMPORARY browser storage used until the backend exists
├── store/          Zustand stores: session, preferences, toasts
├── styles/         Tailwind entry (design tokens) + SCSS architecture
├── types/          Shared types
└── utils/          Formatting (₹ Indian format, dates), helpers
```

## Frontend-only data

There is no backend yet. `src/data/` is the stand-in:

- **`demo-db.ts`** — one document holding every record (properties, leads, customers, sales,
  calendar events, notifications), saved to `localStorage`. Changes are applied as a single
  write, so multi-record workflows are all-or-nothing.
- **`seed/`** — realistic sample data for a fictional agency, *Bayview Realty*, across
  Visakhapatnam, Hyderabad, Vijayawada, Kakinada and Rajahmundry (18 properties with photos,
  24 leads, 8 customers, 9 sales, 36 calendar events). IDs are consistent across modules and
  dates are relative to the first load, so the calendar is always current. All people, phone
  numbers and emails are fictional.
- Uploaded photos are resized to WebP and stored in IndexedDB.
- **Settings → Demo data → Reset** restores the original sample data.

Each feature reads and writes only through async functions in its `api/` folder, which enforce
the business rules (e.g. a property can be sold once; completing a sale marks the property sold,
converts the lead, links the customer and records a calendar event). When the backend exists,
those functions switch to `services/api/http-client.ts` and `src/data/` is deleted.

- The admin password is stored as a salted SHA-256 hash, never in plain text.
- Sessions last 12 hours and survive a page reload; expired sessions return to sign-in.

**Before production**, the backend must take over authentication (server-side password
hashing, sessions and route protection) — client-side checks are not security.

## Conventions

- Dependency direction: `app` → `features` → shared folders. Features import each other only
  through `@/features/<name>`; ESLint blocks deep imports.
- `axios` is only imported in `src/services/`; `dayjs` only via `@/utils/date`.
- Named exports only, no `any`, no circular imports, imports auto-ordered.
- Server data lives in TanStack Query; Zustand holds client state only.

## Design system

Tokens live in `src/styles/tailwind.css` (`@theme`) and `src/styles/themes/_light.scss`.

- **Palette:** mist canvas `#ECEEF1`, white surfaces, graphite ink `#1C2331`, a single
  blueprint-blue accent `#2F55D4`, and status hues shared by every module.
- **Type:** Manrope only; tabular figures (`figures` utility) for amounts in Indian format.
- **Shape:** actions are pills, inputs are boxes; radius grows with container size
  (controls 10px → panels 20px → hero media 28px).
- **Elevation:** panels sit on a hairline; only menus, dialogs and toasts cast shadows.
- **Motion:** short ease-out transitions for responses to actions; reduced motion respected.
- Dark-mode ready: semantic CSS variables + `data-theme`; dark values are not designed yet.

Use Tailwind first. SCSS modules (`*.module.scss`, starting with
`@use '@/styles/abstracts' as *;`) are for complex styling such as dialog transitions.

Layout markup follows the `sidemenu-section` / `topnav-section` / `main-section` convention.

Photos (login and sample properties): Unsplash (Unsplash License).
