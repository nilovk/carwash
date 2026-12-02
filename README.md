# Grove Car Wash & Valet

A responsive website and progressive web app for **Grove Car Wash & Valet**, a car wash and valeting business in Athlone, Ireland.

The website provides a simple way to request a visit: choose a service, select a preferred date and time, and prepare a message in WhatsApp. The customer sends the message, and the team confirms availability directly.

## How it works

1. Choose **Car Wash**, **Mini Valet** or **Full Valet**.
2. Select a preferred date and time.
3. Enter a name, phone number and optional vehicle details or notes.
4. Review and send the prepared request in WhatsApp.

Submitting the form does not reserve a time slot. Appointments are confirmed by the team in WhatsApp.

## Features

- Responsive layouts for desktop, tablet and mobile.
- Service selection and a calendar with opening-hours validation.
- Scheduling based on the **Europe/Dublin** time zone.
- Contact form with field validation, WhatsApp handoff and message copying.
- Business information, opening hours and directions.
- Installable PWA with offline access after the first online visit.
- An update prompt that lets the customer reload when ready.
- Local images, icons and the Inter font.

## Tech stack

| Area | Technologies |
|---|---|
| Frontend | React 19, TypeScript 7 |
| Build tooling | Vite 8 |
| Styling | Tailwind CSS 4 |
| UI components | shadcn/ui, Radix UI |
| Icons | Lucide React |
| Forms and validation | React Hook Form, Zod |
| Date selection | React DayPicker, date-fns, Intl |
| PWA and offline support | vite-plugin-pwa, Workbox |
| Testing | Vitest, Playwright with Microsoft Edge |

Exact dependency versions are recorded in [package.json](package.json) and [package-lock.json](package-lock.json).

## Getting started

The verified local environment uses **Node.js 24.14.0** and **npm 11.9.0**.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://127.0.0.1:5173/`.

## Available commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run typecheck` | Check TypeScript types |
| `npm test` | Run unit tests |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run test:e2e` | Run browser tests against the production build |

Browser tests require Microsoft Edge and an existing production build. PWA behaviour is tested with the production preview; the service worker is disabled during development.

## Project structure

| Directory | Contents |
|---|---|
| `src/` | Application components, business data and form logic |
| `public/assets/` | Images, branding, icons and local fonts |
| `spec/` | Message template, PWA manifest and test fixtures |
| `tests/` and `e2e/` | Unit and browser tests |
| `docs/` and `design/` | Project documentation and design references |
| `verification/` | Acceptance screenshots and measurements |

The production build contains static files and does not require an application server or database.

## Data handling

Form entries remain in the open page's memory. The website does not store enquiries or send messages automatically. Reloading the page clears the unsent form. An internet connection is required to continue in WhatsApp.

## Screenshots

[Desktop](verification/m5/grove-1440.png) · [Tablet](verification/m5/grove-834.png) · [Mobile](verification/m5/grove-390.png)

Third-party component licences are included in [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES/) and alongside the bundled font.
