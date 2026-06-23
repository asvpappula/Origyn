# Origyn — Product Upgrade Plan (Logged-In Experience)

> Branch: `origyn-dashboard-product-upgrade` · Date: 2026-06-23 · Owner: product+eng
> Source: 5-agent parallel audit of the entire repo (routes/auth, dashboard/builder, onboarding/settings, connectors/AI, infra/design).

## 0. Executive summary — the brief's premise is partly wrong (in a good way)

The original upgrade brief assumed a fake-UI rescue: placeholder buttons, fake stats, fake connectors, ugly green/black design. **The audit does not support that.** The prior build already ships:

- **Real Supabase auth** (email/pw, GitHub + Google OAuth, reset/confirm) with server-side middleware gating.
- **Real dashboard** with project CRUD, readiness scores, and status tiles fed by live API routes.
- **A real editor** at `app/project/[projectId]/editor` (7 panels, canvas, device frames, undo/redo, versions).
- **A real, secure connectors/BYOK backend** — AES-256-GCM at rest, RLS, GitHub OAuth, and *honest* `coming_soon` states for unbuilt connectors.
- **A tasteful design system** — warm ink/paper neutrals + a single "origin" green as a signal color, Geist + Instrument Serif. Not green/black.

**Therefore the strategy is `elevate + de-fake + complete`, not `rebuild`.** Ripping this out would destroy real, secure work. We polish the UI, eliminate the few genuine fakes, and add the missing high-value features (Launch Passport, Connector Health Center, real BYOK generation, etc.).

## 1. Phase 1 audit — real vs fake vs missing, by area

Legend: ✅ real/wired · ⚠️ partial · 🟡 honest "coming soon" · ❌ fake success (must fix) · ⬜ missing

### Auth & session — ✅ strong
- `lib/supabase/{client,server,admin,middleware}.ts`, `middleware.ts`, `app/auth/callback/route.ts`, `components/auth/*`.
- Server middleware protects `/dashboard`, `/new`, `/onboarding`, `/project/*`; redirects to `/sign-in?next=`.
- ⚠️ Mock fallback in `lib/store/auth-store.ts:8` (`TODO(security)`) — local uid if Supabase unconfigured. Acceptable for dev; must be impossible in prod (document + guard).
- ⬜ No `profiles` table (only `auth.user` metadata); no onboarding enforcement (can skip to `/dashboard`).

### Dashboard, projects & builder — ✅ real, needs polish + a project detail page
- `components/dashboard/*` (client, status, toolbar, project-card, empty-state, connector-dots), `components/shell/{app-shell,app-sidebar}.tsx`.
- Status tiles are **real** (live API, graceful zero-fallback). Project CRUD real (create/read/update/delete/duplicate) via Zustand + Supabase `user_state`.
- Editor `components/editor/*` is real and feature-rich.
- ❌ `components/editor/panels/deploy-panel.tsx` — GitHub push (`setTimeout 900ms`) and Vercel deploy (`setTimeout 1500ms`) **fake success**.
- ⬜ No Supabase-style **project detail page** with tabs (Overview/Builder/Database/Auth/Billing/Connectors/Deploy/Launch Passport) — dashboard jumps straight into the editor.

### Onboarding — ✅ real, needs depth + enforcement
- `app/onboarding/page.tsx`, `components/onboarding/onboarding-flow.tsx` (3 steps: idea, experience, goal) → persists to Supabase `auth.updateUser` metadata + localStorage flag.
- ⬜ Brief wants 6 stages (welcome → founder profile → stack → AI providers → connectors → first project). Current flow is a subset. Progress saved only at the end, not per-step.

### Connectors — ✅ secure backend, ❌ one fake path, ⬜ no brand logos
- `lib/integrations/{registry,connectors,github,test}.ts`, `app/api/integrations/*`, `components/settings/integrations-client.tsx`, `lib/db/sql/integrations.sql`.
- Real: Supabase (workspace), Resend (api-key, validated against API), GitHub (full OAuth, CSRF state, token revoke on disconnect).
- 🟡 Honest coming_soon: Vercel, Stripe, Slack, Snowflake, AWS.
- ❌ `components/new-project/new-project-flow.tsx:110-116` — connector connect faked via `setTimeout`. Must wire or mark coming_soon.
- ⬜ No brand logos — all generic lucide icons / first-letter boxes. Brief requires real full-color logos.
- ⬜ Required connectors not yet present as first-class: **Groq** (AI), and brand assets for the full required set.

### AI providers (BYOK) — ⚠️ stored correctly, NOT used (top functional gap)
- `lib/integrations/ai-providers.ts`, `lib/crypto/secrets.ts`, `app/api/ai-providers/*`, `lib/db/sql/user_ai_providers.sql`, `components/settings/ai-providers-client.tsx`.
- Real: add/test/encrypt(AES-256-GCM)/mask/store/retest/delete/set-default. Providers: Anthropic, OpenAI, Google, xAI, OpenRouter. **Groq missing.**
- ❌ **`lib/ai/provider.ts:35` always returns `MockProvider`** — stored keys are never used; `/api/ai/plan` + `/api/ai/edit` run deterministic `simulate()`. This is the single most important fix for an "AI SaaS builder."

### Settings — ⚠️ 5/10 sections real
- `components/settings/settings-client.tsx`. Real: profile, API keys, AI prefs, connectors, partial billing/account/security/danger.
- ⬜ Missing: team/workspace, notifications/email, env-var guide, export/delete project, real security (password change, 2FA, sessions), self-service billing detail. ❌ Danger-zone "delete" only emails support.

### Billing — ⚠️ scaffolded
- `lib/billing/*`, `app/api/billing/{checkout,portal,sync,usage}/route.ts`, `app/api/webhooks/stripe/route.ts`, `lib/db/sql/user_billing.sql`. Checkout/portal/usage exist; needs Stripe env + test-checkout path + honest "not configured" states (already mostly honest).

### Data layer — ⚠️ two sources of truth
- Full Drizzle schema `lib/db/schema.ts` (users, projects, pages, versions, connectors, brandKits, readinessReports, chatMessages) is **marked `TODO(db)` and not live**. Live data flows through `lib/db/sql/*.sql` via Supabase + Zustand `user_state`. Decision needed: promote Drizzle to the real store for projects, or keep Zustand+Supabase. (Plan: keep current store for this pass; document the future migration. Do not destabilize working persistence.)

### Design system — ✅ good foundation
- `app/globals.css`, `tailwind.config.ts`, 18 `components/ui/*`. See `DESIGN_SYSTEM_PLAN.md`.

## 2. Fake states to eliminate (your "no fakes" rule)

| # | File | Fake | Fix |
|---|---|---|---|
| 1 | `lib/ai/provider.ts:35` | `MockProvider` always | Implement real Anthropic/OpenAI/Groq/Gemini providers using decrypted BYOK key; fall back to a **clearly-labeled** simulation only when no key + no workspace key |
| 2 | `components/editor/panels/deploy-panel.tsx` | GitHub/Vercel `setTimeout` success | Wire real GitHub push (token exists) OR mark Deploy as "Needs Vercel credentials / coming soon" honestly; no fake toast |
| 3 | `components/new-project/new-project-flow.tsx:110-116` | Connector `setTimeout` connect | Route to the real `/api/integrations` flow, or show real state (needs-credentials/coming-soon) |
| 4 | `components/editor/panels/readiness-panel.tsx:55` | `setTimeout 700ms` before real compute | Cosmetic delay — remove or replace with real async; keep the (real) computation |

## 3. Prioritized build waves

**Wave A — De-fake + foundations (highest trust impact)**
1. Real LLM provider layer using BYOK keys (`lib/ai/provider.ts`) + add **Groq**. Honest simulation fallback labeled in UI.
2. Remove the 3 fake success paths above.
3. Design-system primitives: add `select, popover, alert, accordion, command, sheet, table` to `components/ui/`; add neutral ramp tokens.

**Wave B — Unique Origyn features**
4. **Launch Passport** — standalone polished readiness report (`lib/editor/readiness.ts` + `readinessReports`), pass/warn/fail + exact fixes.
5. **Connector Health Center** — consolidate `dashboard-status` + integrations into one health view with test/missing-env/fix.
6. **Production Issue Fixer** — "Fix this" actions on failing checks.
7. **Founder ↔ Builder mode** toggle.
8. **App Blueprint** — structured editable map (pages/components/tables/auth/billing/emails/integrations).
9. **AI Model Router** — provider/model per task (plan/UI/backend/debug/copy) using saved keys.

**Wave C — Surface completeness**
10. Real connector **brand logos** (local SVGs in `public/logos`).
11. **Project detail page** with tabs.
12. Settings gaps (notifications, env guide, export/delete, security, team placeholder honest).
13. Onboarding expansion (6 stages, per-step save).

**Wave D — QA & honesty**
14. `typecheck` → `lint` → `build` green; manual pass; update `KNOWN_GAPS.md`, `QA_CHECKLIST.md`, `.env.example`.

## 4. Non-negotiables
- No fake success toasts. No dead buttons (work / real modal / real nav / honest "coming soon" / removed).
- Never expose secrets client-side. Keep RLS + AES-256-GCM intact.
- `npm run build` must pass before "done." Document every gap honestly in `KNOWN_GAPS.md`.
