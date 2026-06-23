# Origyn — QA Checklist (Definition of Done)

> Branch: `origyn-dashboard-product-upgrade` · Last updated: 2026-06-23
> Run before claiming any wave complete. Record real results — if a step fails or is skipped, say so here.

## 1. Automated gates
| Command | Purpose | Status (2026-06-23) |
|---|---|---|
| `npm run typecheck` | `tsc --noEmit` | ✅ pass (0 errors) |
| `npm run lint` | `next lint` | ✅ pass (fixed 1 pre-existing apostrophe error in getting-started-checklist) |
| `npm run build` | `next build` (must pass) | ✅ pass — 32 routes compiled |
| `npm test` | _no test script defined_ | n/a |

> Note: `.env*` reads are denied by `.claude/settings.json` (ruflo). Edit `.env.example` via the editor/Write, and build may warn about missing public env — that's expected in CI without secrets.

## 2. Manual QA — per surface
For each: check **loading / empty / error** states, responsive (mobile + desktop), keyboard focus, and that **every button works / opens a real modal / navigates / shows honest coming-soon / is removed**.

- [ ] **Dashboard** — project cards, status tiles (real API), search/filter, empty state, skeletons, quick actions.
- [ ] **Project detail** (new) — tabs render; each links to real data or honest placeholder.
- [ ] **Onboarding** — all steps; progress saves and restores; can't lose place on reload; skip behavior sane.
- [ ] **Connectors / Health Center** — real states (not_connected/connecting/connected/verified/error/needs_credentials/coming_soon); test connection works for real ones; logos render; missing-env shown; no fake connect.
- [ ] **AI Providers (BYOK)** — add/test/mask/set-default/delete; key never visible after save; invalid key → real error; **generation actually uses the saved key** (or labeled simulation when none).
- [ ] **Settings** — every section loads; profile save; billing portal honest; security/notifications/export present or honestly marked; danger zone real or honest.
- [ ] **Builder/editor** — panels load; no fake deploy success; readiness real; command bar actions do real things or honest coming-soon.
- [ ] **Launch Passport** — checks reflect real state; pass/warn/fail correct; "Fix this" gives real guidance; export/share works.
- [ ] **Billing** — pricing → checkout (test mode) if Stripe configured; honest message if not.
- [ ] **Founder/Builder toggle** — switches IA; preference persists.
- [ ] **Mobile/responsive** — sidebar → sheet; no overflow; tap targets ok.

## 3. Honesty audit (the "no fakes" sweep)
- [x] No `setTimeout`-driven fake success remains — grep of `components/editor/panels` + `components/new-project` returns nothing.
- [x] `lib/ai/provider.ts` uses real keys (`resolveActiveProvider` decrypts user/workspace key); simulation path returns `simulated:true` and is **visibly labeled** ("Simulated" badge / honest alert).
- [x] All previously-fake unbuilt actions now show honest "coming soon" (Vercel deploy, GitHub push) or route to the real flow.
- [ ] _Runtime check (needs a logged-in session):_ no success toast fires without a real backend result.
- [ ] _Runtime check:_ every "connected/verified" badge maps to a live signal (spot-check on /connectors with a real Supabase/Resend/GitHub).

## 4. Security sweep
- [ ] Secrets never sent to client (verify `/api/ai-providers` GET returns only safe cols).
- [ ] RLS intact on `integration_credentials`, `user_ai_providers` (service-role only).
- [ ] AES-256-GCM encryption unchanged; `ORIGYN_ENCRYPTION_KEY` required before any secret write.
- [ ] No secrets in client logs / error messages (only `*_safe` messages surfaced).
- [ ] (Optional) run `aidefence_scan` on any AI-generated code before applying.

## 5. Docs to update at end of each wave
- [ ] `docs/KNOWN_GAPS.md` — move resolved items to §7; keep remaining honest.
- [ ] `docs/QA_CHECKLIST.md` — tick boxes with real results.
- [ ] `.env.example` — every referenced env var present with comment.
- [ ] `README.md` / `docs/05-BUILD-PLAN-AND-LAUNCH.md` — reflect new routes/features.

## 6. Final report (required format)
1. What changed · 2. New features · 3. Files changed · 4. Commands passed/failed · 5. Needs manual setup · 6. Needs credentials/keys · 7. What to test manually next.
