# Origyn — Feature Ideas (Differentiation)

> Branch: `origyn-dashboard-product-upgrade` · Date: 2026-06-23
> What makes Origyn different from Base44 / Lovable / v0: **provable production-readiness.** Others race to a pretty prototype; Origyn proves the app can actually ship.

## Mandatory unique features (from brief) — mapped to this repo

### 1. Launch Passport ⭐ (the wedge)
A polished, shareable report proving a project is launch-ready. Checks auth, database, billing, email, env vars, deploy, security, connectors → pass / warning / fail, each with **exact fix instructions**.
- **Exists to build on:** `lib/editor/readiness.ts`, `readinessReports` (schema), `components/editor/panels/readiness-panel.tsx`, `components/landing/readiness.tsx`, `components/visual/score-ring.tsx`.
- **Build:** standalone route `app/(app)/project/[id]/passport` (or detail tab) — overall score ring, grouped checks (accordion), per-check status + "Fix this" + required env vars, "export/share passport". Checks must be **real** (read actual connector states, env presence, schema, billing config), not random.
- **Effort:** M. **Differentiator:** very high.

### 2. Connector Health Center
One view of every connected service: status, test connection, missing env vars, broken credentials, setup steps.
- **Build on:** `components/dashboard/dashboard-status.tsx`, `components/settings/integrations-client.tsx`, `app/api/integrations` (PATCH = test). New route `app/(app)/connectors` consolidating health + actions. Reuse real test logic in `lib/integrations/test.ts`.
- **Effort:** M. **Differentiator:** high.

### 3. Production Issue Fixer
On any failing readiness/health check, a "Fix this" action that explains what to change and, when safe, generates a suggested fix (env var snippet, config, or AI-generated patch via the real provider layer).
- **Build on:** readiness checks + AI provider layer (after Wave A). Safe-by-default: show instructions; only auto-apply with explicit confirm.
- **Effort:** M. **Differentiator:** high.

### 4. App Blueprint
A structured, **editable** map of the generated SaaS — pages, components, DB tables, auth rules, billing rules, emails, integrations — that the user edits *before* generation.
- **Build on:** `lib/ai/plan.ts` (ProjectPlan), `lib/db/schema.ts` shapes, `lib/data/*`. New blueprint view + editor; feeds generation.
- **Effort:** M-L. **Differentiator:** high (turns "prompt → mystery app" into "prompt → reviewable spec → app").

### 5. Founder Mode ↔ Builder Mode toggle
- **Founder:** roadmap, launch checklist, business settings, readiness number (calm, outcome-first).
- **Builder:** the existing IDE-like editor (files, logs, checks, technical controls).
- **Build:** top-bar toggle, persisted per user (Zustand + Supabase). Same data, two information architectures.
- **Effort:** S-M. **Differentiator:** medium-high (meets both audiences).

### 6. Launch Checklist
Domain · Auth · Billing · Email · Privacy policy · Terms · Analytics · Error tracking · SEO · Vercel deploy · Stripe test checkout · Production env vars. Interactive, persisted, drives the Passport score.
- **Build on:** readiness model + `getting-started-checklist.tsx` (reuse pattern). Persist per project.
- **Effort:** S-M. **Differentiator:** medium.

### 7. AI Model Router
Choose provider/model per task: planning · UI generation · backend generation · debugging · copywriting. Uses saved BYOK keys; graceful fallback when a key is missing/invalid.
- **Build on:** `lib/integrations/ai-providers.ts` (keys), new `lib/ai/provider.ts` real layer (Wave A), `lib/ai/plan.ts`. Settings UI for per-task routing.
- **Effort:** M. **Differentiator:** high (cost/quality control founders actually want).

## Extra ideas (realistic for this repo, optional)
- **Readiness diff over time** — chart score across `readinessReports` so founders see progress to launch.
- **One-click env scaffolding** — generate a filled `.env.local` template from connected services + required vars.
- **Shareable Passport link** — public, read-only proof for investors/teammates (gated, no secrets).
- **"Explain this issue"** AI action wired to the real provider (already a command-bar item in the editor).
- **Pre-deploy smoke checks** — verify build + critical routes before claiming "deployed."

## Prioritization
Build order: **Launch Passport → Connector Health Center → AI Model Router (needs real providers) → Founder/Builder toggle → Launch Checklist → App Blueprint → Production Issue Fixer.** Passport + Health + real BYOK generation are the trust trifecta that make Origyn's promise real.
