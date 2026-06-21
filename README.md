# Origyn

Premium AI app builder and visual editor for founders. Describe a business idea, generate a beautiful app, and edit it live — click anything and ask AI to change it.

> Strategy, spec, architecture, and design docs live in [`docs/`](docs/README.md).

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 3.4 · shadcn-style UI on Radix · Framer Motion · Geist + Instrument Serif · Zustand · Drizzle (Postgres/Supabase schema) · zod.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in keys as features need them
npm run dev                  # http://localhost:3000
```

Other scripts:

```bash
npm run build       # production build
npm run typecheck   # tsc --noEmit
npm run lint        # next lint
```

## Project layout

```
app/        routes (App Router) + globals.css design tokens
components/ ui primitives · brand · motion · visual · shell · editor · landing · catalog
lib/        utils · fonts · motion · types (domain model) · db/schema (DB target) · store · ai · data
docs/       product strategy, spec, architecture, design system, build plan
```

## Build progress

The flagship editor is built in 13 tasks (see the in-app task list / `docs/`):

1. **Setup + design system + app shell** ✅
2. Landing, auth, onboarding, dashboard
3. New project creation flow
4. Editor workspace layout
5. Component catalog + page structure
6. Click-to-select → inspector
7. Chat-to-edit + click-to-edit
8. Multiple UI variations + before/after
9. Brand kit generator + visual polish tools
10. Version history + undo + rollback
11. Production Readiness panel
12. Deploy / export panel
13. QA, polish, cleanup

## Security notes (in progress)

All provider keys stay server-side; AI calls route through `/api/ai/*` with zod validation and a rate-limit placeholder (added with the AI features). Connector secrets will move to a server-side vault when real OAuth lands. Items not yet hardened are marked `TODO(security)` in code.
