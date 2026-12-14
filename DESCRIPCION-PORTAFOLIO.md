# PORTFOLIO DESCRIPTION

**Project:** PropertyOps AI
**Status:** Final approval in force (2026-12-13)
**Category:** Business web application
**Version:** commit 8198156
**Public URL:** https://propertyops-ai-zeta.vercel.app
**Repository:** https://github.com/Articrafter93/03-cat-01-s03-propertyops-ai

## Executive summary
An executive "control-room" dashboard for managing rooms-for-rent operations end to end — from applicant intake to deposit settlement. It replaces a manual, scattered workflow (WhatsApp, spreadsheets, Drive folders) with a single operational panel showing occupancy, collections, incidents and inspections.

## Purpose and goals
Give a property administrator one place to run the full rental cycle, with role-appropriate access for a maintenance technician, and give a technical evaluator a credible, genuinely interactive operations product rather than a static mockup.

## What it can do
- Multi-role access enforced at a real boundary: an administrator sees everything; a maintenance technician who opens an administrator page is sent back to their assigned incidents with a notice (a redirect, not a hidden menu).
- Executive dashboard: occupancy, monthly revenue, unresolved incidents, active tenants and average lead score, a 14-day occupancy trend, revenue by property and an activity feed.
- Onboarding Kanban with lead scores and approve/reject; the totals say what they count ("approved (incl. contract sent)", "awaiting a decision").
- Tenant files with tabs, rooms with inventory, and incidents with SLA status in words ("SLA overdue - 4d 19h"), a priority filter and rows that expand by mouse or keyboard.
- A four-step move-out checkout (notice, inspection, settlement, closing) and an inspection view with a before/after slider that works with the mouse and the arrow keys. The inspection score is precomputed in the demo seed; no vision model runs.
- English and Spanish, with English as the default and a live toggle.
- A privacy policy, linked from the sign-in page and the sidebar, that describes exactly what an error report contains.

## Architecture and framework
Next.js 16 (App Router, React Server Components) reads a fully typed static seed on the server and streams HTML — no dataset or data-fetching layer ships to the browser. Role-based access is enforced at the request boundary by the Next.js proxy (`frontend/proxy.ts`, the Next.js 16 successor to middleware). Interactive flows (filter/expand, checkout, comparison slider, Kanban decisions) are isolated client components. A zero-dependency cookie-based i18n layer localizes UI, formatters and content; contrast meets WCAG AA, measured at runtime. Authentication is a local demo session in an HMAC-signed cookie, gated by a build flag, so the demo login never ships enabled in a real production build unless explicitly opted in.

## Tools involved
<!-- dependency | level | limit -->
- Next.js / TypeScript / Tailwind v4 / shadcn/ui (Base UI) / Recharts — libraries, no service cost
- Node test runner — unit tests (19), no cost
- Vercel (hobby) — free indefinitely (deployment, no paid tier)
- Better Stack (free plan) — free indefinitely: uptime monitor and error tracking (Better Stack Errors through the Sentry SDK)

No database and no metered services. The only third-party key is the public error-tracking DSN, which ships in the browser by design; the demo runs indefinitely at zero cost.

## Integrations and external services
Monitoring only: Better Stack checks uptime every 3 minutes and receives error reports from the browser and the server, with names, contact details and record contents stripped before they leave the app. No business integration is live. The multi-service automation layer (Make / Google Apps Script / WhatsApp / OpenAI / Drive) is documented as **target architecture**, not implemented as live integrations; the automations view represents it with seeded data and discloses this honestly in the UI. Data is fictitious (sandbox).

## Evidence of final approval
- Final approval on 2026-12-13: Vercel production deployment READY from commit `8198156fee0f7f1d1147f01eb344fa4f1076cb7c`, public without a Vercel login, and a second human functional verification on the live URL.
- Independent code review of the branch, plus a separate review of each commit added after it.
- Unit tests: `npm test` in `frontend/` (19 tests, including the error-report privacy options in `tests/sentry-options.test.mjs`).
- A Playwright smoke spec of the role boundary and the sign-in flow lives in `tests/smoke.spec.ts`; it needs `@playwright/test`, which is not a dependency of this repository.

## Guide for recruiter or client
Open https://propertyops-ai-zeta.vercel.app. The login pre-fills a demo account — pick **Administrator** and press Enter for the full dashboard, or switch to the **Maintenance Technician** to see role-scoped access (as the technician, paste `/dashboard` in the address bar: you'll be sent back to your incidents with an explanatory notice). Exercise the live interactions: filter incidents by priority and expand a row with Tab and Enter, walk the four-step checkout, drag the before/after inspection slider, and approve or reject a lead on the onboarding Kanban. Toggle EN/ES in the sidebar, and open the privacy policy from the sign-in page. All data is fictitious.
